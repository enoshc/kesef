/* ---------- render: sync ---------- */
let GS='';
const GS_SRC=['https://raw.githubusercontent.com/enoshc/kesef/main/apps-script.gs?t=','apps-script.gs?t='];
async function loadGS(){for(const u of GS_SRC){try{const r=await fetch(u+Date.now(),{cache:'no-store'});if(r.ok){const t=await r.text();if(/var VERSION = \d+/.test(t)){GS=t;return t}}}catch{}}return GS}
loadGS();
function syncStatusHtml(){const pend=SY.dirty.length+SY.idirty.length+(SY.cfgDirty?1:0),bad=syncState==='err';
  return `<div class="status${bad?' err':''}" id="syncStat"><svg class="ic"><use href="#i-${bad?'alert':'check'}"/></svg><div><b>${bad?'הסנכרון נכשל':syncState==='busy'?'מסנכרן…':'מחובר לגיליון משותף'}</b><small>${esc(bad?SY.err:`עודכן ${agoText(SY.last)}${pend?`, ${pend} שינויים מחכים`:''}`)}</small></div></div>`}
function renderSync(){
  const b=$('#syncBody'),keep={},ae=document.activeElement,aid=ae&&b.contains(ae)?ae.id:'',selS=aid&&ae.selectionStart!=null?ae.selectionStart:null,selE=aid&&ae.selectionEnd!=null?ae.selectionEnd:null;
  ['wEm','wOn','wFreq','wDay','joinCode','joinMerge','gsUrl','ingTest'].forEach(id=>{const el=$('#'+id);if(el)keep[id]=el.type==='checkbox'?el.checked:el.value});
  renderSyncInner(b);renderedSv=SY.sv;if(ui.view==='settings')renderSetDyn();
  Object.keys(keep).forEach(id=>{const el=$('#'+id);if(!el)return;if(el.type==='checkbox'){if(!el.disabled)el.checked=keep[id]}else el.value=keep[id]});
  if(aid){const el=$('#'+aid);if(el){el.focus({preventScroll:true});try{if(selS!=null)el.setSelectionRange(selS,selE)}catch{}}}
}
function renderSyncInner(b){
  if(SY.on){
    b.innerHTML=`<div class="card">
${syncStatusHtml()}
<p class="hint">כל שינוי שאתה עושה נשלח לגיליון, והאפליקציה בודקת עדכונים מהמכשירים האחרים כל 20 שניות. אפשר גם לערוך ישירות בגיליון, והשינויים יגיעו לאפליקציה.</p>
<div class="btnrow"><button class="btn solid" data-act="sync-now">סנכרן עכשיו</button>${SY.sheet&&/^https:\/\//.test(SY.sheet)?`<a class="btn" href="${esc(SY.sheet)}" target="_blank" rel="noopener"><svg class="ic"><use href="#i-sheet"/></svg>פתח את הגיליון</a>`:''}</div></div>
${updCard()}
${SY.ro?`<div class="card"><h2>צפייה בלבד</h2><p class="hint" style="margin:0">המכשיר הזה מחובר עם קוד לצפייה. רואים את כל התנועות, הדוחות והתקציב, אבל אי אפשר להוסיף או לשנות. כדי לערוך, בקש מבעל החשבון קוד הצטרפות מלא.</p></div>`:`<div class="card"><p class="hint" style="margin:0">התראות וסיכומים, חיובים שנכנסים לבד, סירי והוידג׳ט נמצאים ב<a href="#settings">הגדרות</a>.</p></div>
${partnerCard()}`}
<div class="card"><h2>ניתוק</h2><p class="hint">המכשיר יפסיק לסנכרן. הגיליון והמכשירים האחרים ממשיכים כרגיל. אם חיברת את החשבון בשביל מישהו אחר, בחר "נתק ומחק", ולא יישאר אצלך כלום מהנתונים שלהם.</p><div class="btnrow"><button class="btn sm" data-act="disconnect">נתק והשאר את הנתונים</button><button class="btn danger sm" data-act="disconnect-wipe">נתק ומחק מהמכשיר</button></div></div>`;
    return;
  }
  const last=sessionStorage.getItem('kesef-url')||'';
  b.innerHTML=`<div class="card"><h2>ניהול משותף דרך גוגל שיטס</h2>
<p class="hint" style="margin:0">מחברים את האפליקציה לגיליון גוגל שלכם. כל מה שמישהו מוסיף מופיע אצל כולם ובגיליון עצמו, ואפשר לערוך גם בגיליון. הנתונים נשארים בחשבון הגוגל שלכם.${location.hostname==='enoshc.github.io'?' האתר הזה עדיין יושב עם אתרים אחרים של אותו חשבון. הכתובת הנפרדת היא kesef-app.github.io, ועוברים אליה עם קוד הצטרפות.':''}</p></div>
<div class="card"><h2>יש לך קוד הצטרפות?</h2><p class="hint">אם השותף שלך כבר חיבר גיליון, הדבק כאן את הקוד שהוא שלח.</p>
<textarea class="field code" id="joinCode" rows="3" placeholder="KSF2.…" aria-label="קוד הצטרפות">${esc((()=>{try{return sessionStorage.getItem('kesef-join')||''}catch{return ''}})())}</textarea>
<label class="chk"><input type="checkbox" id="joinMerge"${!sample&&TX().length?'':' disabled'}>הוסף לגיליון גם את התנועות שכבר יש לי במכשיר</label>
<p class="err" id="joinErr"></p>
<button class="btn solid" data-act="join">הצטרף</button></div>
<div class="card"><h2>חיבור גיליון חדש</h2>
<p class="hint">לוחצים פעם אחת. אם גוגל כותבת שהאפליקציה לא אומתה, לוחצים מתקדם ואז אישור. הגיליון נוצר לבד, ובשימוש היומי אין עוד אישורי גוגל.</p>
<button class="btn solid" data-act="g-connect" id="gConnect">אישור גוגל ויצירת הגיליון</button>
<p class="err" id="gErr"></p>
<details class="fold"><summary>הגדרות מתקדמות</summary>
<p class="hint">פעם אחת מדביקים כאן מפתח חיבור מגוגל (Web client). Authorized JavaScript origins ו־redirect חייבים להיות רק הדומיין של האפליקציה. על github.io אי אפשר להגביל לנתיב אחד, אז עדיף דומיין נפרד.</p>
<input class="field code" id="gClient" placeholder="xxxx.apps.googleusercontent.com" value="${esc((()=>{try{return localStorage.getItem('kesef-gclient')||''}catch{return ''}})())}" aria-label="מפתח חיבור גוגל">
<div class="btnrow"><button class="btn sm" type="button" data-act="g-save">שמור מפתח</button><a class="btn sm" href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noopener">יצירת מפתח</a><a class="btn sm" href="https://script.google.com/home/usersettings" target="_blank" rel="noopener">הדלקת Apps Script API</a></div>
</details>
<details class="fold"><summary>הדרך הישנה</summary>
<ol class="steps">
<li><div><b>פותחים גיליון חדש</b><p>נכנסים ל־<a href="https://sheets.new" target="_blank" rel="noopener">sheets.new</a> ונותנים לו שם, למשל "הכסף שלי".</p></div></li>
<li><div><b>פותחים את עורך הסקריפטים</b><p>בתפריט של הגיליון: <kbd>Extensions</kbd> ← <kbd>Apps Script</kbd> (בעברית: תוספים ← Apps Script).</p></div></li>
<li><div><b>מדביקים את הקוד</b><p>מוחקים את מה שכתוב בעורך, מדביקים את הקוד ושומרים (סמל הדיסקט).</p><div class="btnrow" style="margin:0"><button class="btn solid sm" data-act="copy-gs">העתק את הקוד</button><button class="btn sm" data-act="show-gs">הצג את הקוד</button></div></div></li>
<li><div><b>פורסים כאפליקציית ווב</b><p><kbd>Deploy</kbd> ← <kbd>New deployment</kbd> ← בגלגל השיניים שליד Select type בוחרים <kbd>Web app</kbd> (לא Library). ב־<kbd>Execute as</kbd> בוחרים <kbd>Me</kbd>, וב־<kbd>Who has access</kbd> בוחרים <kbd>Anyone</kbd>. לוחצים <kbd>Deploy</kbd>.</p></div></li>
<li><div><b>מאשרים הרשאות</b><p><kbd>Authorize access</kbd> ← בוחרים את החשבון ← <kbd>Advanced</kbd> ← <kbd>Go to … (unsafe)</kbd> ← <kbd>Allow</kbd>. גוגל מזהירה כי זה סקריפט שלא עבר אישור שלהם. זה הסקריפט שלך, בגיליון שלך, והוא ניגש רק לגיליון הזה.</p></div></li>
<li><div><b>מחברים</b><p><b>הכי פשוט:</b> חוזרים לגיליון, מרעננים את הדף, ובתפריט החדש <kbd>הכסף שלי</kbd> ← <kbd>חיבור לאפליקציה</kbd> לוחצים על הכפתור, או סורקים את הקוד מהטלפון. האפליקציה תתחבר לבד.</p><p>או ידנית: אחרי Deploy מופיע <kbd>Web app URL</kbd>. מעתיקים אותו, כתובת שמתחילה ב־script.google.com/macros/s/ ומסתיימת ב־<kbd>/exec</kbd>, ומדביקים:</p>
<input class="field code" id="gsUrl" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(last)}" aria-label="כתובת ה־Web app">
<p class="err" id="gsErr"></p><button class="btn solid" data-act="connect">חבר את הגיליון</button></div></li>
</ol>
</details>
<p class="hint">${sample?'נתוני הדוגמה לא יעלו לגיליון.':'התנועות שכבר יש לך במכשיר יעלו לגיליון.'}</p></div>`;
}

