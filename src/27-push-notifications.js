/* ---------- push notifications ---------- */
const b64u=buf=>bufToB64(buf instanceof ArrayBuffer?buf:buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64uStr=s=>b64u(new TextEncoder().encode(s));
const fromB64u=s=>{s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return new Uint8Array(b64ToBuf(s))};
/* ה־service worker מושך תוכן התראה עם nt של המכשיר בלבד. מפתח הסנכרון לא נשמר כאן. */
async function saveSyncInfo(nt){try{if(!SY.on){await IDB.del('sync');return}let o=null;try{o=await IDB.get('sync')}catch{}const keep=o&&o.url===SY.url&&o.dev===ui.dev?o.nt:'';const v=nt||keep||'';await IDB.put('sync',v?{url:SY.url,dev:ui.dev,nt:v}:{url:SY.url,dev:ui.dev})}catch{}}
const PUSH={
  supported(){return 'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window&&!!window.crypto?.subtle},
  ios(){return /iPhone|iPad|iPod/.test(navigator.userAgent)},
  standalone(){return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true},
  async keys(){
    let v=null;try{v=await IDB.get('vapid')}catch{}
    if(v&&v.jwk&&v.pub){try{return {priv:await crypto.subtle.importKey('jwk',v.jwk,{name:'ECDSA',namedCurve:'P-256'},false,['sign']),pub:v.pub}}catch{}}
    const kp=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
    const pub=b64u(await crypto.subtle.exportKey('raw',kp.publicKey)),jwk=await crypto.subtle.exportKey('jwk',kp.privateKey);
    await IDB.put('vapid',{jwk,pub});return {priv:kp.privateKey,pub};
  },
  async tokens(priv,aud,n=90){
    const h=b64uStr(JSON.stringify({typ:'JWT',alg:'ES256'})),base=Math.floor(Date.now()/1000/43200)*43200,sub=/^https:\/\//.test(APP_URL)?APP_URL:'mailto:kesef-app@users.noreply.github.com',out=[];
    for(let j=1;j<=n;j++){const e=base+43200*j,p=b64uStr(JSON.stringify({aud,exp:e,sub}));const sig=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},priv,new TextEncoder().encode(h+'.'+p));out.push({e,t:h+'.'+p+'.'+b64u(sig)})}
    return out;
  },
  async register(){
    const reg=await navigator.serviceWorker.ready,k=await this.keys();
    let sub=await reg.pushManager.getSubscription();
    if(sub){const cur=sub.options&&sub.options.applicationServerKey;if(!cur||b64u(cur)!==k.pub){try{await sub.unsubscribe()}catch{}sub=null}}
    if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:fromB64u(k.pub)});
    if(!sub||!sub.endpoint)throw new Error('nosub');
    const toks=await this.tokens(k.priv,new URL(sub.endpoint).origin);
    const r=await Sync.call({action:'push-reg',dev:ui.dev,name:ui.me,endpoint:sub.endpoint,pub:k.pub,tokens:toks,prefs:ui.push.prefs});
    if(!r||!r.ok)throw new Error(r&&r.err||'server');
    ui.push.on=true;ui.push.cov=toks[toks.length-1].e;persistNow();await saveSyncInfo(typeof r.nt==='string'&&/^[a-z0-9]{24,64}$/.test(r.nt)?r.nt:'');
  },
  async enable(){
    if(this.ios()&&!this.standalone())throw new Error('standalone');
    if(!this.supported())throw new Error('unsupported');
    const perm=await Notification.requestPermission();if(perm!=='granted')throw new Error('denied');
    await this.register();
  },
  async disable(){
    if(!ui.push.on)return;ui.push.on=false;persistNow();
    try{const reg=await navigator.serviceWorker.ready,s=await reg.pushManager.getSubscription();if(s)await s.unsubscribe()}catch{}
    try{if(SY.on)await Sync.call({action:'push-unreg',dev:ui.dev})}catch{}
  },
  async refresh(){if(!ui.push.on||!SY.on||!this.supported()||Notification.permission!=='granted')return;let s=null;try{s=await IDB.get('sync')}catch{}if(s&&s.nt&&ui.push.cov-Date.now()/1000>20*86400)return;try{await this.register()}catch{}}
};
let ING={tok:'',res:null};
function ingResHtml(){const r=ING.res;if(!r)return '';
  if(r.skip)return `<p class="hint bad">ההודעה הזו לא תיקלט: ${esc(r.why||r.skip)}.</p>`;
  const p=r.p;return `<div class="status"><svg class="ic"><use href="#i-check"/></svg><div><b>${p.t==='inc'?'זיכוי':'חיוב'} של ${p.cur==='ILS'?'₪'+esc((+p.a).toLocaleString('he-IL',{maximumFractionDigits:2})):esc(p.a+' '+p.cur)+' (יומר לשקלים לפי שער בנק ישראל)'}</b><small>${esc([p.n||'בלי שם בית עסק',r.cat?'← '+r.cat:'',p.card?'כרטיס/חשבון '+p.card:'',p.d,p.inst].filter(Boolean).join(' · '))}</small></div></div>`}
function autoCard(){
  const old=SY.sv&&SY.sv<9;
  let body;
  if(old)body='<p class="hint bad">צריך קודם לעדכן את הסקריפט בגיליון (ההוראות למעלה).</p>';
  else if(!ING.tok)body='<div class="btnrow"><button class="btn solid sm" data-act="ing-get">הפעל וקבל מפתח לקיצור הדרך</button></div>';
  else body=`<label class="hint" style="display:block;margin:8px 0 4px">כתובת (URL)</label><textarea class="field code" readonly rows="2">${esc(SY.url)}</textarea>
<label class="hint" style="display:block;margin:8px 0 4px">מפתח (tok), מאפשר רק להוסיף תנועות</label><textarea class="field code" readonly rows="1">${esc(ING.tok)}</textarea>
<div class="btnrow"><button class="btn sm" data-act="ing-copy-url">העתק כתובת</button><button class="btn sm" data-act="ing-copy-tok">העתק מפתח</button><button class="btn danger sm" data-act="ing-rotate">החלף מפתח</button></div>
<h3 style="margin:16px 0 6px">אייפון: אוטומציה בקיצורים (פעם אחת, 3 דקות, iOS 17 ומעלה)</h3>
<p class="hint">שמות הכפתורים כתובים באנגלית, בעברית הם מתורגמים באופן דומה.</p>
<ol class="steps">
<li><div><b>אוטומציה חדשה</b><p>אפליקציית Shortcuts ‏(קיצורים) ← <kbd>Automation</kbd> ← <kbd>+</kbd> ← <kbd>Message</kbd> (הודעה).</p></div></li>
<li><div><b>מתי להפעיל</b><p>ב־<kbd>Message Contains</kbd> כותבים את 4 הספרות האחרונות של הכרטיס (למשל 1234), כדי שרק הודעות על הכרטיס שלך יפעילו את זה. בוחרים <kbd>Run Immediately</kbd> ומכבים <kbd>Notify When Run</kbd>. לכל כרטיס ולכל חשבון בנק עושים אוטומציה נפרדת.</p></div></li>
<li><div><b>הפעולה</b><p><kbd>New Blank Automation</kbd> ← מוסיפים <kbd>Get Contents of URL</kbd> ומדביקים בו את הכתובת. פותחים את החץ: <kbd>Method</kbd> = POST, <kbd>Request Body</kbd> = JSON, ומוסיפים 3 שדות מסוג Text:<br><kbd>action</kbd> = ingest<br><kbd>tok</kbd> = המפתח<br><kbd>text</kbd> = המשתנה <kbd>Shortcut Input</kbd>, ולוחצים עליו כדי לבחור <kbd>Content</kbd>.</p></div></li>
<li><div><b>זהו</b><p>בקנייה הבאה תגיע התראה תוך כמה שניות, והתנועה תופיע כאן ובגיליון. כדי לבדוק עכשיו, בקש ממישהו לשלוח לך SMS כמו "עסקה בסך 1 ש&quot;ח ב-בדיקה בכרטיס 1234", ואז מחק את תנועת הבדיקה.</p></div></li>
</ol>
<h3 style="margin:16px 0 6px">אנדרואיד: MacroDroid (חינם)</h3>
<p class="hint">טריגר <kbd>SMS Received</kbd> (תוכן מכיל את 4 הספרות), או <kbd>Notification Received</kbd> מאפליקציית מקס/כאל/ישראכרט. פעולה <kbd>HTTP Request</kbd>: POST לכתובת, Content type ‏application/json, וגוף הבקשה:</p>
<div class="btnrow"><button class="btn sm" data-act="ing-copy-and">העתק גוף בקשה</button></div>
<p class="hint">בטריגר של התראה מחליפים את [sms_message] ב־[notification].</p>
<h3 style="margin:16px 0 6px">בדיקה בלי טלפון</h3>
<p class="hint">הדבק הודעה אמיתית שקיבלת מהבנק או מחברת האשראי, ותראה איך היא תיקלט. שום דבר לא נשמר.</p>
<textarea class="field" id="ingTest" rows="3" placeholder="מקס: בכרטיסך המסתיים ב-1234 אושרה עסקה בסך 45.90 ש&quot;ח בשופרסל"></textarea>
<div class="btnrow"><button class="btn sm" data-act="ing-test">בדוק</button></div>${ingResHtml()}`;
  return `<div class="card" id="autoCard"><h2><svg class="ic" style="vertical-align:-4px"><use href="#i-bell"/></svg> חיובים נכנסים לבד</h2>
<p class="hint">בלי לחבר את החשבון ובלי סיסמאות: כל SMS שמגיע מחברת האשראי או מהבנק נשלח לגיליון שלכם, נקלט עם סכום, בית עסק וקטגוריה, וכולם מקבלים התראה. קודי אימות לא נשמרים. החיוב החודשי של הכרטיס בחשבון הבנק מדולג כדי שלא ייספר פעמיים. כל הודעה נרשמת בלשונית "הודעות בנק" בגיליון, כולל מה שדולג. הקטגוריה נקבעת לפי מה שהאפליקציה למדה מהתיקונים שלך.</p>
<p class="hint">צריך שהשירות יהיה פעיל: בכאל, מקס וישראכרט מפעילים התראות SMS על עסקאות באפליקציה או באתר, ובבנק מפעילים הודעות SMS על פעולות בחשבון (בחלק מהבנקים בתשלום). באייפון חייבים SMS, כי קיצורים לא רואים התראות של אפליקציות אחרות.</p>
${body}</div>`;
}
function pushCard(){
  const old=SY.sv&&SY.sv<8,p=ui.push.prefs,perm=typeof Notification!=='undefined'?Notification.permission:'default',on=ui.push.on&&perm==='granted';
  const iosNo=PUSH.ios()&&!PUSH.standalone();
  const box=(k,l)=>`<label class="chk"><input type="checkbox" data-pp="${k}"${p[k]?' checked':''}>${l}</label>`;
  let action;
  if(old)action='<p class="hint bad">צריך קודם לעדכן את הסקריפט בגיליון (ההוראות למעלה).</p>';
  else if(iosNo)action='<p class="hint">באייפון התראות עובדות רק כשהאפליקציה מותקנת במסך הבית: ב־Safari, כפתור השיתוף ← "הוסף למסך הבית". אחר כך פותחים מהאייקון ומפעילים כאן.</p>';
  else if(!PUSH.supported())action='<p class="hint">הדפדפן הזה לא תומך בהתראות. באייפון צריך iOS 16.4 ומעלה.</p>';
  else if(perm==='denied')action='<p class="hint bad">ההתראות חסומות במכשיר. אפשר לאשר מחדש בהגדרות הטלפון ← התראות ← הכסף שלי.</p>';
  else action=on?'<p class="okt" style="margin:4px 0 0">פעילות במכשיר הזה</p><div class="btnrow"><button class="btn sm" data-act="push-test">שלח התראת בדיקה</button><button class="btn danger sm" data-act="push-off">כבה את כל ההתראות</button></div>':'<div class="btnrow"><button class="btn solid sm" data-act="push-on">הפעל התראות במכשיר הזה</button></div>';
  return `<div class="card" id="pushCard"><h2><svg class="ic" style="vertical-align:-4px"><use href="#i-bell"/></svg> התראות בטלפון</h2>
<p class="hint">התראות גם כשהאפליקציה סגורה. כל אחד בוחר אצלו מה לקבל, ואפשר לשנות או לכבות כאן בכל רגע.</p>
${box('tx','כשהשותף מוסיף הוצאה או הכנסה')}${box('msg','הודעה חדשה')}${box('budget','קטגוריה מתקרבת לתקציב או חורגת ממנו')}${box('rec','הוצאה או הכנסה קבועה נכנסה')}${box('bank','חיוב או זיכוי שנקלט אוטומטית מהבנק או מהאשראי')}${box('month','סיכום חודשי, ב־11 לחודש ב־8:00')}${box('week','סיכום שבועי, כל יום ראשון ב־8:00')}
<p class="err" id="pErr"></p>${action}</div>`;
}
document.addEventListener('change',async e=>{const k=e.target.dataset&&e.target.dataset.pp;if(!k)return;ui.push.prefs[k]=e.target.checked;persistNow();
  if(ui.push.on&&SY.on){try{const r=await Sync.call({action:'push-prefs',dev:ui.dev,prefs:ui.push.prefs});toast(r.ok?'ההעדפות נשמרו':'לא הצלחתי לשמור, נסה שוב')}catch(err){toast(errText(err))}}});

