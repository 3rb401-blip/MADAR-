export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/sitemap.xml") {
      const asset = await env.ASSETS.fetch(request);
      const contentType = asset.headers.get("content-type") || "";

      if (!asset.ok || !contentType.toLowerCase().includes("xml")) {
        return new Response("Sitemap XML is not available.", {
          status: 404,
          headers: {
            "content-type": "text/plain; charset=utf-8",
            "cache-control": "no-store",
          },
        });
      }

      const headers = new Headers(asset.headers);
      headers.set("content-type", "application/xml; charset=utf-8");
      headers.set("x-content-type-options", "nosniff");
      return new Response(asset.body, {
        status: asset.status,
        headers,
      });
    }

    return env.ASSETS.fetch(request);
  },
};
