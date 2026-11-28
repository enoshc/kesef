/* ---------- sync screen: script updates, Siri, widget, partner ---------- */
const GSV=14;let LD='';
async function loadLD(){for(const u of ['https://raw.githubusercontent.com/enoshc/kesef/main/loader.gs?t=','loader.gs?t=']){try{const r=await fetch(u+Date.now(),{cache:'no-store'});if(r.ok){const t=await r.text();if(/KESEF_AUTO/.test(t)){LD=t;return t}}}catch{}}return LD}
const STEPS=(btn)=>`<ol class="steps"><li><div><b>פותחים את עורך הסקריפטים</b><p>בגיליון: <kbd>Extensions</kbd> ← <kbd>Apps Script</kbd>.</p></div></li>
<li><div><b>מחליפים את הקוד</b><p>מוחקים את כל הקוד הישן, מדביקים את החדש ושומרים.</p>${btn}</div></li>
<li><div><b>מאשרים הרשאות</b><p>למעלה בעורך, בתפריט שליד <kbd>Debug</kbd> בוחרים את הפונקציה <kbd>authorize</kbd> ולוחצים <kbd>Run</kbd>. מאשרים כמו בפעם הראשונה.</p></div></li>
<li><div><b>מפרסמים גרסה חדשה</b><p><kbd>Deploy</kbd> ← <kbd>Manage deployments</kbd> ← סמל העיפרון ← ב־<kbd>Version</kbd> בוחרים <kbd>New version</kbd> ← <kbd>Deploy</kbd>. הכתובת לא משתנה ואין צורך לחבר מחדש.</p></div></li></ol>`;
function updCard(){
  if(SY.ro)return '';
  if(SY.auto)return `<div class="card"><h2>עדכונים אוטומטיים לסקריפט</h2><p class="hint">הסקריפט בגיליון מושך לבד את הגרסה העדכנית מ־GitHub, פעם בשעה (עכשיו גרסה ${SY.sv||''}). אין צורך להעתיק קוד בכל עדכון.</p><div class="btnrow"><button class="btn sm" data-act="gs-reload">משוך עכשיו את הגרסה האחרונה</button></div></div>`;
  if(!(SY.sv&&SY.sv<GSV))return '';
  const what=[SY.sv<3?'תמונות והודעות':'',SY.sv<5?'הערות ותגיות':'',SY.sv<18?'סיכום שבועי וחודשי בהתראות':'',SY.sv<8?'התראות בטלפון':'',SY.sv<9?'קליטה אוטומטית של חיובים מההודעות':'',SY.sv<13?'זיכויים שמקטינים את ההוצאה, העברות בין החשבונות שלך, תיבת "לבדיקה", הוספה בקול עם סירי, וידג׳ט למסך הבית, שותף לצפייה בלבד ועדכונים אוטומטיים':'',SY.sv<14?'תקציב בסכום קבוע, כמה מקדישים לכל קטגוריה':''].filter(Boolean).join(', ');
  const auto=ui.gsMode==='auto';
  return `<div class="card"><h2>עדכון הסקריפט בגיליון</h2><p class="hint">יש גרסה חדשה, עם ${what}. עד שתעדכן, חלק מהדברים נשמרים רק במכשיר. מעדכנים פעם אחת, ממכשיר אחד.</p>
<div class="seg full" id="gsMode" style="margin-bottom:10px"><button type="button" data-v="auto" aria-pressed="${auto}">עדכונים אוטומטיים מעכשיו</button><button type="button" data-v="full" aria-pressed="${!auto}">רק הפעם</button></div>
${auto?`<p class="hint">מדביקים קוד קצר אחד, והסקריפט ירוץ רק אם הוא תואם בדיוק לגרסה החתומה בקוד הזה. עדכון אחר כך דורש להדביק שוב. מי שיכול לשנות את המאגר לא יכול להריץ קוד אחר בחשבון הגוגל שלך בלי שתדביק loader חדש.</p>${STEPS('<button class="btn solid sm" data-act="copy-loader">העתק את קוד הטעינה</button>')}`
:`<p class="hint">הקוד המלא, כמו עד היום. בעדכון הבא תצטרך להעתיק שוב.</p>${STEPS('<button class="btn solid sm" data-act="copy-gs">העתק את הקוד החדש</button>')}`}
<button class="btn sm" data-act="sync-now">בדוק שוב</button></div>`}
function siriCard(){
  const old=SY.sv&&SY.sv<GSV;
  return `<div class="card"><h2><svg class="ic" style="vertical-align:-4px"><use href="#i-mic"/></svg> הוספה בקול עם סירי</h2>
<p class="hint">אומרים "היי סירי, הוסף הוצאה", ואז למשל "50 שקל קפה" או "הכנסה 3000 צילום חתונה". התנועה נכנסת לגיליון עם קטגוריה לפי מה שהאפליקציה למדה, ומופיעה ב"לבדיקה". "זיכוי 80 זארה" נרשם כזיכוי.</p>
${old?'<p class="hint bad">צריך קודם לעדכן את הסקריפט בגיליון (למעלה).</p>':!ING.tok?'<div class="btnrow"><button class="btn solid sm" data-act="ing-get">הפעל וקבל מפתח</button></div>':`<ol class="steps">
<li><div><b>קיצור חדש</b><p>אפליקציית Shortcuts ‏(קיצורים) ← <kbd>+</kbd>. שם הקיצור הוא מה שאומרים לסירי, למשל <kbd>הוסף הוצאה</kbd>.</p></div></li>
<li><div><b>הכתבה</b><p>מוסיפים <kbd>Dictate Text</kbd> ‏(הכתב טקסט), שפה עברית.</p></div></li>
<li><div><b>שליחה</b><p>מוסיפים <kbd>Get Contents of URL</kbd>, מדביקים את הכתובת, <kbd>Method</kbd> = POST, <kbd>Request Body</kbd> = JSON, ו־3 שדות Text:<br><kbd>action</kbd> = quick<br><kbd>tok</kbd> = המפתח<br><kbd>text</kbd> = <kbd>Dictated Text</kbd></p><div class="btnrow"><button class="btn sm" data-act="ing-copy-url">העתק כתובת</button><button class="btn sm" data-act="ing-copy-tok">העתק מפתח</button></div></div></li>
<li><div><b>תשובה בקול</b><p>מוסיפים <kbd>Get Dictionary Value</kbd> עם המפתח <kbd>say</kbd>, ואחריו <kbd>Speak Text</kbd> ‏(הקרא טקסט). סירי תגיד מה נרשם.</p></div></li></ol>`}</div>`}
let WT={tok:''};
function widgetCode(){return `// הכסף שלי: וידג'ט למסך הבית (Scriptable)
const URL_ = ${JSON.stringify(SY.url)};
const TOK = ${JSON.stringify(WT.tok)};
const APP = ${JSON.stringify(APP_URL)};
const fmt = n => (n < 0 ? "−" : "") + "₪" + Math.round(Math.abs(n)).toLocaleString("he-IL");
let d = null;
// המפתח נשלח בגוף הבקשה ולא בכתובת, כדי שלא יישמר ביומנים
try { const r = new Request(URL_); r.method = "POST"; r.headers = {"Content-Type": "text/plain;charset=utf-8"}; r.body = JSON.stringify({action: "summary", w: TOK}); d = await r.loadJSON(); } catch (e) {}
const w = new ListWidget();
w.backgroundColor = new Color("#00a862");
w.url = APP;
w.setPadding(14, 14, 14, 14);
const ink = new Color("#0b0b10");
const line = (t, f) => { const x = w.addText(t); x.font = f; x.textColor = ink; x.rightAlignText(); x.minimumScaleFactor = 0.6; return x; };
if (!d || !d.ok) {
  line("הכסף שלי", Font.boldSystemFont(15));
  line("אין חיבור לגיליון", Font.systemFont(12));
} else {
  line(d.name + " · " + d.month, Font.mediumSystemFont(12));
  w.addSpacer(6);
  line(d.left >= 0 ? "נשארו " + fmt(d.left) : "חריגה של " + fmt(-d.left), Font.boldSystemFont(24));
  w.addSpacer(4);
  line("הוצאות " + fmt(d.spend) + " · הכנסות " + fmt(d.inc), Font.systemFont(11));
  if (config.widgetFamily !== "small") {
    w.addSpacer(6);
    for (const c of (d.cats || []).slice(0, 3)) line(c.name + ": " + fmt(c.s) + (c.b ? " מתוך " + fmt(c.b) : ""), Font.systemFont(11));
  }
  if (d.review) { w.addSpacer(4); line(d.review + " לבדיקה", Font.mediumSystemFont(11)); }
  w.addSpacer();
  line("עודכן " + new Date(d.ts).toLocaleTimeString("he-IL", {hour: "2-digit", minute: "2-digit"}), Font.systemFont(9));
}
w.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
if (config.runsInWidget) Script.setWidget(w); else await w.presentMedium();
Script.complete();`}
function widgetCard(){
  const old=SY.sv&&SY.sv<GSV;
  return `<div class="card"><h2>וידג׳ט למסך הבית</h2><p class="hint">"נשארו לך X" על מסך הבית, מתעדכן לבד כל חצי שעה. באייפון זה עובד עם האפליקציה החינמית Scriptable, כי אפליקציית ווב לא יכולה להוסיף וידג׳ט בעצמה.</p>
${old?'<p class="hint bad">צריך קודם לעדכן את הסקריפט בגיליון (למעלה).</p>':!WT.tok?'<div class="btnrow"><button class="btn solid sm" data-act="wt-get">צור קוד לוידג׳ט</button></div>':`<ol class="steps">
<li><div><b>מתקינים Scriptable</b><p>מה־App Store, חינם.</p></div></li>
<li><div><b>סקריפט חדש</b><p>ב־Scriptable לוחצים <kbd>+</kbd>, מדביקים את הקוד ומשנים את השם ל"הכסף שלי".</p><div class="btnrow"><button class="btn solid sm" data-act="wt-copy">העתק את הקוד</button></div></div></li>
<li><div><b>מוסיפים למסך הבית</b><p>לחיצה ארוכה על מסך הבית ← <kbd>+</kbd> ← Scriptable ← בוחרים גודל ← לחיצה על הוידג׳ט ← <kbd>Script</kbd>: הכסף שלי.</p></div></li></ol>
<p class="hint">הקוד כולל מפתח שמאפשר רק לקרוא את סיכום החודש, בלי פרטי תנועות. אם הוא הגיע למישהו אחר, החלף אותו.</p><div class="btnrow"><button class="btn danger sm" data-act="wt-rotate">החלף מפתח</button></div>`}</div>`}
const joinUrl=ro=>APP_URL+'#join='+(INV.live&&INV.liveRo===!!ro&&INV.liveExp>Date.now()?INV.live:'');
async function currentInvite(ro){
  if(INV.live&&INV.liveRo===!!ro&&INV.liveExp>Date.now())return INV.live;
  let r=null, failed=false;
  try{r=await Sync.call({action:'invite',ro:!!ro})}catch(e){failed=true;r={err:String(e&&e.message||e)}}
  if(r&&r.ok&&r.code){INV.live=encInvite(SY.url,r.code);INV.liveRo=!!ro;INV.liveExp=+r.exp||Date.now()+48*3600*1000;return INV.live}
  const soft=failed||!r||r.err==='action'||r.err==='notjson'||r.err==='server'||r.err==='pin'||r.err==='busy'||/abort/i.test(r.err||'');
  if(!soft)throw new Error(r&&r.err||'server');
  if(ro&&!INV.vkey)throw new Error('action');
  if(!ro&&!(SY.url&&SY.key))throw new Error(r&&r.err||'server');
  const c=inviteCode(!!ro);
  if(!dec(c))throw new Error(r&&r.err||'server');
  INV.live=c;INV.liveRo=!!ro;INV.liveExp=Date.now()+48*3600*1000;
  return c;
}
function partnerCard(){
  const ro=INV.mode==='ro',old=SY.sv&&SY.sv<GSV,code=(INV.live&&INV.liveRo===ro&&INV.liveExp>Date.now())?INV.live:'';
  return `<div class="card"><h2>הוספת שותף</h2><p class="hint">שולחים קוד או קישור למי שמנהל איתך את החשבון. הקוד חד־פעמי ותקף 48 שעות, ואז צריך ליצור חדש. ${ro?'עם קוד לצפייה בלבד רואים את התנועות, אבל לא מוסיפים, לא משנים ולא מקבלים התראות חיות.':'מי שמממש את הקוד יכול לראות ולשנות, אז שלח אותו רק למי שאתה סומך עליו.'}</p>
<div class="seg full" id="invMode" style="margin-bottom:10px"><button type="button" data-v="full" aria-pressed="${!ro}">יכול לערוך</button><button type="button" data-v="ro" aria-pressed="${ro}">צפייה בלבד</button></div>
${ro&&old?'<p class="hint bad">צפייה בלבד דורשת לעדכן קודם את הסקריפט בגיליון (למעלה).</p>':`<textarea class="field code" readonly rows="3" id="invTxt" placeholder="לוחצים על «צור קוד»">${esc(code)}</textarea>
<div class="btnrow"><button class="btn solid" data-act="inv-mint">צור קוד</button><button class="btn" data-act="share-code"${code?'':' disabled'}>שלח</button><button class="btn" data-act="copy-code"${code?'':' disabled'}>העתק קוד</button><button class="btn" data-act="inv-qr"${code?'':' disabled'}>${INV.qr?'הסתר':'הצג'} קוד QR</button><button class="btn danger sm" data-act="rotate-key">החלף מפתח חיבור</button></div>
${INV.qr&&code?`<div class="qrbox" id="qrBox" aria-label="קוד QR להצטרפות"></div><p class="hint" style="text-align:center">סורקים במצלמה של הטלפון השני. באייפון: אם האפליקציה כבר במסך הבית, הקוד יועתק ומדביקים אותו בה.</p>`:''}`}</div>`}
async function drawQR(){const box=$('#qrBox');if(!box)return;try{if(!window.qrcode)await new Promise((res,rej)=>{const s=document.createElement('script');s.src='qrcode.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)});
  const q=qrcode(0,'L');q.addData(joinUrl(INV.mode==='ro'));q.make();box.innerHTML=q.createSvgTag({cellSize:6,margin:3,scalable:true})}catch{box.textContent='לא הצלחתי ליצור קוד QR. שלח את הקוד בהודעה.'}}
Object.assign(ACT,{
  'copy-loader':async()=>{await loadLD();if(!LD){toast('הקוד עוד לא נטען, בדוק חיבור לאינטרנט ונסה שוב');return}copyText(LD,'קוד הטעינה הועתק. הדבק אותו בעורך של Apps Script במקום כל הקוד','קוד הטעינה')},
  'gs-reload':async b=>{b.disabled=true;try{const r=await Sync.call({action:'reload'});toast(r.ok?'הסקריפט ימשוך את הגרסה האחרונה בבקשה הבאה':errText(new Error(r.err)));Sync.run()}catch(e){toast(errText(e))}b.disabled=false},
  'wt-get':async b=>{b.disabled=true;try{const r=await Sync.call({action:'widget-token'});if(!r.ok)throw new Error(r.err||'err');WT.tok=r.tok;renderSync()}catch(e){toast(errText(e));b.disabled=false}},
  'wt-rotate':async()=>{if(!(await ask('להחליף את מפתח הוידג׳ט?','הוידג׳ט הנוכחי יפסיק להתעדכן עד שתדביק את הקוד החדש ב־Scriptable.','החלף')))return;try{const r=await Sync.call({action:'widget-token',rotate:1});if(!r.ok)throw new Error(r.err||'err');WT.tok=r.tok;renderSync();toast('נוצר מפתח חדש. העתק שוב את הקוד')}catch(e){toast(errText(e))}},
  'wt-copy':()=>copyText(widgetCode(),'הקוד הועתק. הדבק אותו ב־Scriptable','קוד לוידג׳ט'),
  'vk-get':async b=>{b.disabled=true;try{const r=await Sync.call({action:'view-key'});if(!r.ok)throw new Error(r.err||'err');INV.vkey=r.tok;renderSync()}catch(e){toast(errText(e));b.disabled=false}},
  'vk-rotate':async()=>{if(!(await ask('לבטל את הקודים לצפייה?','כל מי שהצטרף עם קוד לצפייה יתנתק, ויהיה צריך לשלוח לו קוד חדש.','בטל קודים',true)))return;try{const r=await Sync.call({action:'view-key',rotate:1});if(!r.ok)throw new Error(r.err||'err');INV.vkey=r.tok;renderSync();toast('נוצר קוד חדש לצפייה. הקודמים לא עובדים יותר')}catch(e){toast(errText(e))}},
  'inv-qr':()=>{INV.qr=!INV.qr;renderSync();if(INV.qr)drawQR()}
});
$('#syncBody').addEventListener('click',e=>{const g=e.target.closest('#gsMode button');if(g){ui.gsMode=g.dataset.v;renderSync();return}
  const m=e.target.closest('#invMode button');if(m){INV.mode=m.dataset.v;renderSync();if(INV.qr)drawQR()}});
function takeGsHash(){const raw=location.hash.length>1?location.hash.slice(1):'';const q=new URLSearchParams(raw);const gs=q.get('gs')||'';if(!gs&&!/^gs=/.test(raw))return false;let u=gs;try{if(!u){const m=raw.match(/^gs=([^&]+)/);u=m?decodeURIComponent(m[1]):''}}catch{}const p=q.get('p')||'';history.replaceState(null,'',location.pathname+'#sync');
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(u))return false;
  if(SY.on){toast('המכשיר כבר מחובר לגיליון. כדי להחליף, קודם מנתקים בהגדרות הסנכרון');return true}
  try{sessionStorage.setItem('kesef-url',u);if(p)sessionStorage.setItem('kesef-proof',p)}catch{}
  setTimeout(async()=>{route();if(!(await ask('לחבר את הגיליון שיצרת?','האפליקציה תשמור את הנתונים בגיליון שממנו לחצת על הקישור. אשר רק אם יצרת את הגיליון הזה בעצמך עכשיו.','חבר')))return;const b=document.querySelector('[data-act="connect"]');if(b)ACT.connect(b)},350);return true}
function takeJoinHash(){const m=location.hash.match(/^#join=(KSF[12]\.[A-Za-z0-9_-]+)/);if(!m)return false;try{sessionStorage.setItem('kesef-join',m[1])}catch{}history.replaceState(null,'',location.pathname+'#sync');return true}

