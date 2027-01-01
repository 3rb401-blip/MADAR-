const CACHE_NAME = "madar-shell-v3";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { body: event.data?.text() || "لديك إشعار جديد على MADAR" };
  }

  const title = payload.title || "MADAR";
  const options = {
    body: payload.body || "لديك تحديث جديد على إمبراطورية الأحجار",
    icon: payload.icon || "/madar-app-icon.svg?v=3",
    badge: payload.badge || "/madar-app-icon.svg?v=3",
    tag: payload.tag || "madar-notification",
    renotify: true,
    data: { url: payload.url || "/notifications" },
    vibrate: [180, 90, 180],
    timestamp: Date.now(),
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = new URL(event.notification.data?.url || "/notifications", self.location.origin).href;
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const client of windows) {
      if ("focus" in client) {
        await client.navigate(target);
        return client.focus();
      }
    }
    return self.clients.openWindow(target);
  })());
});
