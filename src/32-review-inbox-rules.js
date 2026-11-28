/* ---------- review inbox (auto-ingested) + rules ---------- */
const rvList=()=>TX().filter(t=>t.x?.rv).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0);
function clearRv(t){if(!t.x)return;delete t.x.rv;const nx=normX(t.x);if(nx)t.x=nx;else delete t.x}
function owedFor(t){/* unpaid split shares that this incoming transfer could repay */
  if(t.t!=='inc'||t.x?.lk)return [];const out=[];
  const nm=String(t.n||''),hit=p=>{const f=String(p.n).trim().split(/\s+/)[0];return f.length>1&&nm.includes(f)?0:1};
  TX().forEach(e=>(e.x?.sp||[]).forEach((p,i)=>{if(!p.ok&&Math.abs(p.a-t.a)<0.01&&e.d<=t.d&&dayDiff(e.d,t.d)<=90)out.push({e,i,p})}));
  return out.sort((a,b)=>hit(a.p)-hit(b.p)||(a.e.d<b.e.d?1:a.e.d>b.e.d?-1:0)||a.i-b.i)}
function dayDiff(a,b){return Math.round((Date.UTC(+b.slice(0,4),+b.slice(5,7)-1,+b.slice(8))-Date.UTC(+a.slice(0,4),+a.slice(5,7)-1,+a.slice(8)))/864e5)}
function linkRepay(inId,exId,i){const tin=S.tx.find(x=>x.id===inId),ex=S.tx.find(x=>x.id===exId);if(!tin||!ex)return;
  change(()=>{const p=ex.x.sp[i];p.ok=1;p.lk=tin.id;tin.c=ex.c;tin.t='inc';tin.x={...(tin.x||{}),lk:ex.id};clearRv(tin);if(!tin.note)tin.note=`החזר מ${p.n} על ${ex.n||cat(ex.c)?.name||''}`},{tx:[inId,exId]});
  toast(`קושר: ${tin.a?fmt(tin.a):''} מ${ex.x.sp[i].n} החזיר על ${ex.n||'ההוצאה'}. ההוצאה בקטגוריה קטנה בהתאם`,true)}
function renderInbox(){
  const el=$('#homeInbox');if(!el)return;const l=rvList();if(!l.length){el.hidden=true;return}el.hidden=false;
  const show=l.slice(0,5);
  el.innerHTML=`<div class="ch"><h2>לבדיקה <span class="cnt" style="margin:0">${l.length}</span></h2><button class="btn sm" data-act="rv-all">הכול נכון</button></div>
<p class="hint">חיובים וזיכויים שנקלטו לבד מההודעות. בדוק שהקטגוריה נכונה. תיקון מלמד את האפליקציה, והפעם הבאה תהיה נכונה לבד.</p>
<div class="rvl">${show.map(t=>{const ow=owedFor(t)[0];return `<div class="rvi" data-rv="${esc(t.id)}">
<button class="rvt" data-open="${esc(t.id)}"><b>${esc(t.n||'ללא תיאור')}</b><small>${esc(dayLabel(t.d))}${t.x?.ac==='card'?' · כרטיס':t.x?.ac==='bank'?' · בנק':''}${txBadges(t)}</small></button>${amtHtml(t)}
<select class="field" data-rvc aria-label="קטגוריה ל${esc(t.n||'תנועה')}">${catOpts(t.c)}</select><button class="btn sm solid" data-rvok aria-label="נכון">נכון</button>
${ow?`<button class="btn sm green rvlink" data-rvlink="${esc(ow.e.id)}" data-rvi="${ow.i}">זה ההחזר של ${esc(ow.p.n)} על ${esc(ow.e.n||'הוצאה')}?</button>`:''}</div>`}).join('')}</div>
${l.length>show.length?`<a href="#tx" class="lnk" data-rvmore>עוד ${l.length-show.length} לבדיקה</a>`:''}`;
}
document.addEventListener('change',e=>{const s=e.target.closest('[data-rvc]');if(!s)return;const id=s.closest('[data-rv]').dataset.rv,t=S.tx.find(x=>x.id===id);if(!t)return;
  const oc=cat(t.c),nc=cat(s.value);let k='';change(()=>{t.c=s.value;if(nc&&!nc.int&&!(oc&&!oc.int&&oc.k===nc.k))t.t=nc.k;clearRv(t);k=learn(t.n,t.c)},{tx:[id],cfg:true});
  const lm=k?applyAllOffer(k):null;toast(lm?lm.msg:`${t.n||'התנועה'} ← ${nc?.name||''}`,!lm,lm?.act)});
document.addEventListener('click',e=>{
  const ok=e.target.closest('[data-rvok]');if(ok){const id=ok.closest('[data-rv]').dataset.rv;change(()=>{const t=S.tx.find(x=>x.id===id);if(t)clearRv(t)},{tx:[id]});return}
  const lk=e.target.closest('[data-rvlink]');if(lk){linkRepay(lk.closest('[data-rv]').dataset.rv,lk.dataset.rvlink,+lk.dataset.rvi);return}
  const mo=e.target.closest('[data-rvmore]');if(mo){ui.typeF='rv';ui.scope='all'}
});
ACT['rv-all']=()=>{const ids=rvList().map(t=>t.id);if(!ids.length)return;change(()=>ids.forEach(id=>clearRv(S.tx.find(t=>t.id===id))),{tx:ids});toast(`${ids.length} תנועות אושרו`,true)};

function renderRules(){
  const el=$('#rulesCard');if(!el)return;const q=(ui.ruleQ||'').toLowerCase();
  const cnt=new Map();TX().forEach(t=>{const k=mkey(t.n);if(k)cnt.set(k,(cnt.get(k)||0)+1)});
  const all=Object.entries(S.rules).filter(([k,c])=>cat(c)).sort((a,b)=>(cnt.get(b[0])||0)-(cnt.get(a[0])||0)||a[0].localeCompare(b[0],'he'));
  const list=all.filter(([k,c])=>!q||k.includes(q)||(cat(c)?.name||'').toLowerCase().includes(q)),lim=ui.ruleAll?list.length:30;
  const keepQ=document.activeElement?.id==='ruleQ';
  el.innerHTML=`<p class="hint">${all.length?all.length+' כללים. ':''}האפליקציה לומדת מכל תיקון שלך. כאן רואים, משנים ומוחקים. הכללים חלים על הוספה ידנית, על ייבוא ועל חיובים שנקלטים לבד מההודעות. ההתאמה לפי שתי המילים הראשונות בשם.</p>
<div class="ruleadd"><input class="field" id="ruleN" maxlength="60" placeholder="שם בית העסק, למשל: שופרסל דיל" aria-label="שם בית העסק"><select class="field" id="ruleC" aria-label="קטגוריה">${catOpts(exps().find(c=>/שונות/.test(c.name))?.id)}</select><button class="btn solid sm" data-act="rule-add">הוסף כלל</button></div>
${all.length>8?`<input class="field" type="search" id="ruleQ" placeholder="חיפוש בכללים" value="${esc(ui.ruleQ||'')}" style="margin:10px 0 4px" aria-label="חיפוש בכללים">`:''}
<div class="rules">${list.slice(0,lim).map(([k,c])=>`<div class="rr" data-rk="${esc(k)}"><span><b>${esc(k)}</b><small>${cnt.get(k)||0} תנועות</small></span><select class="field" data-rc aria-label="קטגוריה ל${esc(k)}">${catOpts(c)}</select><button class="icon" data-rdel aria-label="מחק כלל ${esc(k)}"><svg class="ic"><use href="#i-x"/></svg></button></div>`).join('')||'<p class="hint" style="margin:8px 0 0">עוד אין כללים. הם נוצרים כשאתה מתקן קטגוריה, או כאן.</p>'}</div>
${list.length>lim?`<button class="btn sm" data-act="rule-all" style="margin-top:10px">הצג את כל ${list.length}</button>`:''}`;
  if(keepQ){const r=$('#ruleQ');if(r){r.focus();r.setSelectionRange(r.value.length,r.value.length)}}
}
ACT['rule-add']=()=>{const n=$('#ruleN').value.trim(),c=$('#ruleC').value,k=mkey(n);if(!k){toast('כתוב שם של בית עסק');$('#ruleN').focus();return}
  change(()=>{S.rules[k]=c},{cfg:true});const lm=applyAllOffer(k);toast(lm?lm.msg:`נוסף כלל: ${k} ← ${cat(c)?.name}`,false,lm?.act)};
ACT['rule-all']=()=>{ui.ruleAll=true;renderRules()};
$('#rulesCard').addEventListener('input',e=>{if(e.target.id==='ruleQ'){ui.ruleQ=e.target.value;renderRules()}});
$('#rulesCard').addEventListener('change',e=>{const s=e.target.closest('[data-rc]');if(!s)return;const k=s.closest('[data-rk]').dataset.rk;change(()=>{S.rules[k]=s.value},{cfg:true});const lm=applyAllOffer(k);toast(lm?lm.msg:'הכלל עודכן',!lm,lm?.act)});
$('#rulesCard').addEventListener('click',e=>{const d=e.target.closest('[data-rdel]');if(!d)return;const k=d.closest('[data-rk]').dataset.rk;change(()=>{delete S.rules[k]},{cfg:true});toast(`הכלל "${k}" נמחק`,true)});

