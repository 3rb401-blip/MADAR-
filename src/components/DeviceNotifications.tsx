import { useEffect, useState } from "react";
import { BellRing, BellOff, CheckCircle2, Smartphone, ShieldCheck } from "lucide-react";
import { supabase } from "../lib/supabase";

type Language = "AR" | "EN";
const VAPID_PUBLIC_KEY = "BGDiIA8PLIvY5rpiZW96wAvvfHUw8jH_JwFvjvBygn-Iq2aDvnuHSaTX1E1fSM7e6t7-TgGA-NqXiRbeRas77MA";

function base64UrlToUint8Array(value: string): Uint8Array {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

export default function DeviceNotifications({ userId, language }: { userId: string; language: Language }) {
  const ar = language === "AR";
  const [enabled, setEnabled] = useState(false);
  const [supported, setSupported] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
      setSupported(false);
      return;
    }
    void (async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
        const subscription = await registration.pushManager.getSubscription();
        if (subscription && supabase) {
          const json = subscription.toJSON();
          if (json.endpoint && json.keys?.p256dh && json.keys?.auth) {
            const { error: syncError } = await supabase.from("hf_push_subscriptions").upsert({
              user_id: userId,
              endpoint: json.endpoint,
              p256dh: json.keys.p256dh,
              auth: json.keys.auth,
              user_agent: navigator.userAgent,
              updated_at: new Date().toISOString(),
            }, { onConflict: "endpoint" });
            if (syncError) throw syncError;
          }
        }
        if (active) setEnabled(Boolean(subscription));
      } catch (reason) {
        console.error("MADAR push setup check failed:", reason);
        if (active) setError(ar ? "تعذر تجهيز إشعارات الجهاز على هذا المتصفح." : "Device notifications could not be prepared in this browser.");
      }
    })();
    return () => { active = false; };
  }, [userId, ar]);

  async function enable() {
    if (!supabase || !userId) return;
    setBusy(true); setError(""); setNotice("");
    try {
      if (Notification.permission === "denied") {
        throw new Error(ar ? "الإشعارات محظورة من إعدادات المتصفح. اسمح بها من إعدادات الموقع." : "Notifications are blocked. Allow them in your browser site settings.");
      }
      const permission = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
      if (permission !== "granted") throw new Error(ar ? "لم يتم السماح بالإشعارات." : "Notification permission was not granted.");

      const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: base64UrlToUint8Array(VAPID_PUBLIC_KEY),
        });
      }
      const json = subscription.toJSON();
      if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) throw new Error("The browser returned an incomplete push subscription.");
      const { error: saveError } = await supabase.from("hf_push_subscriptions").upsert({
        user_id: userId,
        endpoint: json.endpoint,
        p256dh: json.keys.p256dh,
        auth: json.keys.auth,
        user_agent: navigator.userAgent,
        updated_at: new Date().toISOString(),
      }, { onConflict: "endpoint" });
      if (saveError) throw saveError;
      setEnabled(true);
      setNotice(ar ? "تم تفعيل إشعارات الجهاز لهذا المتصفح." : "Device notifications are enabled for this browser.");
    } catch (reason) {
      console.error("MADAR push enable failed:", reason);
      setError(reason instanceof Error ? reason.message : (ar ? "تعذر تفعيل الإشعارات." : "Could not enable notifications."));
    } finally {
      setBusy(false);
    }
  }

  async function disable() {
    if (!supabase || !userId) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const registration = await navigator.serviceWorker.getRegistration("/");
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        const endpoint = subscription.endpoint;
        await subscription.unsubscribe();
        const { error: deleteError } = await supabase.from("hf_push_subscriptions").delete().eq("user_id", userId).eq("endpoint", endpoint);
        if (deleteError) throw deleteError;
      }
      setEnabled(false);
      setNotice(ar ? "تم إيقاف إشعارات هذا الجهاز." : "Notifications are disabled for this device.");
    } catch (reason) {
      console.error("MADAR push disable failed:", reason);
      setError(reason instanceof Error ? reason.message : (ar ? "تعذر إيقاف الإشعارات." : "Could not disable notifications."));
    } finally {
      setBusy(false);
    }
  }

  return <section className="madar-device-notifications" aria-labelledby="madar-device-notifications-title">
    <div className="madar-device-notifications-icon"><Smartphone size={22}/></div>
    <div className="madar-device-notifications-copy">
      <span className="madar-device-notifications-kicker">{ar ? "تنبيهات الجهاز" : "DEVICE ALERTS"}</span>
      <h3 id="madar-device-notifications-title">{ar ? "خليك على تواصل مع مدار" : "Stay connected to MADAR"}</h3>
      <p>{ar ? "استقبل الرسائل والتنبيهات على شاشة الموبايل حتى لو الموقع مش مفتوح. الصوت حسب إعدادات جهازك." : "Receive messages and alerts on your phone even when the site is closed. Sound follows your device settings."}</p>
      {!supported ? <small className="madar-device-notifications-note"><ShieldCheck size={14}/>{ar ? "هذا المتصفح لا يدعم إشعارات Push. جرّب Chrome أو ثبّت التطبيق على الشاشة الرئيسية." : "This browser does not support push. Try Chrome or install the app to your home screen."}</small> : <>
        <div className="madar-device-notifications-status">{enabled ? <><CheckCircle2 size={15}/>{ar ? "الإشعارات مفعّلة على هذا الجهاز" : "Notifications are enabled on this device"}</> : <><BellOff size={15}/>{ar ? "الإشعارات غير مفعّلة على هذا الجهاز" : "Notifications are not enabled on this device"}</>}</div>
        <button type="button" onClick={() => void (enabled ? disable() : enable())} disabled={busy} className={enabled ? "madar-device-notifications-button secondary" : "madar-device-notifications-button"}>
          {busy ? (ar ? "جارٍ التنفيذ..." : "Please wait...") : enabled ? (ar ? "إيقاف إشعارات هذا الجهاز" : "Turn off on this device") : <><BellRing size={16}/>{ar ? "تفعيل إشعارات الجهاز" : "Enable device notifications"}</>}
        </button>
      </>}
      {notice && <small className="madar-device-notifications-success" role="status">{notice}</small>}
      {error && <small className="madar-device-notifications-error" role="alert">{error}</small>}
    </div>
  </section>;
}
