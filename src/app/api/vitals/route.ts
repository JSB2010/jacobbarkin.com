import { getCloudflareContext } from "@opennextjs/cloudflare";
import { counterKey, type RateLimiter } from "@/lib/rate-limit";
import { z } from "zod";

const sample = z.strictObject({
  page: z.enum(["home", "about", "advocacy", "contact", "projects", "writing", "public-transportation"]),
  viewport: z.enum(["small", "large"]),
  metric: z.enum(["LCP", "INP", "CLS"]),
  value: z.number().min(0).max(120_000),
});

export async function POST(request: Request) {
  // OpenNext can rewrite the request's internal host. Use the browser's
  // fetch metadata when available and require a matching origin otherwise.
  const site = request.headers.get("sec-fetch-site");
  const origin = request.headers.get("origin");
  if (!origin || (site ? site !== "same-origin" : origin !== new URL(request.url).origin)) {
    return new Response(null, { status: 403 });
  }
  if (request.headers.get("sec-gpc") === "1" || request.headers.get("dnt") === "1") {
    return new Response(null, { status: 204 });
  }
  const size = Number(request.headers.get("content-length"));
  if (!(size > 0 && size <= 192)) return new Response(null, { status: 413 });
  if (request.headers.get("content-type") !== "application/json") return new Response(null, { status: 415 });
  const parsed = sample.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  // Performance telemetry is optional. Drop excess samples without logging
  // them or consuming the contact form's separate rate limit.
  try {
    const { env } = await getCloudflareContext({ async: true });
    const limiter = (env as { VITALS_RATE_LIMITER?: RateLimiter }).VITALS_RATE_LIMITER;
    if (!limiter) return new Response(null, { status: 204 });
    const key = await counterKey("vitals", request.headers.get("cf-connecting-ip") || "unknown");
    if (!(await limiter.limit({ key, delta: 1 })).success) return new Response(null, { status: 204 });
  } catch {
    return new Response(null, { status: 204 });
  }
  console.info({ type: "web_vital", ...parsed.data });
  return new Response(null, { status: 204 });
}
