// Workers Builds version URLs share the production Worker's D1 and secrets.
// Keep them read-only and direct interactive tests to the separate Worker.
export function guardPreview(request, env) {
  const { hostname, pathname } = new URL(request.url);
  if (!hostname.endsWith("-jacobbarkin.jacobbarkin.workers.dev")) return;
  if (env.DEPLOYMENT_ENV === "staging") return;
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    return Response.json({ error: "Use the isolated staging site for submissions." },
      { status: 403, headers: { "Cache-Control": "no-store" } });
  }
  if (/^\/(admin|sign-in|contact)(\/|$)/.test(pathname)) {
    // Drop query parameters so an auth callback cannot cross hosts.
    return Response.redirect("https://jacobbarkin-staging.jacobbarkin.workers.dev" + pathname, 302);
  }
}
