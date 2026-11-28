/* ---------- customer receipts (osek patur) ---------- */
const PAYL={cash:'מזומן',bank:'העברה בנקאית',bit:'ביט',card:'כרטיס אשראי',paypal:'PayPal',other:'אחר'};
const PATUR={2026:122833};
let docBusy=false;
const docMoney=n=>'₪'+(Math.round(n*100)/100).toLocaleString('he-IL',{minimumFractionDigits:2,maximumFractionDigits:2});
function idOk(id){const s=String(id||'').replace(/\D/g,'').padStart(9,'0');if(!/^\d{9}$/.test(s)||/^0+$/.test(s))return false;let sum=0;for(let i=0;i<9;i++){let x=+s[i]*((i%2)+1);if(x>9)x=x-9;sum+=x}return sum%10===0}
function bizCat(){return incs().find(c=>!c.sal&&/עסק|צד|אחר/.test(c.name))||incs().find(c=>!c.sal)||null}
function docBy(id){return S.ex.docs.find(d=>d.id===id)}
function docText(r){const b=S.ex.biz,dd=r.d.split('-').reverse().join('/'),qty=r.qty||1;return [`קבלה ${r.n} (מקור)${r.void?' · בוטלה':''}`,b.name,b.email,b.id?`עוסק פטור: ${b.id}`:'','פטור ממע״מ. זו אינה חשבונית מס.',`תאריך: ${dd}`,`לכבוד: ${r.who}`,r.whoId?`ת.ז./ע.מ.: ${r.whoId}`:'',r.whoAddr?`כתובת: ${r.whoAddr}`:'',r.what,`כמות ${qty} · מחיר יחידה ${docMoney(r.a/qty)} · סה״כ ${docMoney(r.a)}`,`שולם באמצעות ${PAYL[r.pay]||''}`,r.ref,`סה״כ שולם ${docMoney(r.a)}`].filter(Boolean).join('\n')}
function paperHtml(r){const b=S.ex.biz,dd=r.d.split('-').reverse().join('/'),qty=r.qty||1,unit=r.a/qty,kind=r.copy?'העתק':'מקור';return `<div class="ph"><div><b>${esc(b.name||'')}</b>${b.email?`<div>דוא״ל: ${esc(b.email)}</div>`:''}</div><div><div>מסמך ממוחשב</div><div class="num">קבלה ${r.n} (${kind})${r.void?' · בוטלה':''}</div><div>עוסק פטור: ${esc(b.id||'')}</div><div>תאריך: ${esc(dd)}</div></div></div><div class="pto"><div><b>לכבוד:</b> ${esc(r.who)}</div>${r.whoId?`<div>ת.ז./ע.מ.: ${esc(r.whoId)}</div>`:''}${r.whoAddr?`<div>כתובת: ${esc(r.whoAddr)}</div>`:''}</div><table><thead><tr><th>פירוט</th><th>מחיר יחידה</th><th>כמות</th><th>סה״כ</th></tr></thead><tbody><tr><td>${esc(r.what)}</td><td>${esc(docMoney(unit))}</td><td>${esc(String(qty))}</td><td>${esc(docMoney(r.a))}</td></tr></tbody></table><div class="ppay"><div><b>שולם באמצעות</b><div>${esc(PAYL[r.pay]||'')}</div>${r.ref?`<div>${esc(r.ref)}</div>`:''}</div><div><b>תאריך</b><div>${esc(dd)}</div></div><div><b>סכום</b><div>${esc(docMoney(r.a))}</div></div></div><p class="sum">סה״כ שולם ${esc(docMoney(r.a))}</p><p class="psign">חתימה: <span></span></p><p class="fine">פטור ממע״מ. קבלה על תשלום שהתקבל, לא חשבונית מס.</p>`}
function openDoc(id){const r=docBy(id);if(!r)return;$('#paper').innerHTML=paperHtml(r);$('#paper').dataset.id=id;$('#docVoid').hidden=!!r.void;show($('#dDoc'))}
function renderDocs(){
  if(!docBusy&&$('#docF')&&document.activeElement&&$('#docsBody').contains(document.activeElement))return;
  const b=S.ex.biz,y=T0.getFullYear(),cap=PATUR[y]||0;
  const year=S.ex.docs.filter(d=>!d.void&&d.d.startsWith(String(y)));
  const sum=year.reduce((s,d)=>s+d.a,0);
  const left=cap?Math.max(0,Math.round((cap-sum)*100)/100):0;
  const pct=cap?Math.min(100,Math.round(sum/cap*100)):0;
  const tone=cap&&sum>cap?'over':cap&&sum>cap*.8?'hot':'';
  const months=MN.map((name,i)=>{const list=year.filter(d=>+d.d.slice(5,7)===i+1);if(!list.length)return '';const s=list.reduce((a,d)=>a+d.a,0);return `<div class="txr"><div class="tm"><b>${name}</b><small>${list.length} קבלות</small></div><b class="ta">${esc(docMoney(s))}</b></div>`}).join('');
  const clients=[...new Map(S.ex.docs.filter(d=>d.who).map(d=>[d.who,d])).values()];
  const rows=[...S.ex.docs].sort((a,c)=>c.n-a.n);
  $('#docsBody').innerHTML=`<div class="card"><h2>קבלה ללקוח</h2>
<p class="hint">עוסק פטור מוציא קבלה ברגע שהתשלום התקבל. אין מע״מ, וזו לא חשבונית מס. המספר רץ ולא חוזר על עצמו.</p>
<details class="biz" ${b.name&&b.id?'':'open'}><summary><b>פרטי העוסק</b><small>${esc(b.name&&b.id?b.name+' · '+b.id:'חסרים שם ומספר עוסק')}</small></summary>
<div class="gset" style="margin-top:10px">
<label>שם העוסק<input class="field" id="bizName" maxlength="60" value="${esc(b.name)}" placeholder="השם שמופיע בתיק"></label>
<label>מספר עוסק<input class="field" id="bizId" inputmode="numeric" maxlength="9" value="${esc(b.id)}" placeholder="9 ספרות"></label>
<label>דוא״ל<input class="field" id="bizEmail" maxlength="80" value="${esc(b.email)}" placeholder="מופיע על הקבלה"></label>
<label>חשבון להפקדה<input class="field" id="bizBank" maxlength="20" value="${esc(b.bank)}" placeholder="בנק-סניף-חשבון"></label>
<label>כתובת<input class="field" id="bizAddr" maxlength="80" value="${esc(b.addr)}" placeholder="לא חובה"></label>
<label>טלפון<input class="field" id="bizPhone" maxlength="20" value="${esc(b.phone)}" placeholder="לא חובה"></label>
</div></details>
<form id="docF" style="margin-top:14px">
<div class="row2">
<label>לכבוד<input class="field" id="docWho" maxlength="80" required placeholder="שם הלקוח" list="docClients"></label>
<datalist id="docClients">${clients.map(c=>`<option value="${esc(c.who)}">`).join('')}</datalist>
<label>תאריך<input class="field" id="docD" type="date" required value="${todayStr}"></label>
</div>
<div class="row2">
<label>ת.ז. או ע.מ. של הלקוח<input class="field" id="docWhoId" inputmode="numeric" maxlength="9" placeholder="לא חובה"></label>
<label>כתובת הלקוח<input class="field" id="docWhoAddr" maxlength="120" placeholder="לא חובה"></label>
</div>
<label>על מה שולם<input class="field" id="docWhat" maxlength="240" required placeholder="למשל: עריכת תמונות"></label>
<div class="row2">
<label>סכום שהתקבל<input class="field" id="docA" type="number" inputmode="decimal" min="0.01" step="0.01" required placeholder="0"></label>
<label>כמות<input class="field" id="docQty" type="number" inputmode="decimal" min="0.01" step="0.01" value="1"></label>
</div>
<div class="row2">
<label>איך שולם<select class="field" id="docPay"><option value="bank">העברה בנקאית</option><option value="bit">ביט</option><option value="paypal">PayPal</option><option value="card">כרטיס אשראי</option><option value="cash">מזומן</option><option value="other">אחר</option></select></label>
<label>אסמכתא<input class="field" id="docRef" maxlength="80" placeholder="חשבון, אישור ביט או מספר PayPal"></label>
</div>
<label class="chk"><input type="checkbox" id="docInc">לרשום גם כהכנסה בעסק. סמן רק אם התשלום עוד לא נכנס מהבנק, אחרת הוא ייספר פעמיים</label>
<p class="err" id="docErr"></p>
<div class="btnrow"><button class="btn solid" type="submit">הוצא קבלה ${b.next}</button></div>
</form></div>
<div class="card"><h2>מול התקרה</h2>
<p class="gnum" style="margin:0"><b>${cap&&sum>cap?'עברת':esc(docMoney(left))}</b><span>${cap?`נשארו מתוך ${esc(fmt(cap))} ב־${y}`:`מחזור ${y}`}</span></p>
<div class="capb ${tone}"><span style="width:${pct}%"></span></div>
<p class="hint" style="margin:0">נוצל ${esc(docMoney(sum))} ב־${year.length} קבלות. המשכורת לא נספרת. ההצהרה על ${y} עד 31 בינואר ${y+1}.</p>
${months?`<div class="dayl" style="margin-top:10px">${months}</div>`:''}
<div class="btnrow"><button type="button" class="btn sm" id="docCsv">הורד את הספר</button></div>
</div>
<div class="card"><h2>קבלות</h2>${rows.length?`<div class="dayl">${rows.map(r=>`<div class="txr" data-doc="${esc(r.id)}" style="${r.void?'opacity:.55':''}"><div class="tav">#${r.n}</div><div class="tm"><b>${esc(r.who||'בלי שם')}</b><small>${esc(r.d.split('-').reverse().join('/'))}${r.void?' · בוטלה':''} · ${esc(r.what)}</small></div><b class="ta">${esc(docMoney(r.a))}</b></div>`).join('')}</div>`:'<p class="empty">עוד אין קבלות.</p>'}</div>`;
}
function readBiz(){const email=$('#bizEmail')?.value.trim().slice(0,80)||'';return {name:$('#bizName')?.value.trim().slice(0,60)||'',id:($('#bizId')?.value||'').replace(/\D/g,'').slice(0,9),addr:$('#bizAddr')?.value.trim().slice(0,80)||'',phone:($('#bizPhone')?.value||'').replace(/[^\d+\- ]/g,'').slice(0,20),email:/@/.test(email)?email:'',bank:($('#bizBank')?.value||'').replace(/[^\d\-]/g,'').slice(0,20)}}
function saveBiz(){const v=readBiz(),b=S.ex.biz;if(!v.name)return;if(v.name===b.name&&v.id===b.id&&v.addr===b.addr&&v.phone===b.phone&&v.email===b.email&&v.bank===b.bank)return;change(()=>Object.assign(S.ex.biz,v),{cfg:true,undo:false})}
$('#docsBody').addEventListener('change',e=>{
  if(e.target.closest('#bizName,#bizId,#bizAddr,#bizPhone,#bizEmail,#bizBank'))saveBiz();
  if(e.target.id==='docWho'){const prev=S.ex.docs.find(d=>d.who===e.target.value.trim());if(prev){if(!$('#docWhoId').value&&prev.whoId)$('#docWhoId').value=prev.whoId;if(!$('#docWhoAddr').value&&prev.whoAddr)$('#docWhoAddr').value=prev.whoAddr}}
});
$('#docsBody').addEventListener('click',e=>{
  if(e.target.id==='docCsv'){const q=v=>{v=String(v??'');return /[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};const head=['מספר','תאריך','לקוח','ת.ז.','כתובת','פירוט','כמות','סכום','תשלום','אסמכתא','סטטוס'];const body=[...S.ex.docs].sort((a,b)=>a.n-b.n).map(r=>[r.n,r.d,r.who,r.whoId||'',r.whoAddr||'',r.what,r.qty||1,r.a,PAYL[r.pay]||'',r.ref||'',r.void?'בוטלה':'']);dl(`kablot-${T0.getFullYear()}.csv`,new Blob(['\ufeff'+[head,...body].map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));toast('הספר ירד. שמור אותו מחוץ לטלפון');return}
  const row=e.target.closest('[data-doc]');if(row)openDoc(row.dataset.doc)});
$('#docsBody').addEventListener('submit',async e=>{
  if(e.target.id!=='docF')return;e.preventDefault();
  const v=readBiz();
  const who=$('#docWho').value.trim().slice(0,80),whoId=($('#docWhoId').value||'').replace(/\D/g,'').slice(0,9),whoAddr=$('#docWhoAddr').value.trim().slice(0,120),what=$('#docWhat').value.trim().slice(0,240),d=$('#docD').value,a=Math.round((parseFloat($('#docA').value)||0)*100)/100,qty=clamp(Math.round((parseFloat($('#docQty').value)||1)*100)/100,0.01,9999),pay=$('#docPay').value,ref=$('#docRef').value.trim().slice(0,80),inc=$('#docInc').checked,er=$('#docErr');
  er.textContent='';
  if(!v.name){er.textContent='קודם שם העוסק, בפרטים למעלה.';$('#bizName').focus();return}
  if(!idOk(v.id)){er.textContent='מספר העוסק צריך להיות 9 ספרות תקינות, כולל ספרת ביקורת.';$('#bizId').focus();return}
  if(!who||!what){er.textContent='צריך שם לקוח ועל מה שולם.';return}
  if(!YMD.test(d)){er.textContent='צריך תאריך.';return}
  if(d>todayStr){er.textContent='מוציאים קבלה ביום שהכסף התקבל, לא מראש.';return}
  if(!(a>0)){er.textContent='צריך סכום גדול מאפס.';return}
  const y=+d.slice(0,4),cap=PATUR[y]||0,soFar=S.ex.docs.filter(x=>!x.void&&x.d.startsWith(String(y))).reduce((s,x)=>s+x.a,0);
  if(cap&&soFar+a>cap+0.001&&!(await ask('הקבלה עוברת את התקרה',`אחריה המחזור ב־${y} יהיה ${docMoney(soFar+a)}, מעל ${fmt(cap)}. מעליה פונים למע״מ ועוברים לעוסק מורשה. להוציא בכל זאת?`,'הוצא בכל זאת',true)))return;
  const n=Math.max(S.ex.biz.next,S.ex.docs.reduce((m,x)=>Math.max(m,x.n),0)+1),id=rid(8);let txId='';
  const txIds=[];
  docBusy=true;
  change(()=>{
    Object.assign(S.ex.biz,v,{next:n+1});
    if(inc){let c=bizCat();if(!c){c=normCat({id:rid(8),k:'inc',name:'הכנסה מעסק',color:'#12a5b8',sal:false});S.cats.push(c)}txId=rid();txIds.push(txId);S.tx.push({id:txId,d,t:'inc',a,c:c.id,n:who,note:`קבלה ${n}: ${what}`.slice(0,500),tags:['קבלה'],img:'',u:0})}
    const line={id,n,d,who,what,qty,a,pay,tx:txId,void:0};if(whoId)line.whoId=whoId;if(whoAddr)line.whoAddr=whoAddr;if(ref)line.ref=ref;else if(pay==='bank'&&v.bank)line.ref='הופקד לחשבון '+v.bank;
    S.ex.docs.push(line);
  },{tx:txIds,cfg:true});
  docBusy=false;
  toast(`קבלה ${n} הוצאה ל${who}`,true);openDoc(id);
});
function markCopy(id){const r=docBy(id);if(!r||r.copy)return;docBusy=true;change(()=>{const d=docBy(id);if(d)d.copy=1},{cfg:true,undo:false});docBusy=false}
$('#docShare').addEventListener('click',async()=>{const r=docBy($('#paper').dataset.id);if(!r)return;const text=docText(r);if(navigator.share){try{await navigator.share({title:`קבלה ${r.n}`,text});markCopy(r.id);return}catch(e){if(e&&e.name==='AbortError')return}}copyText(text,'הקבלה הועתקה. אפשר להדביק אותה בוואטסאפ','קבלה');markCopy(r.id)});
$('#docPrint').addEventListener('click',()=>{const id=$('#paper').dataset.id;window.print();markCopy(id)});
$('#docVoid').addEventListener('click',async()=>{
  const r=docBy($('#paper').dataset.id);if(!r||r.void)return;
  if(!(await ask('לבטל את הקבלה?','המספר נשאר תפוס ולא יינתן לקבלה אחרת. אם נרשמה ממנה הכנסה שלא ערכת, היא תימחק.','בטל קבלה',true)))return;
  const tx=r.tx?[r.tx]:[];
  docBusy=true;
  change(()=>{const d=docBy(r.id);if(!d)return;d.void=1;if(d.tx){const t=S.tx.find(x=>x.id===d.tx);if(t&&String(t.note||'').startsWith('קבלה '+d.n)&&Math.abs(t.a-d.a)<0.02)removeTx(t.id)}},{tx,cfg:true});
  docBusy=false;hide($('#dDoc'));toast(`קבלה ${r.n} בוטלה. המספר לא יחזור`,true);
});

