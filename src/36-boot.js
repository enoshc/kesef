/* ---------- boot ---------- */
load();if(LOCK.on())LOCK.show();takeJoinHash();takeGsHash();document.body.classList.toggle('ro',!!(SY.on&&SY.ro));runRec(true);route();loadAvatar();resetIdle();if(SY.on){saveSyncInfo();setTimeout(()=>PUSH.refresh(),4000)}
if(SY.on){setSync('ok');Sync.run(true)}
setInterval(()=>{if(SY.on&&document.visibilityState==='visible')Sync.run()},20000);
setInterval(()=>{if(SY.on)chrome()},30000);
let hiddenAt=0;
function backToNow(){ui.cur=nowYm;ui.scope='month';ui.tagF='';ui.q='';ui.catF='';ui.typeF='all';const q=$('#q');if(q)q.value=''}
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState!=='visible'){hiddenAt=Date.now();persistNow();return}
  const newDay=new Date().toDateString()!==T0.toDateString();
  if(hiddenAt&&(newDay||Date.now()-hiddenAt>10*60e3)&&!$$('dialog').some(d=>d.open)){persistNow();location.reload();return}
  if(SY.on)Sync.run();
});
window.addEventListener('pageshow',e=>{if(e.persisted){backToNow();render()}});
window.addEventListener('online',()=>{if(SY.on)Sync.run()});
window.addEventListener('offline',()=>{if(SY.on)setSync('offline')});
try{navigator.storage?.persist?.()}catch{}
if('serviceWorker' in navigator&&location.protocol==='https:'){const hadSW=!!navigator.serviceWorker.controller;let swReload=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadSW&&!swReload){swReload=true;location.reload()}});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{r.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{})}
const verEl=document.querySelector('.dnote[data-build]');if(verEl)verEl.insertAdjacentHTML('beforeend',' <span class="hint">גרסה '+verEl.dataset.build+'</span>');
