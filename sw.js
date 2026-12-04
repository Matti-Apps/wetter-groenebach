const C="wetter-v2",CDN=["cdnjs.cloudflare.com","cdn.jsdelivr.net"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html"])));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
const keep=(req,r)=>{const k=r.clone();caches.open(C).then(c=>c.put(req,k));return r};
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.origin===location.origin)e.respondWith(fetch(e.request).then(r=>keep(e.request,r)).catch(()=>caches.match(e.request)));
  else if(CDN.includes(u.hostname))e.respondWith(caches.match(e.request).then(h=>h||fetch(e.request).then(r=>keep(e.request,r))));
});
