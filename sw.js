const prefix='tiny-vocab-'+self.registration.scope+'-';
const name=prefix+'bb5d3fa97c32';
const files=['index.html','manifest.webmanifest','icon192.png','icon512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name);
 await cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})));
 if(self.skipWaiting)await self.skipWaiting();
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
 if(file==='index.html' && req.mode==='navigate'){
  e.respondWith((async()=>{
   const cache=await caches.open(name);
   try{
    const response=await fetch(req,{cache:'no-cache',signal:AbortSignal.timeout(4500)});
    if(response.ok)return response;
   }catch{}
   return (await cache.match(new URL(file,self.registration.scope).href))||fetch(req);
  })());
  return;
 }
 e.respondWith(caches.open(name).then(async cache=>(await cache.match(new URL(file,self.registration.scope).href))||fetch(req)));
});
