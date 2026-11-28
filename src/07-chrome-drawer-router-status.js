/* ---------- chrome: drawer, router, status ---------- */
const TITLES={home:'סקירה',tx:'תנועות',budget:'תקציב',reports:'דוחות',bank:'בנק וכרטיס',docs:'קבלות ללקוחות',settings:'הגדרות',msgs:'הודעות',album:'תמונות ורקע',import:'ייבוא מאקסל ושיטס',sync:'סנכרון משותף',backup:'גיבוי וייצוא',profile:'פרופיל והתקנה'};
function openDrawer(){$('#drawer').classList.add('open');$('#scrim').hidden=false;$('#menuBtn').setAttribute('aria-expanded','true');$('#moreBtn')?.setAttribute('aria-expanded','true');setTimeout(()=>$('#drawer .menu a.on, #drawer .menu a')?.focus(),50)}
function closeDrawer(){$('#drawer').classList.remove('open');$('#scrim').hidden=true;$('#menuBtn').setAttribute('aria-expanded','false');$('#moreBtn')?.setAttribute('aria-expanded','false')}
function openSpeed(){$('#speed').hidden=false;$('#scrim2').hidden=false;$('#fab').setAttribute('aria-expanded','true')}
function closeSpeed(){$('#speed').hidden=true;$('#scrim2').hidden=true;$('#fab').setAttribute('aria-expanded','false')}
function route(){
  let v=(location.hash||'#home').slice(1);if(v==='profile')v='settings';ui.view=TITLES[v]?v:'home';
  $$('.view').forEach(s=>s.hidden=s.dataset.view!==ui.view);document.body.dataset.view=ui.view;$('#msgF').hidden=ui.view!=='msgs';
  $$('[data-nav]').forEach(a=>{const on=a.dataset.nav===ui.view;a.classList.toggle('on',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  $('#vTitle').textContent=TITLES[ui.view];
  $('#mnav').hidden=!['home','tx','budget','reports'].includes(ui.view);
  closeDrawer();closeSpeed();render();if(ui.view==='msgs')scrollChat();else window.scrollTo(0,0);
}
let avatarURL=null;
async function loadAvatar(){let v=null;try{v=await IDB.get('profile')}catch{}if(avatarURL){URL.revokeObjectURL(avatarURL);avatarURL=null}if(v)avatarURL=URL.createObjectURL(new Blob([v.buf],{type:v.type}));
  $$('.avatar').forEach(a=>{const im=$('img',a),sp=$('span',a);if(avatarURL){im.src=avatarURL;im.hidden=false;sp.hidden=true}else{im.hidden=true;im.removeAttribute('src');sp.hidden=false}});$('#pPhotoDel').hidden=!avatarURL}
function chrome(){
  const nm=S.profile.name||'הכסף שלי';$('#hhName').textContent=nm;document.title=nm;$('meta[name=apple-mobile-web-app-title]')?.setAttribute('content',nm);
  const un=unread();$$('[data-unread]').forEach(b=>{b.hidden=!un;b.textContent=un>9?'9+':String(un)});
  $('#mlabel').textContent=MN[mIdx(ui.cur)]+' '+ui.cur.slice(0,4);
  const sd=$('#sdot');sd.className='sdot '+(SY.on?syncState:'');
  const txt=!SY.on?(storageOk?'שמור במכשיר הזה':'הדפדפן חוסם שמירה, הורד גיבוי'):syncState==='busy'?'מסנכרן…':syncState==='err'?'הסנכרון נכשל, יש שינויים שמחכים':syncState==='offline'?'אין אינטרנט, השינויים מחכים':`מסונכרן עם הגיליון, ${agoText(SY.last)}`;
  $('#dSync').textContent=txt;sd.setAttribute('aria-label','מצב סנכרון: '+txt);sd.title=txt;
  $('#mSync').className='mbadge'+(SY.on?(syncState==='err'?' err':' ok'):'');
}

