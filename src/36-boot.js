/* ---------- boot ---------- */
try{const bag=(location.hash.length>1?location.hash.slice(1):'')+(location.search.length>1?'&'+location.search.slice(1):'');if(/access_token=|error=/.test(bag)){const raw={};bag.split('&').forEach(p=>{const i=p.indexOf('=');if(i<1)return;raw[decodeURIComponent(p.slice(0,i))]=decodeURIComponent(p.slice(i+1).replace(/\+/g,'%2B'))});/* מקבלים טוקן רק אם הוא חזר מהבקשה שהמכשיר הזה שלח (state), כדי שקישור זדוני לא יחבר את המכשיר לחשבון גוגל של מישהו אחר */let st0=null;try{st0=sessionStorage.getItem('kesef-gstate');sessionStorage.removeItem('kesef-gstate')}catch{}const stOk=!!st0&&raw.state===st0;if(raw.access_token&&stOk){const t=String(raw.access_token).trim();if(t.length>20)sessionStorage.setItem('kesef-gtok',t)};if(raw.access_token&&!stOk)sessionStorage.setItem('kesef-gerr','state');if(raw.error)sessionStorage.setItem('kesef-gerr',raw.error);history.replaceState(null,'',location.pathname+'#sync')}}catch{}
load();
function bootApp(){try{initTheme()}catch{}if(bootApp.ran)return;bootApp.ran=true;document.body.classList.toggle('ro',!!(SY.on&&SY.ro));runRec(true);route();loadAvatar();resetIdle();if(SY.on){saveSyncInfo();setTimeout(()=>PUSH.refresh(),4000);setSync('ok');Sync.run(true)}}
takeJoinHash();takeGsHash();if(window.__kesefSealed)LOCK.show();else{if(LOCK.on())LOCK.show();bootApp()}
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
window.addEventListener('pageshow',e=>{if(e.persisted){backToNow();render();try{const u=sessionStorage.getItem('kesef-gexec');if(u&&!SY.on)GCONNECT.finish(u).then(()=>{toast('הגיליון מחובר');location.hash='#sync';renderSync()}).catch(()=>{})}catch{}}});
window.addEventListener('online',()=>{if(SY.on)Sync.run()});
window.addEventListener('offline',()=>{if(SY.on)setSync('offline')});
try{navigator.storage?.persist?.()}catch{}
if('serviceWorker' in navigator&&location.protocol==='https:'){const hadSW=!!navigator.serviceWorker.controller;let swReload=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(hadSW&&!swReload){swReload=true;location.reload()}});navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{r.update().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')r.update().catch(()=>{})})}).catch(()=>{})}
const verEl=document.querySelector('.appver[data-build]');if(verEl)verEl.textContent='גרסה '+verEl.dataset.build;
try{const ge=sessionStorage.getItem('kesef-gerr');if(ge){sessionStorage.removeItem('kesef-gerr');const er=$('#gErr');if(er)er.textContent=ge==='redirect_uri_mismatch'?'הכתובת עדיין לא שמורה אצל גוגל. מוסיפים '+APP_URL+' ושומרים.':ge==='access_denied'?'האישור בוטל.':ge==='state'?'החיבור לגוגל לא הגיע מהמכשיר הזה ולכן נחסם. לוחצים שוב על «אישור גוגל ויצירת הגיליון».':('גוגל סירבה: '+ge)}const gt=sessionStorage.getItem('kesef-gtok');if(gt&&!SY.on)GCONNECT.continueWith(gt,$('#gConnect'))}catch{}
