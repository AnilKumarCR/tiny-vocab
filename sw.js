const prefix='tiny-vocab-'+self.registration.scope+'-';
const name=prefix+'19c18cc7328b';
const files=['index.html','manifest.webmanifest','icon192.png','icon512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name);
 await cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})));
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==name).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return;
 const file=req.url.slice(self.registration.scope.length).split('?')[0]||'index.html';
 if(!files.includes(file))return;
 e.respondWith(caches.open(name).then(async cache=>(await cache.match(new URL(file,self.registration.scope).href))||fetch(req)));
});
