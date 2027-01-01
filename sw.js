// keeps the whole game on the phone, so it opens without a connection
const SHELL='h3d-shell-bdd7e04b6c',DATA='h3d-data-a55520402b';
const PAGE=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-180.png'];
const FILES=["lib/three.min.js", "lib/GLTFLoader.js", "assets/bmw.js", "assets/car.js", "assets/chiron.js", "assets/civic.js", "assets/corolla.js", "assets/corvette.js", "assets/creta.js", "assets/lambo.js", "assets/mustang.js", "assets/nissan.js", "assets/police.js", "assets/porsche.js", "assets/rock_07.js", "assets/rock_09.js", "assets/swift.js", "assets/veg.js", "assets/zen.js"];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 await(await caches.open(SHELL)).addAll(PAGE.map(u=>new Request(u,{cache:'reload'})));
 await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('h3d-')&&k!==SHELL&&k!==DATA)await caches.delete(k);
 await self.clients.claim()})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url),font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(u.origin!==location.origin&&!font)return;
 // the page itself: newest from the network, the saved copy when offline
 if(r.mode==='navigate'){e.respondWith((async()=>{const c=await caches.open(SHELL);
   try{const n=await fetch(r,{cache:'no-cache'});if(n.ok){c.put('index.html',n.clone());return n}return(await c.match('index.html'))||n}
   catch(_){return(await c.match('index.html'))||Response.error()}})());return}
 const big=/\/(assets|lib)\//.test(u.pathname);
 e.respondWith((async()=>{const c=await caches.open(big?DATA:SHELL),hit=await c.match(r);if(hit)return hit;
  try{const n=await fetch(r);if(n.ok||n.type==='opaque')c.put(r,n.clone());return n}
  // a missing .glb makes the game fall back to the .js copy of the model
  catch(_){return new Response('',{status:404})}})())});
// the page asks for everything to be saved and hears how far along it is
let saving=null;
self.addEventListener('message',e=>{if(e.data!=='save')return;const port=e.source;
 saving=saving||(async()=>{const c=await caches.open(DATA);let n=0,bad=0;
  for(const f of FILES){try{if(!await c.match(f)){const res=await fetch(f);if(!res.ok)throw 0;await c.put(f,res)}}catch(_){bad++}
   port.postMessage({saved:++n,total:FILES.length,bad})}
  saving=null})();
 e.waitUntil(saving)});
