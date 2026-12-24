/** Cloudflare answers plain HTTP as well, and the contact form shouldn't travel over it. */
export function requireHttps(request) {
  const url = new URL(request.url);
  if (url.protocol !== "http:" || !url.hostname.endsWith("jacobbarkin.com")) return;
  url.protocol = "https:";
  return Response.redirect(url.href, 308);
}
