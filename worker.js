function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  headers.set("x-content-type-options", "nosniff");
  headers.set("x-frame-options", "DENY");
  headers.set("referrer-policy", "strict-origin-when-cross-origin");
  headers.set("strict-transport-security", "max-age=31536000");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/sitemap.xml") {
      const asset = await env.ASSETS.fetch(request);
      const contentType = asset.headers.get("content-type") || "";

      if (!asset.ok || !contentType.toLowerCase().includes("xml")) {
        return withSecurityHeaders(new Response("Sitemap XML is not available.", {
          status: 404,
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "no-store",
          },
        }));
      }

      const headers = new Headers(asset.headers);
      headers.set("content-type", "application/xml; charset=utf-8");
      return withSecurityHeaders(new Response(asset.body, {
        status: asset.status,
        statusText: asset.statusText,
        headers,
      }));
    }

    return withSecurityHeaders(await env.ASSETS.fetch(request));
  },
};
