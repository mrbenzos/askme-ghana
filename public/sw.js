// Minimal service worker so ASKME Ghana is installable as a PWA on mobile & desktop
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // Network-first pass-through so dynamic auth, quizzes, and AI classroom stay live
});
