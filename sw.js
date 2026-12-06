/* Native Catch service worker: app files network-first (so updates show), photos and map tiles cache-first. */
const V="nc-v4";
const APP=["./","index.html","style.css?v=4","app.js?v=4","art.js?v=4","bug3d.js?v=4","data.js?v=4","lib/three.min.js","world.js?v=4","gamedata.js?v=4","plant3d.js?v=4","manifest.webmanifest","icons/icon-192.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(APP)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="nc-img").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(e.request.method!=="GET")return;
  if(u.origin===location.origin){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request)));return}
  if(/inaturalist-open-data|static\.inaturalist|tile\.openstreetmap/.test(u.host)){e.respondWith(caches.open("nc-img").then(c=>c.match(e.request).then(m=>m||fetch(e.request).then(r=>{if(r.ok||r.type==="opaque")c.put(e.request,r.clone());return r}))))}});
