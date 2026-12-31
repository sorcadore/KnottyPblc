/* Offline-Betrieb: sofort aus dem Cache antworten, im Hintergrund auffrischen.
   Eine neue Version erscheint deshalb beim übernächsten Start. Projekte liegen in IndexedDB, nicht hier. */
const CACHE='maschenfenster-app',FILES=['./','manifest.webmanifest','rubik.woff2','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
  const key=q.mode==='navigate'?new URL('./',location).href:q.url;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(key);
    const net=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
    if(!hit)return net;
    e.waitUntil(net.catch(()=>{}));return hit;
  }));
});
