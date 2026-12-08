import { createClient } from "npm:@supabase/supabase-js@2.49.4";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "content-type, x-madar-push-hook",
};

Deno.serve(async (request: Request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return new Response("Method not allowed", { status: 405, headers: corsHeaders });

  try {
    const url = Deno.env.get("SUPABASE_URL");
    const secretKeys = JSON.parse(Deno.env.get("SUPABASE_SECRET_KEYS") || "{}");
    const serviceKey = secretKeys.default || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !serviceKey) throw new Error("Push service backend credentials are unavailable.");

    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: config, error: configError } = await admin.rpc("madar_get_push_config");
    if (configError) throw configError;
    const hookSecret = config?.madar_push_hook_secret;
    if (!hookSecret || request.headers.get("x-madar-push-hook") !== hookSecret) {
      return new Response("Unauthorized", { status: 401, headers: corsHeaders });
    }
    const body = await request.json();
    const notificationId = Number(body?.notification_id);
    if (!Number.isFinite(notificationId)) return new Response("Invalid notification id", { status: 400, headers: corsHeaders });

    const vapidPublic = config?.madar_vapid_public_key;
    const vapidPrivate = config?.madar_vapid_private_key;
    if (!vapidPublic || !vapidPrivate) throw new Error("VAPID keys are not configured.");
    webpush.setVapidDetails("https://madar.3-r-b-401.workers.dev", vapidPublic, vapidPrivate);

    const { data: notification, error: notificationError } = await admin
      .from("hf_notifications")
      .select("id,user_id,type,title,conversation_id,message_id")
      .eq("id", notificationId)
      .maybeSingle();
    if (notificationError) throw notificationError;
    if (!notification) return Response.json({ sent: 0, reason: "notification_not_found" }, { headers: corsHeaders });

    const { data: subscriptions, error: subscriptionError } = await admin
      .from("hf_push_subscriptions")
      .select("id,endpoint,p256dh,auth")
      .eq("user_id", notification.user_id);
    if (subscriptionError) throw subscriptionError;

    const targetUrl = notification.type === "message" ? "/messages" : "/notifications";
    const payload = JSON.stringify({
      title: notification.title || (notification.type === "message" ? "رسالة جديدة على MADAR" : "إشعار جديد من MADAR"),
      body: notification.type === "message" ? "وصلك رسالة جديدة. افتح مدار للاطلاع عليها." : "لديك تحديث جديد على إمبراطورية الأحجار.",
      icon: "/madar-icon.svg",
      badge: "/madar-icon.svg",
      tag: notification.type === "message" ? "madar-message-" + (notification.conversation_id || notification.id) : "madar-alert-" + notification.id,
      url: targetUrl,
    });

    const results = await Promise.all((subscriptions || []).map(async (item) => {
      try {
        await webpush.sendNotification({ endpoint: item.endpoint, keys: { p256dh: item.p256dh, auth: item.auth } }, payload, { TTL: 86400 });
        return { ok: true };
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await admin.from("hf_push_subscriptions").delete().eq("id", item.id);
        } else {
          console.error("Push delivery failed:", statusCode, error);
        }
        return { ok: false, statusCode };
      }
    }));

    return Response.json({ sent: results.filter((result) => result.ok).length, attempted: results.length }, { headers: corsHeaders });
  } catch (error) {
    console.error("MADAR push handler failed:", error);
    return Response.json({ error: error instanceof Error ? error.message : "Push delivery failed" }, { status: 500, headers: corsHeaders });
  }
});
