// BAZAAR Casual Wear - Service Worker for Push & Offline Support

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = { title: "بازار كاجوال وير 👑", body: "تنبيه جديد من المتجر", url: "/ashraf" };
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const targetUrl = data.data?.url || data.url || "/ashraf";

  const options = {
    body: data.body,
    icon: data.icon || "/icons/icon-192x192.png",
    badge: data.badge || "/icons/icon-192x192.png",
    vibrate: [300, 100, 300, 100, 400],
    sound: "/audio/cash-register.wav",
    silent: false,
    tag: data.tag || "bazaar-alert-" + Date.now(),
    renotify: true,
    requireInteraction: true,
    data: {
      url: targetUrl,
      timestamp: Date.now(),
    },
    actions: [
      { action: "open", title: "فتح الإشعار 👁️" },
      { action: "close", title: "إغلاق ✕" },
    ],
  };

  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  if (event.action === "close") return;

  const urlToOpen = event.notification.data?.url || "/ashraf";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(urlToOpen) && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    })
  );
});
