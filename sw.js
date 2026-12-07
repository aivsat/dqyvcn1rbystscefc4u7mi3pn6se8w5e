const V="etalase-v2";
const CDN="https://cdn.jsdelivr.net/";
const EKSTRA=["https://staticimgly.com/","https://esm.sh/"]; // library & model hapus background
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.allSettled([
    c.add("./"),
    c.add(CDN+"npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js")
  ])).then(()=>self.skipWaiting()));
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim()));
});
self.addEventListener("fetch",e=>{
  const r=e.request, u=new URL(r.url);
  if(r.method!=="GET") return;
  if(u.origin!==location.origin && !r.url.startsWith(CDN) && !EKSTRA.some(x=>r.url.startsWith(x))) return; // Supabase API dll tidak disentuh
  if(r.mode==="navigate"){
    e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put("./",cp));return res;})
      .catch(()=>caches.match("./")));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));}
    return res;
  })));
});
