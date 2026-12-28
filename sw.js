const C='baltic-drift-30f6210a',F=['./','three.min.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','snow.html','world.js','pocket.html','pocket-thumb.png','pk/art.js','pk/game.js','pk/levels.js','pk/shell.js','pk/sound.js','snow/bough.webp','snow/game.js','snow/rider.js','snow/sky-day-far.jpg','snow/sky-day.webp','snow/sky-night-far.jpg','snow/sky-night.webp','snow/sky-sun-far.jpg','snow/sky-sun.webp','snow/thumb-day.jpg','snow/thumb-night.jpg','snow/thumb-pipe.jpg','snow/thumb-sun.jpg','snow/thumb-wild.jpg'];
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('baltic-drift-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
/* page: newest when online, saved copy when not; everything else from the saved copy */
addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
 const N=new URL(q.url).pathname,P=N.endsWith('/snow.html')?'snow.html':N.endsWith('/pocket.html')?'pocket.html':'./';
 if(q.mode==='navigate')e.respondWith(fetch(q).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(P,k))}return r}).catch(()=>caches.match(P)));
 else e.respondWith(caches.match(q).then(r=>r||fetch(q)))});
