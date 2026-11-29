/* ---------- events ---------- */
const ACT={
  exp:()=>openTx({type:'exp'}),inc:()=>openTx({type:'inc'}),salary:openSal,
  undo,
  fresh:async()=>{if(!(await ask('להתחיל טבלה ריקה?','נתוני הדוגמה יימחקו והקטגוריות יחזרו לברירת המחדל.','התחל מאפס')))return;pushHist();replaceAll(blank());toast('הטבלה ריקה ומוכנה',true)},
  'set-name':()=>{const n=prompt('איך לקרוא לך? (יופיע בראש האפליקציה)', S.profile.name||''); if(n!==null){S.profile.name=String(n).slice(0,40);persist();render();toast('השם עודכן')}},
  'set-goal':()=>{const g=prompt('יעד חיסכון חודשי (בשקלים)', String(S.goal||2000)); const n=parseFloat(g); if(isFinite(n)&&n>=0){S.goal=n;persist();render();toast('יעד החיסכון עודכן')}},
  'add-salary':()=>openTx({type:'inc',cat:'i1'}),
  'wipe-tx':async()=>{const ids=TX().map(t=>t.id);if(!ids.length){toast('אין תנועות למחוק');return}
    if(!(await ask(`למחוק ${ids.length} תנועות?`,(SY.on?'הן יימחקו מהמכשיר ומהגיליון המשותף, אצל כל המחוברים. ':'')+'הקטגוריות, התקציבים והקבועות נשארים. אפשר לבטל מיד אחרי.','מחק תנועות',true)))return;
    change(()=>ids.forEach(removeTx),{tx:ids});toast(`נמחקו ${ids.length} תנועות. עכשיו אפשר לייבא מחדש`,true)},
  wipe:async()=>{if(!(await ask('למחוק את כל הנתונים?',SY.on?'כל התנועות יימחקו מהמכשיר ומהגיליון המשותף, אצל כל המחוברים. אפשר לבטל מיד אחרי.':'כל התנועות יימחקו מהמכשיר. אפשר לבטל מיד אחרי.','מחק הכול',true)))return;pushHist();replaceAll({...blank(),profile:S.profile});toast('כל הנתונים נמחקו',true)},
  'sync-now':()=>Sync.run(true),
  'copy-code':async()=>{const ro=INV.mode==='ro';if(!(INV.live&&INV.liveRo===ro&&INV.liveExp>Date.now())){toast('קודם לוחצים על «צור קוד»');return}copyText(INV.live,'קוד ההצטרפות הועתק','קוד הצטרפות')},
  'share-code':async()=>{const ro=INV.mode==='ro';if(!(INV.live&&INV.liveRo===ro&&INV.liveExp>Date.now())){toast('קודם לוחצים על «צור קוד»');return}const text=`${ro?'קוד לצפייה בלבד':'קוד הצטרפות'} לחשבון המשותף שלנו ב"הכסף שלי" (חד־פעמי, ל־48 שעות):\n${INV.live}\n\nאו פשוט לפתוח את הקישור: ${joinUrl(ro)}\n\nבאייפון: קודם מוסיפים את האפליקציה למסך הבית, פותחים משם ← תפריט ← סנכרון משותף ← הצטרפות עם קוד.`;if(navigator.share){try{await navigator.share({title:'הכסף שלי, קוד הצטרפות',text});return}catch(e){if(e&&e.name==='AbortError')return}}copyText(text,'ההזמנה הועתקה, הדבק אותה בוואטסאפ','הזמנה')},
  'inv-mint':async b=>{b.disabled=true;try{const c=await currentInvite(INV.mode==='ro');renderSync();if(INV.qr)drawQR();toast(String(c).startsWith('KSF2.')?'נוצר קוד ל־48 שעות. הוא עובד פעם אחת':'נוצר קוד. מדביקים אותו בכתובת החדשה')}catch(e){toast(errText(e))}b.disabled=false},
  'rotate-key':async()=>{if(!(await ask('להחליף את מפתח החיבור?','כל שאר המכשירים יתנתקו עד שתשלח להם קוד חדש. כדאי אם קוד ישן הגיע למי שלא צריך.','החלף מפתח',true)))return;try{const nk=rid(24);const r=await Sync.call({action:'rotate-key',newKey:nk});if(!r||!r.ok)throw new Error(r&&r.err||'server');SY.key=nk;INV.live='';persistNow();saveSyncInfo();renderSync();toast('המפתח הוחלף. צור קוד הצטרפות חדש')}catch(e){toast(e.message==='action'?'צריך קודם לעדכן את הסקריפט בגיליון':errText(e))}},
  disconnect:async()=>{if(!(await ask('לנתק את המכשיר?','המכשיר יפסיק לסנכרן. הנתונים נשארים במכשיר ובגיליון, ואפשר להצטרף שוב עם הקוד.','נתק')))return;PUSH.disable();IDB.del('sync').catch(()=>{});SY={...SY,on:false,dirty:[],idirty:[],cfgDirty:false};S.tx=S.tx.filter(t=>!t.del);S.items=S.items.filter(t=>!t.del);persistNow();setSync('off');render();toast('המכשיר נותק מהגיליון')},
  'disconnect-wipe':async()=>{if(!(await ask('לנתק ולמחוק מהמכשיר?','המכשיר יתנתק, וכל התנועות, ההודעות והתמונות יימחקו ממנו. בגיליון ואצל המחוברים האחרים לא ישתנה כלום.','נתק ומחק',true)))return;
    const imgs=[...new Set(S.tx.map(t=>t.img).concat(S.items.map(i=>i.img)).filter(Boolean))];for(const k of imgs){try{await IDB.del('i:'+k)}catch{}}
    PUSH.disable();IDB.del('sync').catch(()=>{});SY={on:false,url:'',key:'',since:0,dirty:[],idirty:[],cfgDirty:false,last:0,err:'',sheet:'',sv:0};S=blank();sample=false;hist=[];ui.read=0;
    URLS.forEach(u=>URL.revokeObjectURL(u));URLS.clear();persistNow();setSync('off');render();toast('המכשיר נותק והנתונים נמחקו ממנו')},
  'ing-get':async(btn)=>{btn.disabled=true;try{const r=await Sync.call({action:'ing-token'});if(!r.ok)throw new Error(r.err||'err');ING.tok=r.tok;renderSync()}catch(e){toast(errText(e));btn.disabled=false}},
  'ing-rotate':async()=>{if(!(await ask('להחליף את המפתח?','קיצורי הדרך הקיימים יפסיקו לעבוד עד שתדביק בהם את המפתח החדש. שווה לעשות את זה אם המפתח הגיע למישהו אחר.','החלף')))return;try{const r=await Sync.call({action:'ing-token',rotate:1});if(!r.ok)throw new Error(r.err||'err');ING.tok=r.tok;renderSync();toast('נוצר מפתח חדש. עדכן אותו בקיצור הדרך')}catch(e){toast(errText(e))}},
  'ing-copy-url':()=>copyText(SY.url,'הכתובת הועתקה','כתובת'),
  'ing-copy-tok':()=>copyText(ING.tok,'המפתח הועתק','מפתח'),
  'ing-copy-json':()=>copyText(JSON.stringify({action:'ingest',tok:ING.tok,text:'<כאן קלט קיצור הדרך>'},null,1),'התבנית הועתקה','גוף הבקשה'),
  'ing-copy-and':()=>copyText(JSON.stringify({action:'ingest',tok:ING.tok,text:'[sms_message]',src:'SMS'}),'גוף הבקשה למקרודרויד הועתק','גוף הבקשה'),
  'ing-test':async(btn)=>{const text=$('#ingTest').value.trim();if(!text){toast('הדבק קודם הודעה מהבנק או מחברת האשראי');return}btn.disabled=true;
    try{const r=await Sync.call({action:'ing-test',text});if(!r.ok)throw new Error(r.err||'err');ING.res=r;renderSync()}catch(e){toast(errText(e))}finally{btn.disabled=false}},
  'g-save':()=>{const v=($('#gClient')?.value||'').trim();if(!/\.apps\.googleusercontent\.com$/.test(v)){$('#gErr').textContent='המפתח צריך להסתיים ב־apps.googleusercontent.com';return}try{localStorage.setItem('kesef-gclient',v)}catch{}$('#gErr').textContent='';toast('המפתח נשמר. אפשר ללחוץ על אישור גוגל')},
  'g-connect':btn=>GCONNECT.run(btn),
  'copy-gs':async()=>{await loadGS();if(!GS){toast('הקוד עוד לא נטען, בדוק חיבור לאינטרנט ונסה שוב');return}copyText(GS,'הקוד הועתק. הדבק אותו בעורך של Apps Script','קוד הסקריפט')},
  'show-gs':async()=>{await loadGS();if(GS)showText('קוד הסקריפט','מעתיקים את כל הטקסט ומדביקים בעורך של Apps Script.',GS)},
  connect:async(btn)=>{const url=($('#gsUrl')?.value||sessionStorage.getItem('kesef-url')||'').trim(),er=$('#gsErr');if(er)er.textContent='';try{sessionStorage.setItem('kesef-url',url)}catch{}
    const pr=urlProblem(url);if(pr){if(er)er.textContent=pr;return}
    if(btn){btn.disabled=true;btn.textContent='מתחבר…'}try{await connectNew(url,sessionStorage.getItem('kesef-proof')||'');try{sessionStorage.removeItem('kesef-proof')}catch{}toast('הגיליון חובר. עכשיו אפשר לשלוח קוד הצטרפות לשותף');location.hash='#sync';renderSync()}catch(e){const m=String(e&&e.message||'');if(er)er.textContent=(m==='paired'||m==='busy'||m==='server'||m==='proof')?errText(e):CONNECT_HELP;if(btn){btn.disabled=false;btn.textContent='חבר את הגיליון'}}},
  join:async(btn)=>{const er=$('#joinErr');er.textContent='';const fix=document.getElementById('pinFix');if(fix)fix.remove();const code=$('#joinCode').value;if(!dec(code)){er.textContent='הקוד לא נראה תקין. הוא מתחיל ב־KSF1 או ב־KSF2.';return}
    btn.disabled=true;btn.textContent='מצטרף…';try{await connectJoin(code,$('#joinMerge').checked);toast('הצטרפת לחשבון המשותף');renderSync()}catch(e){const m=String(e&&e.message||e);er.textContent=m==='code'?'הקוד לא תקין.':errText(e);if(m==='pin'){const box=document.createElement('div');box.id='pinFix';box.className='btnrow';box.innerHTML='<button type="button" class="btn solid sm" data-act="copy-loader">העתק את קוד הטעינה</button>';er.after(box)}btn.disabled=false;btn.textContent='הצטרף'}},
  ss:()=>SS.start(),
  'push-on':async b=>{const er=$('#pErr');er.textContent='';b.disabled=true;b.textContent='מפעיל…';
    try{await PUSH.enable();renderSync();toast('ההתראות הופעלו במכשיר הזה')}
    catch(e){const m=String(e&&e.message||e);er.textContent=m==='standalone'?'באייפון צריך קודם להוסיף את האפליקציה למסך הבית ולפתוח אותה משם.':m==='denied'?'לא אישרת התראות. אפשר לאשר בהגדרות הטלפון ← התראות ← הכסף שלי.':m==='unsupported'?'הדפדפן הזה לא תומך בהתראות.':m==='push'||m==='action'?'הסקריפט בגיליון ישן. עדכן אותו לפי ההוראות למעלה.':'לא הצלחתי להפעיל התראות. נסה שוב.';b.disabled=false;b.textContent='הפעל התראות במכשיר הזה'}},
  'push-off':async()=>{if(!(await ask('לכבות את ההתראות?','המכשיר הזה יפסיק לקבל התראות. אפשר להפעיל שוב בכל רגע.','כבה')))return;await PUSH.disable();renderSync();toast('ההתראות כבויות במכשיר הזה')},
  'push-test':async b=>{b.disabled=true;try{const r=await Sync.call({action:'push-test',dev:ui.dev});toast(r.ok?'נשלחה התראת בדיקה. היא אמורה להגיע תוך כמה שניות':'לא הצלחתי לשלוח. נסה לכבות ולהפעיל מחדש')}catch(e){toast(errText(e))}b.disabled=false},
  bulktag:()=>openBulkTag(ui.tagF),
  'imp-go':doImport,
  'imp-cancel':()=>{IMP.aoa=[];IMP.parsed=null;IMP.smart=null;$('#impFile').value='';renderImport()}
};
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');if(a){e.preventDefault();closeSpeed();ACT[a.dataset.act]?.(a);return}
  const o=e.target.closest('[data-open]');if(o&&!e.target.closest('input,select')){openTx({id:o.dataset.open});return}
  const cl=e.target.closest('[data-close]');if(cl){hide(cl.closest('dialog'));return}
});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)hide(d)}));
$('#menuBtn').addEventListener('click',openDrawer);$('#moreBtn').addEventListener('click',openDrawer);$('#dClose').addEventListener('click',closeDrawer);$('#scrim').addEventListener('click',closeDrawer);
$('#fab').addEventListener('click',()=>$('#speed').hidden?openSpeed():closeSpeed());$('#scrim2').addEventListener('click',closeSpeed);
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeDrawer();closeSpeed()}if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.target.closest('input,select,textarea')){e.preventDefault();undo()}});
$('#tundo').addEventListener('click',()=>{$('#toast').classList.remove('on');const f=toastAct;toastAct=null;if(f)f();else undo()});
$('#prev').addEventListener('click',()=>{ui.cur=shiftYm(ui.cur,-1);render()});
$('#next').addEventListener('click',()=>{ui.cur=shiftYm(ui.cur,1);render()});
$('#mlabel').addEventListener('click',()=>{ui.cur=nowYm;render()});
svg.addEventListener('click',e=>{const k=e.target.closest('[data-k]')?.dataset.k;if(k){ui.cur=k;render()}});
window.addEventListener('hashchange',()=>{if(takeJoinHash()||takeGsHash())return;route()});

$('#q').addEventListener('input',e=>{ui.q=e.target.value.trim();renderTx()});
function renderFilt(){const ch=[],rvN=TX().filter(t=>t.x?.rv).length;
  if(ui.typeF!=='all')ch.push(['type',TFL[ui.typeF]]);if(ui.catF)ch.push(['cat','קטגוריה: '+(cat(ui.catF)?.name||'')]);if(ui.tagF)ch.push(['tag','#'+ui.tagF]);if(ui.scope==='all')ch.push(['scope','כל התקופה']);
  $('#fchips').innerHTML=ch.map(([k,l])=>`<button class="tg fch" data-fclr="${k}" aria-label="הסר: ${esc(l)}">${esc(l)} <span aria-hidden="true">×</span></button>`).join('')+(rvN&&ui.typeF!=='rv'?`<button class="tg fch rvc" data-fset="rv">${rvN} לבדיקה</button>`:'');
  const n=ch.filter(c=>c[0]!=='scope').length;$('#filtN').hidden=!n;$('#filtN').textContent=n;
  const open=!!ui.filtOpen;$('#filtP').hidden=!open;$('#filtBtn').setAttribute('aria-expanded',String(open))}
$('#filtBtn').addEventListener('click',()=>{ui.filtOpen=!ui.filtOpen;renderFilt()});
$('#filtDone').addEventListener('click',()=>{ui.filtOpen=false;renderFilt()});
$('#filtClear').addEventListener('click',()=>{ui.typeF='all';ui.catF='';ui.tagF='';ui.scope='month';renderTx()});
$('#fchips').addEventListener('click',e=>{const b=e.target.closest('[data-fclr]');if(b){const k=b.dataset.fclr;if(k==='type')ui.typeF='all';else if(k==='cat')ui.catF='';else if(k==='tag')ui.tagF='';else ui.scope='month';renderTx();return}
  const s=e.target.closest('[data-fset]');if(s){ui.typeF=s.dataset.fset;ui.scope='all';renderTx()}});
$('#catF').addEventListener('change',e=>{ui.catF=e.target.value;renderTx()});
$('#typeF').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(v){ui.typeF=v;renderTx()}});
$('#scope').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(v){ui.scope=v;renderTx()}});
$('#modeSeg').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(v){ui.mode=v;persist();renderTx()}});
$('#tbl thead').addEventListener('click',e=>{const th=e.target.closest('th[data-s]');if(!th)return;const k=th.dataset.s;if(ui.sortK===k)ui.sortD=-ui.sortD;else{ui.sortK=k;ui.sortD=k==='d'||k==='a'?-1:1}renderTx()});
$('#tb').addEventListener('change',e=>{
  const el=e.target,tr=el.closest('tr[data-id]');if(!tr)return;const t=S.tx.find(x=>x.id===tr.dataset.id);if(!t)return;
  const f=el.dataset.f,old=ymOf(t.d);if(f==='d'&&!YMD.test(el.value)){renderTx();return}
  const bl=snapLv([old,f==='d'?ymOf(el.value):old]);
  let learned='';
  change(()=>{if(f==='a')t.a=Math.round(Math.abs(parseFloat(el.value)||0)*100)/100;else if(f==='d')t.d=el.value;else if(f==='c'){const oc=cat(t.c),nc=cat(el.value);t.c=el.value;if(nc&&!nc.int&&!(oc&&!oc.int&&oc.k===nc.k))t.t=nc.k;learned=learn(t.n,t.c)}else if(f==='n')t.n=el.value.slice(0,120);else if(f==='note'){const v=el.value.trim().slice(0,500);if(v)t.note=v;else delete t.note}},{tx:[t.id],cfg:f==='c'});
  const lm=learned?applyAllOffer(learned):null;if(lm){toast(lm.msg,false,lm.act);return}
  const cm=crossMsg(bl);if(cm)toast(cm,true);
});
$('#tb').addEventListener('click',e=>{if(!e.target.closest('[data-del]'))return;const id=e.target.closest('tr').dataset.id;change(()=>removeTx(id),{tx:[id]});toast('השורה נמחקה',true)});
$('#addRow').addEventListener('click',()=>{const c=exps()[0];if(!c)return;const id=rid();ui.typeF='all';ui.catF='';ui.q='';$('#q').value='';ui.sortK='d';ui.sortD=-1;
  change(()=>S.tx.push({id,d:defDate(),t:'exp',a:0,c:c.id,n:'',img:'',u:0}),{tx:[id]});$(`#tb tr[data-id="${id}"] input[data-f=n]`)?.focus()});
$('#copyTsv').addEventListener('click',()=>{const rows=[['תאריך','תיאור','קטגוריה','סוג','סכום','הערה']].concat(currentList().map(t=>[t.d,t.n||'',cat(t.c)?.name||'',typeLabel(t),t.a,t.note||'']));
  copyText(rows.map(r=>r.map(v=>String(v).replace(/[\t\n]/g,' ')).join('\t')).join('\n'),'הטבלה הועתקה. הדבק אותה באקסל או בשיטס','העתקה לאקסל')});

$('#goalIn').addEventListener('change',e=>{
  const v=Math.max(0,Math.round(+e.target.value||0)),c=savCat(),sal=salary(nowYm)||salary(ui.cur);
  const same=budFix()?(c?Math.round(+c.amt||0):G()):(goalOf(ui.cur)||G());
  if(v===same)return;
  change(()=>{
    if(!c){S.goal=v;return}
    if(budFix()){c.amt=v;S.goal=v}
    else if(sal>0){c.pct=clamp(Math.round(v/sal*100),0,100);S.goal=Math.round(sal*c.pct/100)}
    else S.goal=v;
  },{cfg:true});
  toast(budFix()?`לחיסכון מוקדשים ${fmt(v)} בחודש`:`היעד החודשי עודכן ל־${fmt(c&&sal?Math.round(sal*(c.pct||0)/100):v)}`,true);
});
$('#apIn').addEventListener('change',e=>{const v=clamp(Math.round(+e.target.value||80),50,100);if(v===AP()){e.target.value=v;return}change(()=>{S.alertPct=v},{cfg:true})});
function setChange(e){const el=e.target,tr=el.closest('tr[data-cid]');if(!tr)return;const c=cat(tr.dataset.cid);if(!c)return;const k=el.dataset.k;
  if(k==='name'&&!el.value.trim()){el.value=c.name;return}
  if(k==='kind'){const v=el.value,tmp={...c};setKind(tmp,v);const after=S.cats.map(x=>x.id===c.id?tmp:x);
    if(!after.some(x=>x.k==='exp'&&!x.int)||!after.some(x=>x.k==='inc'&&!x.int)){toast('צריך להשאיר לפחות קטגוריית הוצאה אחת וקטגוריית הכנסה אחת');renderBudget();return}
    const n=TX().filter(t=>t.c===c.id).length;change(()=>setKind(c,v),{cfg:true});
    toast(`${c.name}: ${KINDL[v]}.${n?` ${n} התנועות שבה נספרות מעכשיו בהתאם.`:''}${v==='int'?' לא נספרת בהכנסות ובהוצאות.':''}`,true);return}
  change(()=>{if(k==='color'){if(HEX.test(el.value))c.color=el.value}else if(k==='name')c.name=el.value.trim().slice(0,40);else if(k==='pct')c.pct=clamp(Math.round(+el.value||0),0,100);else if(k==='amt')c.amt=Math.max(0,Math.min(1e7,Math.round(+el.value||0)));else if(k==='sal')c.sal=el.checked;if(c.sav&&(k==='pct'||k==='amt')){const g=goalOf(nowYm);if(g>0)S.goal=g}},{cfg:true})}
function setClick(e){if(!e.target.closest('[data-cdel]'))return;const c=cat(e.target.closest('tr').dataset.cid);if(!c)return;
  const moved=TX().filter(t=>t.c===c.id).map(t=>t.id);
  const same=S.cats.filter(x=>x.id!==c.id&&(c.int?x.int:(x.k===c.k&&!x.int)));
  if(c.int&&!same.length){if(moved.length){toast(`יש בה ${moved.length} תנועות. העבר אותן קודם לקטגוריה אחרת או הוסף קטגוריית העברה נוספת`);return}change(()=>{S.cats=S.cats.filter(x=>x.id!==c.id)},{cfg:true});toast('הקטגוריה נמחקה',true);return}
  if(!same.length){toast('צריך לפחות קטגוריה אחת מכל סוג');return}
  const fb=same.find(x=>/שונות|אחרת/.test(x.name)&&!x.sav)||same.find(x=>!x.sav)||same[same.length-1];
  change(()=>{moved.forEach(id=>{S.tx.find(t=>t.id===id).c=fb.id});S.cats=S.cats.filter(x=>x.id!==c.id);if(ui.catF===c.id)ui.catF=''},{tx:moved,cfg:true});
  toast(moved.length?`הקטגוריה נמחקה, ${moved.length} תנועות עברו ל${fb.name}`:'הקטגוריה נמחקה',true)}
['#setE','#setI','#setT'].forEach(s=>{$(s).addEventListener('change',setChange);$(s).addEventListener('click',setClick)});
function addCat(k){const id=rid(8);change(()=>S.cats.push({id,k:k==='inc'?'inc':'exp',name:k==='exp'?'קטגוריה חדשה':k==='inc'?'הכנסה חדשה':'חשבון נוסף',color:k==='int'?'#94a3b8':PAL[S.cats.length%PAL.length],pct:0,amt:0,sal:false,sav:false,int:k==='int'}),{cfg:true});$(`tr[data-cid="${id}"] input[data-k=name]`)?.select()}
$('#addE').addEventListener('click',()=>addCat('exp'));$('#addI').addEventListener('click',()=>addCat('inc'));$('#addT').addEventListener('click',()=>addCat('int'));
$('#budMode').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(!v||(v==='fix')===budFix())return;const seed=v==='fix'&&!exps().some(c=>+c.amt>0),sal=salary(ui.cur)||salary(shiftYm(ui.cur,-1));
  change(()=>{S.budMode=v==='fix'?'fix':'pct';if(seed){const list=exps(),pctSum=list.reduce((s,c)=>s+(+c.pct||0),0);let used=0;list.forEach((c,i)=>{if(i===list.length-1&&Math.round(pctSum)===100)c.amt=Math.max(0,Math.round(sal)-used);else{c.amt=Math.max(0,Math.round(sal*(+c.pct||0)/100));used+=c.amt}})};const g=goalOf(nowYm);if(g>0)S.goal=g},{cfg:true});
  toast(v==='fix'?(seed&&sal?'הסכומים התחילו מהחלוקה של המשכורת. אפשר לשנות כל שורה.':'עכשיו אתה קובע כמה שקלים לכל קטגוריה.'):'התקציב חזר להיות אחוז מהמשכורת.',true)});

/* import events */
$('#impFile').addEventListener('change',e=>{if(e.target.files.length)readFiles(e.target.files)});
const drop=$('#drop');
['dragenter','dragover'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('over')}));
['dragleave','drop'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.remove('over')}));
drop.addEventListener('drop',e=>{const l=e.dataTransfer?.files;if(l&&l.length)readFiles(l)});
$('#impBody').addEventListener('change',e=>{const el=e.target;
  if(IMP.smart){const o=IMP.smart.opts;if(el.dataset.sopt)o[el.dataset.sopt]=el.checked;else if(el.dataset.own!==undefined){if(el.checked)o.own.add(el.dataset.own);else o.own.delete(el.dataset.own)}else if(el.id==='smSelf')o.self=el.value.split(/[,،]/).map(x=>x.trim()).filter(Boolean).slice(0,6);else return;smartRun();renderImport();return}
  if(el.id==='impSheet'){IMP.sheet=el.value;loadSheet();return}
  if(el.id==='impHdr'){IMP.hdr=clamp((+el.value||1)-1,0,Math.max(0,IMP.aoa.length-1));guessMap()}
  else if(el.dataset.map){const v=el.value;if(v==='')delete IMP.map[el.dataset.map];else{const j=+v;Object.keys(IMP.map).forEach(k=>{if(IMP.map[k]===j)delete IMP.map[k]});IMP.map[el.dataset.map]=j}}
  else if(el.dataset.opt)IMP.opts[el.dataset.opt]=el.checked;
  parseImp();renderImport()});
$('#impBody').addEventListener('click',e=>{const s=e.target.closest('#smF button');if(s){ui.impF=s.dataset.v;renderImport();return}const b=e.target.closest('#impDef button');if(b){IMP.opts.defType=b.dataset.v;parseImp();renderImport()}});

/* backup + export */
$('#bkDown').addEventListener('click',async()=>{
  const imgs={};for(const k of new Set(TX().map(t=>t.img).filter(Boolean))){try{const v=await IDB.get('i:'+k);if(v)imgs[k]={b64:bufToB64(v.buf),type:v.type}}catch{}}
  const ok=await dl(`kesef-backup-${todayStr}.json`,new Blob([JSON.stringify({app:'kesef',v:3,saved:new Date().toISOString(),data:{...S,tx:TX()},imgs})],{type:'application/json'}));
  if(ok)toast('קובץ הגיבוי מוכן. שמור אותו ב"קבצים" או בדרייב');
});
$('#bkFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
  try{const j=JSON.parse(await f.text()),d=j&&j.data?j.data:j;if(!d||!Array.isArray(d.tx))throw 0;
    if(!(await ask('לשחזר מהגיבוי?',`הנתונים הנוכחיים יוחלפו ב־${d.tx.length} תנועות מהקובץ${SY.on?', גם בגיליון המשותף':''}. אפשר לבטל מיד אחרי.`,'שחזר')))return;
    if(j.imgs&&typeof j.imgs==='object')for(const k in j.imgs){const v=j.imgs[k];if(v&&v.b64&&/^[a-z0-9]+$/i.test(k)){try{await IDB.put('i:'+k,{buf:b64ToBuf(v.b64),type:v.type||'image/jpeg',up:false})}catch{}}}
    pushHist();const n=norm(d);n.profile=S.profile.name?S.profile:n.profile;replaceAll(n);toast(`הגיבוי שוחזר: ${n.tx.length} תנועות`,true);
  }catch{toast('הקובץ הזה לא נראה כמו גיבוי של הכסף שלי')}});
$('#csvDown').addEventListener('click',()=>{const q=v=>{v=String(v);return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
  const rows=[['תאריך','סוג','קטגוריה','תיאור','סכום','הערה','תגיות']].concat(TX().slice().sort((a,b)=>a.d<b.d?-1:1).map(t=>[t.d,typeLabel(t),cat(t.c)?.name||'',t.n||'',t.a,t.note||'',(t.tags||[]).join(', ')]));
  dl(`kesef-${todayStr}.csv`,new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))});
$('#xlsxDown').addEventListener('click',async e=>{const b=e.currentTarget;b.disabled=true;
  try{await loadXLSX();
    const txs=TX().slice().sort((a,b)=>a.d<b.d?-1:1);
    const t1=[['תאריך','סוג','קטגוריה','תיאור','סכום','הערה','תגיות']].concat(txs.map(t=>{const [y,m,d]=t.d.split('-').map(Number);return [new Date(Date.UTC(y,m-1,d)),typeLabel(t),cat(t.c)?.name||'',t.n||'',t.t==='inc'?t.a:-t.a,t.note||'',(t.tags||[]).join(', ')]}));
    const ws1=XLSX.utils.aoa_to_sheet(t1,{cellDates:true});ws1['!cols']=[{wch:12},{wch:8},{wch:18},{wch:30},{wch:12},{wch:40}];
    for(let r=1;r<t1.length;r++){const c=ws1[XLSX.utils.encode_cell({r,c:0})];if(c)c.z='dd/mm/yyyy';const a=ws1[XLSX.utils.encode_cell({r,c:4})];if(a)a.z='#,##0.00'}
    const months=[...new Set(txs.map(t=>t.d.slice(0,7)))];
    const t2=[['חודש','הכנסות','הוצאות','לחיסכון','נשאר']].concat(months.map(m=>[MN[mIdx(m)]+' '+m.slice(0,4),tot(m,'inc'),spendM(m),savedIn(m),tot(m,'inc')-tot(m,'exp')]));
    const t3=[['קטגוריה','סוג','% מהמשכורת','סכום קבוע']].concat(S.cats.map(c=>[c.name,KINDL[catKind(c)],c.k==='exp'&&!c.int?c.pct:'',c.k==='exp'&&!c.int?(+c.amt||0):'']));
    const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws1,'תנועות');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(t2),'סיכום חודשי');XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(t3),'קטגוריות');
    wb.Workbook={Views:[{RTL:true}]};
    const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});
    await dl(`kesef-${todayStr}.xlsx`,new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  }catch{toast('לא הצלחתי ליצור את קובץ האקסל. בדוק את החיבור לאינטרנט.')}
  b.disabled=false});

/* profile */
$('#pName').addEventListener('change',e=>{const v=e.target.value.trim().slice(0,40);if(v===S.profile.name)return;change(()=>{S.profile.name=v},{cfg:true,undo:false});route()});
$('#pMe').addEventListener('change',e=>{ui.me=e.target.value.trim().slice(0,40);persist();toast('השם נשמר')});
$('#pPhoto').addEventListener('click',()=>$('#pFile').click());$('#pAvatar').addEventListener('click',()=>$('#pFile').click());
$('#pFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const d=await compress(f,512);await IDB.put('profile',d);await loadAvatar();toast('התמונה עודכנה')}catch{toast('לא הצלחתי לשמור את התמונה')}});
$('#pPhotoDel').addEventListener('click',async()=>{try{await IDB.del('profile')}catch{}loadAvatar()});

