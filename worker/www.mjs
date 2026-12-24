/** Sends www.jacobbarkin.com to the site. It has its own Worker, so releases don't affect it. */
export default {
  fetch(request) {
    const url = new URL(request.url);
    url.protocol = "https:";
    url.hostname = "jacobbarkin.com";
    return Response.redirect(url.href, 308);
  },
};
