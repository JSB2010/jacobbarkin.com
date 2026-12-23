import "server-only";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { z } from "zod";
import { contactFormSchema } from "./schema";

const maxBytes = 32 * 1024;
const schema = contactFormSchema.extend({
  website: z.string().trim().max(0).optional(),
  userAgent: z.string().max(1024).optional(),
  source: z.string().max(100).optional(),
});

interface RateLimiter {
  limit(opts: { key: string; delta: number }): Promise<{ success: boolean }>;
}

function reject(status: number, error: string, details?: Record<string, string[] | undefined>) {
  const headers = new Headers({ "Cache-Control": "no-store" });
  if (status === 429 || status === 503) headers.set("Retry-After", "60");
  return { response: Response.json({ success: false, error, details }, { status, headers }) };
}

// Content-Length can be omitted. Enforce the limit on the bytes actually read.
async function readBody(request: Request) {
  const oversized = () => reject(413, "Please shorten your message or email me directly.");
  if (Number(request.headers.get("content-length")) > maxBytes) return oversized();
  const reader = request.body?.getReader();
  if (!reader) return reject(400, "A message is required.");
  try {
    let bytes = 0;
    let text = "";
    const decoder = new TextDecoder("utf-8", { fatal: true });
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > maxBytes) {
        void reader.cancel().catch(() => {});
        return oversized();
      }
      text += decoder.decode(value, { stream: true });
    }
    return { body: JSON.parse(text + decoder.decode()) as unknown };
  } catch {
    return reject(400, "Please submit a valid message.");
  } finally {
    reader.releaseLock();
  }
}

async function key(kind: string, value: string) {
  // Keep raw email addresses and network addresses out of the counter keys.
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return kind + ":" + Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function canSubmit(email: string, ip: string | null) {
  const { env } = await getCloudflareContext({ async: true });
  const { CONTACT_RATE_LIMITER: limiter } = env as { CONTACT_RATE_LIMITER?: RateLimiter };
  if (!limiter) {
    if (process.env.NODE_ENV === "production") throw new Error("Missing contact limiter");
    return true;
  }

  // The six-unit minute budget gives each sender three attempts. The separate
  // network budget allows a larger burst from schools or other shared IPs.
  const sender = await limiter.limit({ key: await key("sender", email.toLowerCase()), delta: 2 });
  if (!sender.success) return false;
  if (!ip) return true;
  const network = await limiter.limit({ key: await key("network", ip), delta: 1 });
  return network.success;
}

export async function parseContactRequest(request: Request) {
  // Browsers send the external origin while Next may normalize the request URL
  // behind a proxy or convert 127.0.0.1 to localhost. Prefer Fetch Metadata.
  const site = request.headers.get("sec-fetch-site");
  const origin = request.headers.get("origin");
  if (site === "cross-site" || site === "same-site" ||
      (site !== "same-origin" && origin && origin !== new URL(request.url).origin)) {
    return reject(403, "Use the contact form on this site.");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") {
    return reject(415, "Submit the form as JSON.");
  }
  const result = await readBody(request);
  if ("response" in result) return result;

  const parsed = schema.safeParse(result.body);
  if (!parsed.success) return reject(400, "Validation failed", parsed.error.flatten().fieldErrors);
  const { name, email, subject, message, userAgent, source } = parsed.data;
  try {
    if (!(await canSubmit(email, request.headers.get("cf-connecting-ip")))) {
      return reject(429, "Too many attempts. Please wait one minute and try again.");
    }
  } catch {
    console.error({ type: "contact_rate_limiter_unavailable" });
    return reject(503, "Please try again in one minute or email me directly.");
  }
  return { data: { name, email, subject, message, userAgent, source } };
}
