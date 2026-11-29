const C='kesef-v87';
const A=['./','./index.html','./app.css?v=87','./app.js?v=87','./compat.js?v=87','./early.js?v=87','./manifest.webmanifest','./icon-192-2.png','./icon-512-2.png','./apple-touch-icon-2.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(/script\.google(usercontent)?\.com$/.test(u.hostname)||u.hostname!==location.hostname||/\.gs$/.test(u.pathname))return;
  const shell=r.mode==='navigate'||/\.(?:html|js|css|json|webmanifest)$/.test(u.pathname);
  e.respondWith((async()=>{
    if(shell){
      try{
        const res=await fetch(r,{cache:'reload'});
        if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}
        return res;
      }catch(err){
        const m=await caches.match(r);
        if(m)return m;
        throw err;
      }
    }
    const m=await caches.match(r);
    const net=fetch(r).then(res=>{if(res&&res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>m);
    return m||net;
  })());
});

function idbGet(k){return new Promise(res=>{try{const r=indexedDB.open('kesef',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>{try{const q=r.result.transaction('kv','readonly').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)}catch(e){res(null)}};r.onerror=()=>res(null)}catch(e){res(null)}})}
self.addEventListener('push',e=>{e.waitUntil((async()=>{
  let items=[];
  try{const s=await idbGet('sync');if(s&&s.url&&s.nt&&/^https:\/\/script\.google\.com\//.test(s.url)){const r=await fetch(s.url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({action:'pull',dev:s.dev,nt:s.nt})});const j=await r.json();if(j&&j.ok&&Array.isArray(j.items))items=j.items}}catch(err){}
  if(!items.length)items=[{title:'הכסף שלי',body:'יש עדכון חדש באפליקציה'}];
  const show=items.length>4?items.slice(-3).concat([{title:'הכסף שלי',body:'ועוד '+(items.length-3)+' עדכונים'}]):items;
  for(const n of show){await self.registration.showNotification(String(n.title||'הכסף שלי').slice(0,60),{body:String(n.body||'').slice(0,240),icon:'icon-192-2.png',badge:'icon-192-2.png',dir:'rtl',lang:'he',data:{type:String(n.type||'')}})}
})())});
self.addEventListener('notificationclick',e=>{e.notification.close();const t=e.notification.data&&e.notification.data.type;
  const url=new URL(t==='msg'?'./#msgs':(t==='budget'||t==='week'||t==='month')?'./#home':'./#tx',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c){if(c.navigate)c.navigate(url).catch(()=>{});return c.focus()}}return self.clients.openWindow(url)}))});
