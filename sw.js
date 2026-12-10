/* Service Worker für die Wetter-App
 * - index.html und Manifest: immer zuerst aus dem Netz (damit Updates sofort ankommen), ohne Netz aus dem Zwischenspeicher
 * - Bibliotheken (Chart.js, Leaflet, SunCalc): einmal laden, danach auch offline verfügbar (im Hintergrund aktualisiert)
 * - Wetter-APIs, Radar, Karten und Webcams werden NICHT zwischengespeichert (die App hält den letzten Wetterstand selbst vor)
 * Die Version kommt aus der Adresse (sw.js?v=...). Ändert sich VERSION in der index.html, wird dieser Worker neu installiert
 * und alte Zwischenspeicher werden gelöscht.
 */
const V = new URL(self.location.href).searchParams.get("v") || "0";
const SHELL_CACHE = "wetter-shell-" + V;
const LIB_CACHE = "wetter-libs-2";

// Lädt eine Bibliothek mit prüfbarem Status, damit keine Fehlerseite im Zwischenspeicher landet
const loadLib = (cache, url) => fetch(url, { mode: "cors", credentials: "omit" })
  .then(res => { if (res.ok) cache.put(url, res.clone()); return res; });
const SHELL = ["./", "index.html", "manifest.webmanifest"];
// Muss zu den <script>- und <link>-Adressen in der index.html passen
const LIBS = [
  "https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js", 
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css", 
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js", 
  "https://cdn.jsdelivr.net/npm/suncalc@1.9.0/suncalc.min.js"
];
const LIB_HOSTS = ["cdnjs.cloudflare.com", "cdn.jsdelivr.net"];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(SHELL_CACHE)
      .then(c => Promise.all(SHELL.map(u => c.add(new Request(u, { cache: "reload" })).catch(() => {}))))
      .then(() => caches.open(LIB_CACHE))
      .then(c => Promise.all(LIBS.map(u => c.match(u).then(hit => hit || loadLib(c, u)).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(k => k === "wetter-libs" || (k.startsWith("wetter-shell-") && k !== SHELL_CACHE))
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
    const net = fetch(req, { cache: "no-cache" }).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(SHELL_CACHE).then(c => c.put(req, copy)); }
      return res;
    });
    const cached = async () => (await caches.match(req, { ignoreSearch: true }))
      || (req.mode === "navigate" ? (await caches.match("index.html")) || (await caches.match("./")) : undefined);
    // Bei sehr schlechtem Netz nach 4 Sekunden den gespeicherten Stand zeigen
    const slow = new Promise(ok => setTimeout(ok, 4000)).then(cached);
    e.respondWith(
      Promise.race([net, slow.then(hit => hit || net)])
        .catch(async () => (await cached()) || Response.error())
    );
    e.waitUntil(net.catch(() => {}));
    return;
  }

  // Bibliotheken: Zwischenspeicher zuerst, im Hintergrund aktualisieren
  if (LIB_HOSTS.includes(url.hostname)) {
    e.respondWith(
      caches.open(LIB_CACHE).then(cache =>
        cache.match(req.url).then(hit => {
          const net = loadLib(cache, req.url).catch(() => hit || Response.error());
          return hit || net;
        })
      )
    );
  }
  // alles andere: normal übers Netz
});
