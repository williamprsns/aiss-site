// aiss.studio, www.aiss.studio, privacy.aiss.studio, and sandbox.aiss.studio. Runs on Cloudflare as the Worker "aiss-site".
// The sites are built from GitHub and hosted on Replit. This only gives them their proper addresses.
const SITE = "https://aiss-site.replit.app";
const SANDBOX = "https://aiss-sandbox.replit.app";
const HOME = "https://aiss.studio";
const FILE = /^\/(_next|brand|hero|work\/[^/]+\.webp$)|\.[a-z0-9]+$/i;

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.protocol === "http:" || url.hostname.startsWith("www.")) {
      url.protocol = "https:";
      url.hostname = url.hostname.replace(/^www\./, "");
      return Response.redirect(url.href, 301);
    }
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });

    const origin = url.hostname === "sandbox.aiss.studio" ? SANDBOX : SITE;
    let path = url.pathname;
    if (url.hostname === "privacy.aiss.studio" && !FILE.test(path)) {
      if (path !== "/") return Response.redirect(HOME + (path.startsWith("/privacy") ? "/privacy/" : path) + url.search, 302);
      path = "/privacy/";
    }

    const headers = new Headers(request.headers);
    headers.delete("host");
    // Files under /_next/static have their contents in their names, so they can be kept for good.
    const forever = path.startsWith("/_next/static/");
    const res = await fetch(origin + path + url.search, {
      method: request.method,
      headers,
      redirect: "manual",
      cf: forever ? { cacheEverything: true, cacheTtlByStatus: { "200-299": 31536000, "300-599": 0 } } : undefined,
    });
    const out = new Response(res.body, res);
    const to = out.headers.get("location");
    if (to) out.headers.set("location", to.replace(origin, url.origin));
    if (forever && res.ok) out.headers.set("cache-control", "public, max-age=31536000, immutable");
    out.headers.set("strict-transport-security", "max-age=15552000");
    out.headers.set("x-content-type-options", "nosniff");
    out.headers.set("referrer-policy", "strict-origin-when-cross-origin");
    out.headers.set("x-frame-options", "SAMEORIGIN");
    // The page's own links are relative, so from privacy.aiss.studio they need sending home.
    if (path === "/privacy/" && url.hostname === "privacy.aiss.studio")
      return new HTMLRewriter().on('a[href^="/"]', { element: (a) => { a.setAttribute("href", HOME + a.getAttribute("href")); } }).transform(out);
    return out;
  },
};
