/* Service Worker für die Wetter-App
 * - index.html und Manifest: immer zuerst aus dem Netz (damit Updates sofort ankommen), ohne Netz aus dem Zwischenspeicher
 * - Bibliotheken (Chart.js, Leaflet, SunCalc): einmal laden, danach auch offline verfügbar (im Hintergrund aktualisiert)
 * - Wetter-APIs, Radar, Karten und Webcams werden NICHT zwischengespeichert (die App hält den letzten Wetterstand selbst vor)
 * Die Version kommt aus der Adresse (sw.js?v=...). Ändert sich VERSION in der index.html, wird dieser Worker neu installiert
 * und alte Zwischenspeicher werden gelöscht.
 */
const V = new URL(self.location.href).searchParams.get("v") || "0";
const SHELL_CACHE = "wetter-shell-" + V;
const LIB_CACHE = "wetter-libs";
const SHELL = ["./", "index.html", "manifest.webmanifest"];
const LIB_HOSTS = ["cdnjs.cloudflare.com", "cdn.jsdelivr.net"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(SHELL_CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(k => k.startsWith("wetter-shell-") && k !== SHELL_CACHE)
        .map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // App-Dateien: Netz zuerst, Zwischenspeicher als Rückfall
  const own = url.origin === self.location.origin;
  const isShell = own && (req.mode === "navigate" || /(^|\/)(index\.html|manifest\.webmanifest)?$/.test(url.pathname));
  if (isShell) {
    e.respondWith(
      fetch(req, { cache: "no-cache" })
        .then(res => {
          if (res.ok) { const copy = res.clone(); caches.open(SHELL_CACHE).then(c => c.put(req, copy)); }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then(hit => hit || caches.match("index.html") || caches.match("./")))
    );
    return;
  }

  // Bibliotheken: Zwischenspeicher zuerst, im Hintergrund aktualisieren
  if (LIB_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.open(LIB_CACHE).then(cache =>
        cache.match(req).then(hit => {
          const net = fetch(req)
            .then(res => { if (res.ok || res.type === "opaque") cache.put(req, res.clone()); return res; })
            .catch(() => hit);
          return hit || net;
        })
      )
    );
  }
  // alles andere: normal übers Netz
});
