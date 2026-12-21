// Umami Cloud proxy, following https://docs.umami.is/docs/bypass-ad-blockers.
// GET  /a/s.js       -> https://cloud.umami.is/script.js (edge-cached for a day)
// POST /a/api/send   -> https://gateway.umami.is/api/send, with the visitor's IP and
//                      user agent forwarded so locations and visitor counts stay right.
// Nothing is logged or stored here; the request body passes through unchanged.
const SCRIPT = "https://cloud.umami.is/script.js";
const SEND = "https://gateway.umami.is/api/send";

export default {
  async fetch(request) {
    const { pathname } = new URL(request.url);

    if (pathname === "/a/s.js" && request.method === "GET") {
      const upstream = await fetch(SCRIPT, { cf: { cacheTtl: 86400, cacheEverything: true } });
      const headers = new Headers(upstream.headers);
      headers.set("Cache-Control", "public, max-age=86400");
      headers.delete("Set-Cookie");
      return new Response(upstream.body, { status: upstream.status, headers });
    }

    if (pathname === "/a/api/send" && request.method === "POST") {
      const upstream = await fetch(SEND, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "User-Agent": request.headers.get("User-Agent") ?? "",
          "X-Forwarded-For": request.headers.get("CF-Connecting-IP") ?? "",
        },
        body: request.body,
      });
      return new Response(upstream.body, {
        status: upstream.status,
        headers: { "Content-Type": upstream.headers.get("Content-Type") ?? "text/plain", "Cache-Control": "no-store" },
      });
    }

    return new Response("Not found", { status: 404 });
  },
};
