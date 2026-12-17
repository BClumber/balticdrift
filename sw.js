const C='baltic-drift-a44f4d60',F=['./','three.min.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('baltic-drift-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
/* page: newest when online, saved copy when not; everything else from the saved copy */
addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 if(q.mode==='navigate')e.respondWith(fetch(q).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put('./',k))}return r}).catch(()=>caches.match('./')));
 else e.respondWith(caches.match(q).then(r=>r||fetch(q)))});
