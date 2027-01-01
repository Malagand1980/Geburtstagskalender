// Offline-Cache: App-Dateien werden beim ersten Besuch gespeichert. Nutzerdaten liegen in localStorage, nicht hier.
// Bei jeder Änderung hochzählen, zusammen mit VERSION in index.html.
const CACHE = "gb-app-v12.2";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./bg-hoch.webp", "./bg-quer.webp", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Wikipedia-Antworten nicht im App-Cache speichern (die App merkt sich gekürzte Infos selbst).
  if (new URL(e.request.url).hostname.endsWith("wikipedia.org")) return;
  e.respondWith(
    fetch(e.request).then(r => { if (r && r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; })
      .catch(() => caches.match(e.request).then(m => m || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
