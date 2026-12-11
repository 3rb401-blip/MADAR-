import { createClient } from "npm:@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function sha1(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function requiredEnv(name: string): string {
  const value = Deno.env.get(name)?.trim();
  if (!value) throw new Error(`Missing server secret: ${name}`);
  return value;
}

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const authorization = request.headers.get("Authorization") || "";
    const token = authorization.replace(/^Bearer\s+/i, "");
    if (!token) return json({ error: "Authentication required" }, 401);

    const supabaseUrl = requiredEnv("SUPABASE_URL");
    const serviceRoleKey = requiredEnv("SUPABASE_SERVICE_ROLE_KEY");
    const cloudName = requiredEnv("CLOUDINARY_CLOUD_NAME");
    const apiKey = requiredEnv("CLOUDINARY_API_KEY");
    const apiSecret = requiredEnv("CLOUDINARY_API_SECRET");

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await admin.auth.getUser(token);
    const user = authData.user;
    if (authError || !user) return json({ error: "Invalid session" }, 401);

    const body = await request.json();
    if (body?.action === "sign_ad") {
      const { data: adminRow, error: adminError } = await admin.from("hf_admins").select("user_id").eq("user_id", user.id).maybeSingle();
      if (adminError || !adminRow) return json({ error: "Administrator access required" }, 403);
      const folder = "madar/advertisements";
      const timestamp = Math.floor(Date.now() / 1000);
      const publicId = crypto.randomUUID();
      const params = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
      const signature = await sha1(params + apiSecret);
      return json({ cloud_name: cloudName, api_key: apiKey, timestamp, folder, public_id: publicId, signature });
    }
    if (body?.action === "delete_ad") {
      const timestamp = Math.floor(Date.now() / 1000);
      const { data: adminRow, error: adminError } = await admin.from("hf_admins").select("user_id").eq("user_id", user.id).maybeSingle();
      if (adminError || !adminRow) return json({ error: "Administrator access required" }, 403);
      if (!Array.isArray(body.urls) || body.urls.length > 10) return json({ error: "Invalid media list" }, 400);
      const results: unknown[] = [];
      for (const rawUrl of body.urls) {
        if (typeof rawUrl !== "string") continue;
        let parsed: URL;
        try { parsed = new URL(rawUrl); } catch { continue; }
        if (parsed.hostname !== `${cloudName}.res.cloudinary.com`) continue;
        const marker = "/image/upload/";
        const markerIndex = parsed.pathname.indexOf(marker);
        if (markerIndex < 0) continue;
        const parts = parsed.pathname.slice(markerIndex + marker.length).split("/");
        if (parts[0]?.match(/^v\\d+$/)) parts.shift();
        const last = parts.pop() || "";
        const publicId = [parts.join("/"), last.replace(/\\.[^.]+$/, "")].filter(Boolean).join("/");
        if (!publicId.startsWith("madar/advertisements/")) continue;
        const deleteParams = `public_id=${publicId}&timestamp=${timestamp}`;
        const signature = await sha1(deleteParams + apiSecret);
        const form = new URLSearchParams({ public_id: publicId, timestamp: String(timestamp), api_key: apiKey, signature });
        const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, { method: "POST", body: form });
        const result = await response.json();
        if (!response.ok || result.result !== "ok" && result.result !== "not found") throw new Error("Cloudinary could not delete the advertisement image.");
        results.push({ public_id: publicId, result: result.result });
      }
      return json({ deleted: results.length, results });
    }
    const listingId = Number(body?.listing_id);
    const resourceType = body?.resource_type;
    if (!Number.isSafeInteger(listingId) || listingId <= 0) return json({ error: "Invalid listing" }, 400);
    if (resourceType !== "image" && resourceType !== "video") return json({ error: "Invalid media type" }, 400);

    const { data: role, error: roleError } = await admin
      .from("hf_account_roles")
      .select("account_type")
      .eq("user_id", user.id)
      .eq("account_type", "trader")
      .maybeSingle();
    if (roleError) throw roleError;
    if (!role) return json({ error: "Trader account required" }, 403);

    const { data: listing, error: listingError } = await admin
      .from("hf_listings")
      .select("id")
      .eq("id", listingId)
      .eq("seller_id", user.id)
      .maybeSingle();
    if (listingError) throw listingError;
    if (!listing) return json({ error: "Listing not found or not owned by this trader" }, 404);

    const folder = `madar/traders/${user.id}/listings/${listingId}`;
    const timestamp = Math.floor(Date.now() / 1000);

    if (body.action === "sign") {
      const publicId = `${crypto.randomUUID()}`;
      const params = `folder=${folder}&public_id=${publicId}&timestamp=${timestamp}`;
      const signature = await sha1(params + apiSecret);
      return json({ cloud_name: cloudName, api_key: apiKey, timestamp, folder, public_id: publicId, signature });
    }

    if (body.action === "delete") {
      if (!Array.isArray(body.urls) || body.urls.length > 20) return json({ error: "Invalid media list" }, 400);
      const results: unknown[] = [];
      for (const rawUrl of body.urls) {
        if (typeof rawUrl !== "string") continue;
        let parsed: URL;
        try { parsed = new URL(rawUrl); } catch { continue; }
        if (parsed.hostname !== `${cloudName}.res.cloudinary.com`) continue;
        const marker = `/${resourceType}/upload/`;
        const markerIndex = parsed.pathname.indexOf(marker);
        if (markerIndex < 0) continue;
        const parts = parsed.pathname.slice(markerIndex + marker.length).split("/");
        if (parts[0]?.match(/^v\d+$/)) parts.shift();
        const last = parts.pop() || "";
        const publicId = [parts.join("/"), last.replace(/\.[^.]+$/, "")].filter(Boolean).join("/");
        if (!publicId.startsWith(folder + "/")) continue;
        const deleteParams = `public_id=${publicId}&timestamp=${timestamp}`;
        const signature = await sha1(deleteParams + apiSecret);
        const form = new URLSearchParams({ public_id: publicId, timestamp: String(timestamp), api_key: apiKey, signature });
        const response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`, { method: "POST", body: form });
        const result = await response.json();
        if (!response.ok || result.result !== "ok" && result.result !== "not found") {
          throw new Error("Cloudinary could not delete one of the listing assets.");
        }
        results.push({ public_id: publicId, result: result.result });
      }
      return json({ deleted: results.length, results });
    }

    return json({ error: "Unsupported action" }, 400);
  } catch (error) {
    console.error("MADAR Cloudinary media function failed:", error);
    return json({ error: error instanceof Error ? error.message : "Media operation failed" }, 500);
  }
});
