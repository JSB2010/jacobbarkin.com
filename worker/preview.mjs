// A native Preview and a production version URL can have the same hostname
// shape. Only the Preview is configured with isolated bindings.
export const previewHost = /^[a-z0-9][a-z0-9-]*-jacobbarkin\.jacobbarkin\.workers\.dev$/;

function isReadOnlyPage(path) {
  if (path === "/api/healthz" || path === "/api/github-repos") return true;
  // Do not let an encoded or repeated separator change routing downstream.
  if (path.includes("%") || path.includes("//")) return false;
  return !/^\/(?:admin|api|auth|sign-in|contact|embed|signatures)(?:[/.]|$)/i.test(path);
}

export function guardPreview(request, env) {
  const url = new URL(request.url);
  const host = url.hostname.replace(/\.$/, "");
  if (!host.endsWith(".workers.dev")) return;
  if (previewHost.test(host) && url.protocol === "https:" &&
      env.DEPLOYMENT_ENV === "staging" && !env.WORKER_SELF_REFERENCE &&
      !env.CONTACT_MAIL_KEY && !env.RESEND_WEBHOOK_KEY && env.CONTACT_MAIL_SOURCE !== "secrets-store") {
    return;
  }

  if (["GET", "HEAD", "OPTIONS"].includes(request.method) && isReadOnlyPage(url.pathname)) return;
  return new Response("This version is read-only. Sign-in and submissions are unavailable.", {
    status: 403,
    headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
  });
}
