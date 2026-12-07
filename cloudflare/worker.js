const ORIGIN = "https://raw.githubusercontent.com/3rb401-blip/hajar-fusion/cloudflare-static";

const MIME_TYPES = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  json: "application/json; charset=utf-8",
  svg: "image/svg+xml",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  avif: "image/avif",
  ico: "image/x-icon",
  woff: "font/woff",
  woff2: "font/woff2",
  ttf: "font/ttf",
};

export default {
  async fetch(request) {
    const url = new URL(request.url);
    let pathname;

    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      return new Response("Bad request", { status: 400 });
    }

    if (pathname.includes("..") || pathname.includes("\\")) {
      return new Response("Not found", { status: 404 });
    }

    const assetPath = pathname === "/" ? "/index.html" : pathname;
    const fileName = assetPath.split("/").pop() ?? "";
    const extension = fileName.includes(".") ? fileName.split(".").pop()?.toLowerCase() ?? "" : "";
    const isHashedAsset = assetPath.startsWith("/assets/");
    const cacheTtl = isHashedAsset ? 31536000 : 60;

    let upstream = await fetch(ORIGIN + assetPath, {
      cf: { cacheEverything: true, cacheTtl },
    });

    // Client-side routes such as /dashboard and /suppliers resolve to the SPA shell.
    if (!upstream.ok && !extension) {
      upstream = await fetch(ORIGIN + "/index.html", {
        cf: { cacheEverything: true, cacheTtl: 60 },
      });
    }

    if (!upstream.ok) {
      return new Response("Not found", {
        status: 404,
        headers: { "Cache-Control": "no-store" },
      });
    }

    const headers = new Headers(upstream.headers);
    headers.set(
      "Content-Type",
      MIME_TYPES[extension] ?? upstream.headers.get("Content-Type") ?? "application/octet-stream",
    );
    headers.set(
      "Cache-Control",
      isHashedAsset ? "public, max-age=31536000, immutable" : "no-cache",
    );
    headers.set("X-Content-Type-Options", "nosniff");

    return new Response(upstream.body, {
      status: 200,
      headers,
    });
  },
};
