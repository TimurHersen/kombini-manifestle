// Keeps the app working offline once it has been opened. Bump VERSION when files change.
const VERSION = "kombini-manifestle-5";
const FILES = ["./", "index.html", "css/app.css", "js/app.js", "js/doll.js", "js/items.js", "js/intro.js", "js/sound.js", "css/intro.css", "media/kombin-atesi.mp3", "manifest.webmanifest", "icons/icon.svg", "icons/icon-180.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then((r) => { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
});
