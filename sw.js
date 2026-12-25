// Macht die App offline nutzbar: Kopie zuerst, im Hintergrund aktualisieren
// Bei jedem Update den Namen in C hochzählen, sonst merken die Handys nichts davon
const C='gym-log-v8-5-1',F=['./','index.html','manifest.json','icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))));self.skipWaiting()});
// Nach einem Update die offene App gleich neu laden. Nicht auf navigate warten, sonst blockiert sich das gegenseitig
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const alt=(await caches.keys()).filter(n=>n.startsWith('gym-log-')&&n!==C);
  await Promise.all(alt.map(n=>caches.delete(n)));await self.clients.claim();
  if(alt.length)for(const w of await self.clients.matchAll({type:'window'}))try{w.navigate(w.url).catch(()=>{})}catch(x){}
})()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true}),net=fetch(e.request.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(e.request,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}return net}))});
