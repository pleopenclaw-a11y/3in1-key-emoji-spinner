const version='keykes-a2-3.0.0';
const legacy='3in1-spinner-cache-v2.9-emoji-grapheme';
const files=['./','./index.html','./app.css','./core.js','./app.js','./metrics.js','./qrcode.js','./manifest.json','./icon-192x192.png','./icon-512x512.png'];
async function install(){
  const cache=await caches.open(version);
  await cache.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})));
  for(const file of files.slice(0,2)){
    const page=await cache.match(file);
    if(!(await page.text()).includes('name="version" content="3.0.0"'))throw Error('Release not yet available');
  }
  await self.skipWaiting();
}
self.addEventListener('install',e=>e.waitUntil(install()));
async function activate(){
  await self.clients.claim();
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>(k.startsWith('keykes-a2-')||k===legacy)&&k!==version).map(k=>caches.delete(k)));
}
self.addEventListener('activate',e=>e.waitUntil(activate()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const path=files.find(f=>new URL(f,self.registration.scope).pathname===u.pathname);
  if(!path)return;
  if(e.request.mode==='navigate')e.waitUntil(caches.delete(legacy));
  e.respondWith(caches.open(version).then(c=>c.match(path)).then(r=>r||fetch(e.request)));
});
