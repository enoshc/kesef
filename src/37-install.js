/* ---------- install: one button where the browser allows it ---------- */
const INST={ev:window.__kesefInstall||null,
  ua(){return navigator.userAgent||''},
  ipad(){const ua=this.ua();return /iPad/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)},
  ios(){return /iPhone|iPod/.test(this.ua())||this.ipad()},
  android(){return /Android/i.test(this.ua())},
  samsung(){return /SamsungBrowser/i.test(this.ua())},
  inApp(){return /WhatsApp|FBAN|FBAV|Instagram|Line\/|Telegram|; wv\)/i.test(this.ua())},
  chrome(){return /Chrome\/|CriOS/.test(this.ua())&&!/EdgA\/|OPR\/|SamsungBrowser|; wv\)/.test(this.ua())},
  dismissed(){try{return +localStorage.getItem('kesef-inst-x')>Date.now()}catch{return false}},
  chromeHref(){const back=encodeURIComponent(location.href);return `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${back};end`},
  bar(html){let b=$('#instBar');if(!b){b=document.createElement('div');b.id='instBar';b.className='instbar';b.setAttribute('role','region');b.setAttribute('aria-label','התקנת האפליקציה');document.body.appendChild(b)}b.innerHTML=html+'<button class="instx" type="button" data-inst="x" aria-label="סגור">✕</button>';b.hidden=false},
  render(){if(PUSH.standalone()||this.dismissed())return this.hide();
    if(this.ev)return this.bar('<span><b>להתקין את הכסף שלי</b><small>אחר כך נפתחת מהאייקון, בלי שורת כתובת</small></span><button class="btn solid sm" type="button" data-inst="go">התקן</button>');
    if(this.ios())return this.bar(`<span><b>להוסיף למסך הבית</b><small>לוחצים על השיתוף${this.ipad()?'':' למטה'}, ואז «הוסף למסך הבית»</small></span>`);
    if(this.android()&&(this.inApp()||this.samsung()||!this.chrome()))return this.bar(`<span><b>התקנה בלחיצה</b><small>נפתח בכרום, ושם הכפתור מתקין לבד</small></span><a class="btn solid sm" href="${this.chromeHref()}">המשך</a>`);
    if(this.android())return this.bar('<span><b>להתקין את הכסף שלי</b><small>בתפריט ⋮ למעלה: התקנת אפליקציה</small></span>');
    this.hide()},
  hide(){const b=$('#instBar');if(b)b.hidden=true}
};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();INST.ev=e;window.__kesefInstall=e;INST.render()});
window.addEventListener('appinstalled',()=>{INST.ev=null;INST.hide();toast('האפליקציה הותקנה. מעכשיו פותחים אותה מהאייקון')});
document.addEventListener('click',async e=>{const a=e.target.closest('[data-inst]');if(!a)return;
  if(a.dataset.inst==='x'){try{localStorage.setItem('kesef-inst-x',String(Date.now()+14*864e5))}catch{}INST.hide();return}
  if(a.dataset.inst==='go'&&INST.ev){const ev=INST.ev;INST.ev=null;try{await ev.prompt();const r=await ev.userChoice;if(r?.outcome!=='accepted')INST.render()}catch{}INST.render()}});
if(window.__kesefInstall)INST.ev=window.__kesefInstall;
setTimeout(()=>INST.render(),400);
window.__kesef={get S(){return S},get SY(){return SY},Sync};
