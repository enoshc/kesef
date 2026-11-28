/* ---------- bank balance, card bill, installments ---------- */
const BDRX=/חויב\s+(\d{1,2})\/(\d{1,2})\/(\d{4})/,INRX=/תשלום (\d+) מתוך (\d+)/;
const flow=t=>t.t==='inc'?t.a:-t.a;
const ymd=dt=>`${dt.getFullYear()}-${p2(dt.getMonth()+1)}-${p2(dt.getDate())}`;
const ddm=d=>d.slice(8)+'/'+d.slice(5,7);
function acct(t){const x=t.x||{};if(x.ac)return x.ac;const tg=t.tags||[];if(tg.includes('max')||tg.includes('כרטיס')||BDRX.test(t.note||''))return 'card';if(tg.includes('pepper')||tg.includes('בנק'))return 'bank';return ''}
function billDate(t){const x=t.x||{};if(x.bd)return x.bd;const m=String(t.note||'').match(BDRX);if(m){const v=okDate(m[3],m[2],m[1]);if(v)return v}
  const [y,mo,d]=t.d.split('-').map(Number);return ymd(new Date(y,mo-1+(d>S.ex.cut?1:0),S.ex.bill))}
const billKey=bd=>Math.abs(+bd.slice(8)-S.ex.bill)<=4?bd.slice(0,7):'';
function nextBillYm(){return T0.getDate()>=S.ex.bill?shiftYm(nowYm,1):nowYm}
const billDay=ym=>`${ym}-${p2(S.ex.bill)}`;
function instOf(t){if(t.x?.in)return t.x.in;const r=String(t.note||'').match(INRX);return r?{i:+r[1],n:+r[2]}:null}
function installs(){const m=new Map();TX().forEach(t=>{if(acct(t)!=='card'||t.t!=='exp')return;const q=instOf(t);if(!q||q.n<2)return;const k=mkey(t.n)+'|'+q.n+'|'+Math.round(t.a);const o=m.get(k);if(!o||q.i>o.i)m.set(k,{t,i:q.i,n:q.n})});
  const out=[];m.forEach(({t,i,n})=>{const bd=billDate(t),bk=billKey(bd)||bd.slice(0,7);for(let j=1;j<=n-i;j++)out.push({ym:shiftYm(bk,j),a:t.a,n:t.n||'',k:`${i+j} מתוך ${n}`})});return out}
function cardBill(ym){const l=TX().filter(t=>acct(t)==='card'&&billKey(billDate(t))===ym),fut=installs().filter(x=>x.ym===ym);
  return {ym,d:billDay(ym),a:-sumBy(l,flow)+sumBy(fut,x=>x.a),n:l.length,l,fut}}
function balAt(D){const b=S.ex.bal;if(!b)return null;let v=b.v,n=0,un=0;
  TX().forEach(t=>{const ac=acct(t);if(ac==='bank'){if(t.d>b.d&&t.d<=D){v+=flow(t);n++}}else if(ac==='card'){const bd=billDate(t);if(bd>b.d&&bd<=D){v+=flow(t);n++}}else if(ac===''&&t.d>b.d&&t.d<=D)un++});
  return {v:Math.round(v*100)/100,n,un}}
function upRecInc(from,to){let s=0;S.rec.forEach(r=>{if(!r.on||r.t!=='inc')return;const c=cat(r.c);if(!c||c.int||c.k!=='inc')return;for(const ym of [ymOf(from),shiftYm(ymOf(from),1)]){if(ym<r.start||(r.end&&ym>r.end)||r.skip.includes(ym))continue;const d=`${ym}-${p2(Math.min(r.day,daysIn(ym)))}`;if(d>from&&d<=to&&!S.tx.some(t=>t.id===recId(r,ym)))s+=r.a}});return s}
function cardForecast(){const ym=nextBillYm(),b=cardBill(ym),hasCard=TX().some(t=>acct(t)==='card');if(!hasCard&&!b.a)return null;
  const now=balAt(todayStr),inc=now?upRecInc(todayStr,b.d):0,after=now?Math.round((now.v+inc-b.a)*100)/100:null;
  return {...b,now,inc,after,low:after!==null&&after<S.ex.minBal}}
function renderCardHome(){const el=$('#homeCard');if(!el)return;const f=ui.cur===nowYm?cardForecast():null;if(!f||!f.low){el.hidden=true;return}el.hidden=false;
  el.innerHTML=`<div class="ch"><h2>החיוב הבא בכרטיס</h2><a href="#bank" class="lnk">פירוט ובדיקת יתרה</a></div>
<p class="fcbig">${esc(fmt(f.a))} <small class="hint">ב־${esc(ddm(f.d))}</small></p>
${f.now?`<p class="hint" style="margin:0">${f.low?'<b class="bad">':''}בבנק אחרי החיוב: בערך ${esc(fmt(f.after))}${f.low?'</b>':''}${f.inc?`, כולל ${esc(fmt(f.inc))} הכנסות קבועות שצפויות עד אז`:''}.</p>`:'<p class="hint" style="margin:0">הזן את היתרה בבנק במסך "בנק וכרטיס" כדי לדעת אם יש מספיק כסף לחיוב.</p>'}`}
function renderBank(){
  const b=$('#bankBody'),f=cardForecast(),now=balAt(todayStr),ex=S.ex,inst=installs().filter(x=>x.ym>=nowYm).sort((a,b)=>a.ym<b.ym?-1:1);
  const cats=new Map();(f?.l||[]).forEach(t=>{const c=cat(t.c),k=c?.name||'ללא קטגוריה';cats.set(k,(cats.get(k)||0)-flow(t))});
  const top=[...cats].sort((a,b)=>b[1]-a[1]).slice(0,6);
  const nAc={card:0,bank:0,'':0};TX().forEach(t=>{const a=acct(t);if(a in nAc)nAc[a]++});
  const byYm=new Map();inst.forEach(x=>{const o=byYm.get(x.ym)||[];o.push(x);byYm.set(x.ym,o)});
  const pf=(x,title,what,sec)=>x?`<div class="card"><h2>${title}</h2><p class="fcbig">${portPeek(portNum(x))}</p>${portShown()&&isFinite(x.pct)?`<p class="hint">${x.pct>0?'עלייה':x.pct<0?'ירידה':'בלי שינוי'} של ${esc(fmtPct(x.pct))} מול הדוח הקודם.</p>`:'<p class="hint">השווי מוסתר. לוחצים על הכוכביות כדי לראות.</p>'}<p class="hint">${what}${x.d?` · ${esc(dd(x.d))}`:''}. מתעדכן כל בוקר, לא בזמן אמת.</p>
<p class="hint" style="margin:12px 0 0"><a href="#settings" data-sopen="${sec}">הגדרות החיבור</a></p></div>`:'';
  b.innerHTML=`${pf(S.ib,'תיק אינטראקטיב','שווי סגירה','s-ib')}${pf(S.bn,'בינאנס','שווי בזמן המשיכה','s-bn')}
<div class="card"><h2>יתרה בבנק</h2>
${now?`<p class="fcbig">${esc(fmt(now.v))}</p><p class="hint">יתרה מחושבת להיום: נקודת ההתחלה מ־${esc(ddm(ex.bal.d))} (${esc(fmt(ex.bal.v))}), ועוד ${now.n} תנועות בבנק וחיובי כרטיס שירדו מאז.${now.un?` ${now.un} תנועות שהוזנו ידנית בלי לציין מאיזה חשבון לא נכללו.`:''}</p>`:'<p class="hint">כדי לבדוק שלא חסרות או כפולות תנועות, הזן את היתרה שמופיעה עכשיו באפליקציית הבנק. בפעם הראשונה זו נקודת ההתחלה. ייבוא של קובץ עו"ש מ־Pepper קובע אותה לבד.</p>'}
<label class="lbl" for="balIn">היתרה עכשיו באפליקציית הבנק</label>
<div class="ruleadd"><input class="field" id="balIn" type="number" inputmode="decimal" step="0.01" placeholder="למשל 4284.49"><button class="btn solid sm" data-act="bal-check">${now?'בדוק':'שמור כנקודת התחלה'}</button></div>
<div id="balRes">${ui.balRes||''}</div></div>
<div class="card"><h2>החיוב הבא בכרטיס</h2>
${f?`<p class="fcbig${f.low?' bad':''}">${esc(fmt(f.a))} <small class="hint">ב־${esc(ddm(f.d))}</small></p>
${f.now?`<p class="hint">${f.low?`<b class="bad">צפוי חוסר: אחרי החיוב יישארו בערך ${esc(fmt(f.after))}.</b> כדאי להעביר כסף לחשבון לפני ה־${S.ex.bill}.`:`אחרי החיוב יישארו בבנק בערך ${esc(fmt(f.after))}.`}${f.inc?` כולל ${esc(fmt(f.inc))} הכנסות קבועות שצפויות עד אז.`:''} לא כולל הוצאות אחרות מהבנק שעוד יגיעו.</p>`:''}
${top.map(([k,v])=>`<div class="trow"><span>${esc(k)}</span><b>${esc(fmt(v))}</b></div>`).join('')}
${f.fut.length?`<div class="trow"><span>תשלומים מעסקאות קודמות<small>${f.fut.map(x=>esc(x.n+' '+x.k)).join(', ')}</small></span><b>${esc(fmt(sumBy(f.fut,x=>x.a)))}</b></div>`:''}`:'<p class="hint" style="margin:0">אין עדיין תנועות בכרטיס. הן מגיעות מייבוא פירוט max או מחיובים שנקלטים לבד.</p>'}
<p class="hint" style="margin:12px 0 0">יום החיוב וההתראה לפני מינוס: <a href="#settings" data-sopen="s-bank">בהגדרות</a>.</p></div>
<div class="card"><h2>תשלומים עתידיים</h2><p class="hint">עסקאות בתשלומים שעוד לא נגמרו, לפי החודש שבו הן יורדות.</p>
${byYm.size?[...byYm].slice(0,12).map(([ym,l])=>`<div class="trow"><span>${esc(MN[mIdx(ym)]+' '+ym.slice(0,4))}<small>${l.map(x=>esc(x.n+', '+x.k)).join(' · ')}</small></span><b>${esc(fmt(sumBy(l,x=>x.a)))}</b></div>`).join(''):'<p class="hint" style="margin:0">אין תשלומים פתוחים.</p>'}</div>
<div class="card"><h2>מאיזה חשבון</h2><p class="hint">כדי לחשב יתרה, כל תנועה משויכת לכרטיס או לחשבון הבנק. ייבוא וקליטה אוטומטית משייכים לבד. בהוספה ידנית בוחרים "שולם מ־".</p>
<div class="trow"><span>בכרטיס אשראי</span><b>${nAc.card}</b></div><div class="trow"><span>בחשבון הבנק</span><b>${nAc.bank}</b></div><div class="trow"><span>לא צוין</span><b>${nAc['']}</b></div></div>`;
}
function balCheck(real){const b=S.ex.bal,now=balAt(todayStr);if(!now)return null;const diff=Math.round((real-now.v)*100)/100;
  const l=TX().filter(t=>acct(t)&&kd(t)!=='int'&&(acct(t)==='card'?billDate(t):t.d)>b.d).sort((a,c)=>a.d<c.d?-1:1),dups=[];
  for(let i=0;i<l.length&&dups.length<8;i++)for(let j=i+1;j<l.length&&dayDiff(l[i].d,l[j].d)<=3;j++){const p=l[i],q=l[j];if(p.t===q.t&&Math.abs(p.a-q.a)<.01&&(acct(p)!==acct(q)||mkey(p.n)===mkey(q.n)||p.tags?.includes('אוטומטי')!==q.tags?.includes('אוטומטי')))dups.push([p,q])}
  const ad=Math.abs(diff),cand=ad>=1?l.filter(t=>Math.abs(t.a-ad)<.01).slice(-5):[];
  return {now:now.v,diff,dups,cand,un:now.un}}
ACT['bal-check']=()=>{const v=parseFloat($('#balIn').value);if(!isFinite(v)){toast('הזן את היתרה מאפליקציית הבנק');$('#balIn').focus();return}
  if(!S.ex.bal){change(()=>{S.ex.bal={d:todayStr,v}},{cfg:true,undo:false});ui.balRes='';toast(`נקודת ההתחלה נשמרה: ${fmt(v)} היום. מעכשיו כל תנועה בבנק ובכרטיס תעדכן את היתרה`);renderBank();return}
  const r=balCheck(v),row=t=>`<button class="txr" data-open="${esc(t.id)}"><span class="tm"><b>${esc(t.n||'')}</b><small>${esc(ddm(t.d))} · ${acct(t)==='card'?'כרטיס':'בנק'}</small></span>${amtHtml(t)}</button>`;
  ui.balRes=Math.abs(r.diff)<1?`<div class="status"><svg class="ic"><use href="#i-check"/></svg><div><b>מדויק. היתרה מתאימה</b><small>החישוב יצא ${esc(fmt(r.now))}, בדיוק כמו בבנק.</small></div></div><div class="btnrow"><button class="btn sm" data-act="bal-anchor" data-v="${v}">עדכן את נקודת ההתחלה להיום</button></div>`
  :`<div class="status err"><svg class="ic"><use href="#i-alert"/></svg><div><b>${r.diff<0?`בבנק יש ${esc(fmt(-r.diff))} פחות מהחישוב`:`בבנק יש ${esc(fmt(r.diff))} יותר מהחישוב`}</b><small>לפי התנועות יצא ${esc(fmt(r.now))}. ${r.diff<0?'כנראה חסרה הוצאה, או שהכנסה נרשמה פעמיים.':'כנראה חסרה הכנסה, או שהוצאה נרשמה פעמיים.'}${r.un?` יש ${r.un} תנועות ידניות בלי חשבון שלא נכללו.`:''}</small></div></div>
${r.dups.length?`<h3 class="h3">אולי כפולות</h3><div class="dayl">${r.dups.map(([p,q])=>row(p)+row(q)).join('')}</div>`:''}
${r.cand.length?`<h3 class="h3">תנועות של בדיוק ${esc(fmt(Math.abs(r.diff)))}</h3><div class="dayl">${r.cand.map(row).join('')}</div>`:''}
<div class="btnrow"><button class="btn sm" data-act="bal-anchor" data-v="${v}">זה בסדר, קבע את היתרה הזו כנקודת התחלה</button></div>`;
  renderBank();hydrate($('#balRes'))};
ACT['bal-anchor']=b=>{const v=+b.dataset.v;change(()=>{S.ex.bal={d:todayStr,v}},{cfg:true,undo:false});ui.balRes='';toast(`נקודת ההתחלה עודכנה ל־${fmt(v)} היום`);renderBank()};
ACT['port-peek']=()=>{ui.portShow=!ui.portShow;render()};
function renderSetBank(){const ex=S.ex;$('#setBank').innerHTML=`<div class="gset"><label>יום החיוב בחודש<select class="field" id="exBill">${Array.from({length:28},(_,i)=>i+1).map(d=>`<option value="${d}"${d===ex.bill?' selected':''}>${d}</option>`).join('')}</select></label>
<label>עסקאות עד יום<select class="field" id="exCut">${Array.from({length:28},(_,i)=>i+1).map(d=>`<option value="${d}"${d===ex.cut?' selected':''}>${d}</option>`).join('')}</select></label>
<label>להתריע כשהיתרה תרד מתחת ל־<input class="field" id="exMin" type="number" inputmode="numeric" step="100" value="${ex.minBal}"></label></div>
<p class="hint" style="margin:0">עסקה עד היום שבחרת נכנסת לחיוב של אותו חודש, ואחריו לחיוב של החודש הבא. ב־max זה בדרך כלל עד ה־7 לחודש. כשיש תאריך חיוב מהקובץ, הוא קובע.</p>`}
function renderSetIb(){const el=$('#setIb');if(!el)return;const ib=S.ib;
  el.innerHTML=`<p class="hint">פעם אחת בפורטל של אינטראקטיב: Performance & Reports, Flex Queries. יוצרים שאילתה עם Net Asset Value (NAV) in Base ליום העסקים האחרון. מפעילים Flex Web Service ויוצרים Token. מדביקים כאן את שניהם. הסיסמה לא נשמרת.</p>
${ib?`<p class="hint">עודכן לאחרונה: <b>${portPeek(portNum(ib))}</b>${ib.d?` · דוח ${esc(dd(ib.d))}`:''}.</p>`:''}
<label class="lbl" for="ibTok">Token</label>
<input class="field" id="ibTok" type="password" autocomplete="off" placeholder="המפתח מהפורטל">
<label class="lbl" for="ibQ">מספר השאילתה</label>
<input class="field" id="ibQ" inputmode="numeric" autocomplete="off" placeholder="Query ID">
<div class="btnrow"><button class="btn solid sm" data-act="ib-save">חבר ועדכן עכשיו</button></div>
<p class="hint" id="ibErr" style="margin:8px 0 0"></p>`}
ACT['ib-save']=async btn=>{
  if(!SY.on){toast('קודם מחברים את הגיליון, בהגדרות');return}
  const tok=$('#ibTok').value.trim(),q=$('#ibQ').value.trim(),er=$('#ibErr');
  er.textContent='';btn.disabled=true;
  try{
    const r=await Sync.call({action:'ib',tok,q});
    if(!r||!r.ok){
      const m=r&&r.err;
      er.textContent=m==='action'?'הסקריפט בגיליון ישן. מדביקים את apps-script.gs החדש ופורסים מחדש.':m==='ib_bad'?'צריך גם Token וגם מספר שאילתה.':m==='ib_parse'?(r.msg||'הדוח בלי שווי תיק.'):(r&&r.msg)||'אינטראקטיב לא החזירה שווי. בודקים את המפתח ואת השאילתה.';
      return;
    }
    if(r.ib){S.ib=normIb(r.ib);try{localStorage.setItem('kesef-ib',JSON.stringify(S.ib))}catch{}}
    $('#ibTok').value='';toast(S.ib?'התיק עודכן. מעכשיו כל בוקר.':'החיבור נשמר');render();
  }catch(e){er.textContent=errText(e)}
  finally{btn.disabled=false}
};
function renderSetBn(){const el=$('#setBn');if(!el)return;const bn=S.bn;
  el.innerHTML=`<p class="hint">בבינאנס: More, ואז API Management, Create API, System generated. שם: kesef. מסמנים רק Enable Reading. בלי מסחר, בלי משיכה, ובלי הגבלת IP. מעתיקים את ה-API Key ואת ה-Secret. הם לא נשמרים בטלפון.</p>
${bn?`<p class="hint">עודכן לאחרונה: <b>${portPeek(portNum(bn))}</b>${bn.d?` · ${esc(dd(bn.d))}`:''}.</p>`:''}
<label class="lbl" for="bnKey">API Key</label>
<input class="field" id="bnKey" type="password" autocomplete="off" placeholder="המפתח">
<label class="lbl" for="bnSec">Secret</label>
<input class="field" id="bnSec" type="password" autocomplete="off" placeholder="הסוד, מוצג פעם אחת">
<div class="btnrow"><button class="btn solid sm" data-act="bn-save">חבר ועדכן עכשיו</button></div>
<p class="hint" id="bnErr" style="margin:8px 0 0"></p>`}
ACT['bn-save']=async btn=>{
  if(!SY.on){toast('קודם מחברים את הגיליון, בהגדרות');return}
  const key=$('#bnKey').value.trim(),secret=$('#bnSec').value.trim(),er=$('#bnErr');
  er.textContent='';btn.disabled=true;
  try{
    const r=await Sync.call({action:'bn',key,secret});
    if(!r||!r.ok){
      const m=r&&r.err;
      er.textContent=m==='action'?'הסקריפט בגיליון ישן. במסך הסנכרון לוחצים «משוך עכשיו את הגרסה האחרונה».' :m==='bn_bad'?'צריך גם API Key וגם Secret.':(r&&r.msg)||'בינאנס לא החזירה שווי.';
      return;
    }
    if(r.bn){S.bn=normIb(r.bn);try{localStorage.setItem('kesef-bn',JSON.stringify(S.bn))}catch{}}
    $('#bnKey').value='';$('#bnSec').value='';toast(S.bn?'בינאנס עודכן. מעכשיו כל בוקר.':'החיבור נשמר');render();
  }catch(e){er.textContent=errText(e)}
  finally{btn.disabled=false}
};
document.addEventListener('change',e=>{const id=e.target.id;if(id==='exBill'||id==='exCut'||id==='exMin'){const v=Math.round(+e.target.value||0);change(()=>{if(id==='exBill')S.ex.bill=clamp(v,1,28);else if(id==='exCut')S.ex.cut=clamp(v,1,28);else S.ex.minBal=v},{cfg:true,undo:false})}});

