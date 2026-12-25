// Erst das Netz, damit neue Versionen sofort ankommen, ohne Netz der Speicher.
const NAME='stiftschloss-1',DATEIEN=['./','manifest.webmanifest','symbol-180.png','symbol-192.png','symbol-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(DATEIEN)));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('stiftschloss-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 e.respondWith((async()=>{const c=await caches.open(NAME),alt=()=>c.match(r,{ignoreSearch:true}).then(a=>a||(r.mode==='navigate'?c.match('./'):undefined));
  try{const a=await fetch(r,{signal:AbortSignal.timeout(4000)});if(a.ok)await c.put(r,a.clone());return a;}catch{return await alt()||Response.error();}})());});
