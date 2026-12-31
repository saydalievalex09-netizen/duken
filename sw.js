/* Дукен: интернетсиз очилиши учун. Интернет бўлса доим янги нусха олинади. Савдолар бу ерда сақланмайди. */
const C='duken-1',CORE=['./','manifest.webmanifest','icon-192.png','icon-512.png'],FONTS=['fonts.googleapis.com','fonts.gstatic.com'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('duken-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
async function page(e){
 const c=await caches.open(C),old=await c.match('./');
 const net=fetch('./',{cache:'no-cache'}).then(r=>{if(!r.ok||r.redirected)throw Error('net');e.waitUntil(c.put('./',r.clone()));return r});
 if(!old)return net;
 e.waitUntil(net.catch(()=>{}));
 return Promise.race([net.catch(()=>old),new Promise(r=>setTimeout(r,4000,old))]);
}
async function kept(q){
 const c=await caches.open(C),old=await c.match(q);if(old)return old;
 const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r;
}
addEventListener('fetch',e=>{
 const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
 if(q.mode==='navigate')e.respondWith(page(e));
 else if(FONTS.includes(u.host))e.respondWith(kept(q));
 else if(u.origin===location.origin)e.respondWith(fetch(q).catch(async()=>await caches.match(q)||Response.error()));
});
