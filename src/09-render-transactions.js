/* ---------- render: transactions ---------- */
function dayLabel(d){const [y,m,dd]=d.split('-').map(Number);const dt=new Date(y,m-1,dd);const t=new Date(T0.getFullYear(),T0.getMonth(),T0.getDate());const diff=Math.round((t-dt)/864e5);
  const base=`${DN[dt.getDay()]}, ${dd} ב${MN[m-1]}${y!==T0.getFullYear()?' '+y:''}`;return diff===0?'היום, '+base:diff===1?'אתמול, '+base:base}
function txBadges(t){const x=t.x||{},k=kd(t),b=[];if(x.rv)b.push('<span class="bdg rv">לבדיקה</span>');if(isRef(t))b.push(`<span class="bdg ref">${k==='sav'?'משיכה':'זיכוי'}</span>`);if(k==='int')b.push('<span class="bdg int">לא נספר</span>');
  if(x.sp?.length){const o=x.sp.filter(p=>!p.ok).reduce((s,p)=>s+p.a,0);b.push(o?`<span class="bdg sp">מגיע לך ${esc(fmt(o))}</span>`:'<span class="bdg ok">החזירו לך</span>')}
  if(x.lk)b.push('<span class="bdg ok">החזר מחבר</span>');if(x.in)b.push(`<span class="bdg">תשלום ${x.in.i}/${x.in.n}</span>`);return b.join('')}
function amtHtml(t){const k=kd(t);if(k==='int')return `<span class="ta int">${t.t==='inc'?'⇠':'⇢'} ${fmt(t.a)}</span>`;if(isRef(t))return `<span class="ta ref">+${fmt(t.a)}</span>`;const inc=incA(t)>0;return `<span class="ta${inc?' inc':''}">${inc?'+':''}${fmt(t.a)}</span>`}
function txRow(t,withDate){const c=cat(t.c);
  const sub=(c?.name||'ללא קטגוריה')+(withDate?', '+t.d.slice(8)+'/'+t.d.slice(5,7):'');
  return `<button class="txr" data-open="${esc(t.id)}"><span class="tav" style="--c:${col(c)}">${esc((c?.name||'?').slice(0,1))}</span><span class="tm"><b>${esc(t.n||c?.name||'ללא תיאור')}</b><small>${esc(sub)}${txBadges(t)}</small>${t.note?`<small class="tnote"><svg class="ic"><use href="#i-note"/></svg>${esc(t.note)}</small>`:''}${t.tags?.length?`<small class="tglist">${t.tags.map(g=>`<span class="tg">#${esc(g)}</span>`).join('')}</small>`:''}</span>${amtHtml(t)}</button>`}
function catOpts(sel){const o=c=>`<option value="${esc(c.id)}"${c.id===sel?' selected':''}>${esc(c.name)}</option>`,it=ints();return `<optgroup label="הוצאות">${exps().map(o).join('')}</optgroup><optgroup label="הכנסות">${incs().map(o).join('')}</optgroup>${it.length?`<optgroup label="העברות בין החשבונות שלך">${it.map(o).join('')}</optgroup>`:''}`}
const TF={exp:t=>(kd(t)==='exp'||kd(t)==='sav')&&t.t==='exp',inc:t=>kd(t)==='inc',ref:isRef,int:t=>kd(t)==='int',rv:t=>!!t.x?.rv,sp:t=>!!(t.x?.sp?.length||t.x?.lk)};
const TFL={all:'הכול',exp:'הוצאות',inc:'הכנסות',ref:'זיכויים',int:'העברות פנימיות',rv:'לבדיקה',sp:'חלוקה עם חברים'};
function currentList(){
  let l=ui.scope==='month'?inM(ui.cur):TX();
  if(ui.typeF!=='all'&&TF[ui.typeF])l=l.filter(TF[ui.typeF]);
  if(ui.catF)l=l.filter(t=>t.c===ui.catF);
  if(ui.tagF)l=l.filter(t=>(t.tags||[]).includes(ui.tagF));
  if(ui.q){const k=ui.q.toLowerCase();l=l.filter(t=>(t.n||'').toLowerCase().includes(k)||(t.note||'').toLowerCase().includes(k)||(t.tags||[]).some(g=>g.toLowerCase().includes(k))||(cat(t.c)?.name||'').toLowerCase().includes(k)||String(t.a).includes(k))}
  const val=t=>ui.sortK==='a'?(incA(t)>0||isRef(t)?1:-1)*(+t.a||0):ui.sortK==='c'?(cat(t.c)?.name||''):ui.sortK==='n'?(t.n||''):t.d;
  return l.sort((a,b)=>{const x=val(a),z=val(b);return ((x<z?-1:x>z?1:0)*ui.sortD)||(a.d<b.d?1:a.d>b.d?-1:0)});
}
function setSeg(el,v){$$('button',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))}
function renderTx(){
  const ntx=$('#noteTx');
  if(ntx){
    ntx.hidden=!sample;
    if(sample) ntx.innerHTML=`<span>אלה נתוני דוגמה. כל שינוי יישמר.</span><button class="btn sm" data-act="fresh">התחל מאפס</button>`;
  }
  $('#catF').innerHTML='<option value="">כל הקטגוריות</option>'+catOpts(ui.catF);
  const at=allTags();if(ui.tagF&&!at.includes(ui.tagF))ui.tagF='';$('#tagFL').hidden=!at.length;$('#tagF').innerHTML='<option value="">כל התגיות</option>'+at.map(g=>`<option value="${esc(g)}"${g===ui.tagF?' selected':''}>#${esc(g)}</option>`).join('');
  setSeg($('#typeF'),ui.typeF);setSeg($('#scope'),ui.scope);setSeg($('#modeSeg'),ui.mode);renderFilt();
  const l=currentList();
  const ti=sumBy(l,incA),te=sumBy(l,expA),tsv=sumBy(l,savA),tin=l.filter(t=>kd(t)==='int').length;
  $('#tsum').textContent=ui.typeF==='ref'?`${l.length} זיכויים ומשיכות · חזרו ${fmt(sumBy(l,t=>t.a))}`:ui.typeF==='int'?`${l.length} העברות בין החשבונות שלך · יצאו ${fmt(sumBy(l.filter(t=>t.t==='exp'),t=>t.a))}, נכנסו ${fmt(sumBy(l.filter(t=>t.t==='inc'),t=>t.a))} · לא נספרות`:`${l.length} תנועות · הכנסות ${fmt(ti)} · הוצאות ${fmt(te)}${tsv?` · חיסכון ${fmt(tsv)}`:''}${tin?` · ${tin} העברות פנימיות שלא נספרות`:''}`;
  const grid=ui.mode==='grid';$('#txGrid').hidden=!grid;$('#txList').hidden=grid;$('#addRow').hidden=!grid;
  if(!grid){
    const by=new Map();l.slice().sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0).forEach(t=>{if(!by.has(t.d))by.set(t.d,[]);by.get(t.d).push(t)});
    $('#txList').innerHTML=l.length?[...by].map(([d,ts])=>{const net=ts.reduce((s,t)=>s+incA(t)-expA(t)-savA(t),0);return `<div class="day"><div class="dayh"><span>${esc(dayLabel(d))}</span><span>${net>0?'+':''}${fmt(net)}</span></div><div class="dayl">${ts.map(t=>txRow(t)).join('')}</div></div>`}).join(''):`<div class="card empty">${TX().length?'אין תנועות שמתאימות לסינון.':'עוד אין תנועות. לחץ על + כדי להוסיף, או ייבא מאקסל.'}</div>`;
    hydrate($('#txList'));return;
  }
  $$('#tbl th[data-s]').forEach(th=>{const b=$('button',th);b.textContent=b.textContent.replace(/ [↑↓]$/,'');if(th.dataset.s===ui.sortK){th.setAttribute('aria-sort',ui.sortD>0?'ascending':'descending');b.textContent+=ui.sortD>0?' ↑':' ↓'}else th.removeAttribute('aria-sort')});
  $('#tb').innerHTML=l.length?l.map(t=>{const c=cat(t.c);return `<tr data-id="${esc(t.id)}">
<td class="dt"><input type="date" data-f="d" value="${esc(t.d)}" aria-label="תאריך"></td>
<td class="nt"><input data-f="n" value="${esc(t.n)}" maxlength="120" placeholder="תיאור" aria-label="תיאור"></td>
<td class="ct" style="border-inline-start-color:${col(c)}"><select data-f="c" aria-label="קטגוריה">${catOpts(t.c)}</select></td>
<td class="amt ${incA(t)>0?'inc':isRef(t)?'ref':kd(t)==='int'?'int':''}"><input type="number" inputmode="decimal" min="0" step="0.01" data-f="a" value="${+t.a||0}" aria-label="סכום"></td>
<td class="nto"><input data-f="note" value="${esc(t.note||'')}" maxlength="500" placeholder="הערה" aria-label="הערה"></td>
<td class="x px"><button class="mini" data-open="${esc(t.id)}" aria-label="פרטים"><svg class="ic"><use href="#i-note"/></svg></button></td>
<td class="x"><button data-del aria-label="מחק שורה"><svg class="ic"><use href="#i-x"/></svg></button></td></tr>`}).join(''):`<tr><td colspan="7" class="empty">${TX().length?'אין תנועות שמתאימות לסינון.':'עוד אין תנועות.'}</td></tr>`;
  hydrate($('#tb'));
}

