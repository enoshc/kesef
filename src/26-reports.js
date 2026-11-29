/* ---------- reports ---------- */
function spendOf(m,cid){return cid?spent(m,cid):spendM(m)}
function shiftDay(ymd,n){const [y,m,d]=ymd.split('-').map(Number);const dt=new Date(y,m-1,d+n);return `${dt.getFullYear()}-${p2(dt.getMonth()+1)}-${p2(dt.getDate())}`}
function repBounds(){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(ui.repFrom||''))ui.repFrom=nowYm+'-01';
  if(!/^\d{4}-\d{2}-\d{2}$/.test(ui.repTo||''))ui.repTo=todayStr;
  return ui.repFrom<=ui.repTo?[ui.repFrom,ui.repTo]:[ui.repTo,ui.repFrom];
}
function repPresets(){
  const prev=shiftYm(nowYm,-1);
  return {month:[nowYm+'-01',todayStr],prev:[prev+'-01',prev+'-'+p2(daysIn(prev))],d30:[shiftDay(todayStr,-29),todayStr],d90:[shiftDay(todayStr,-89),todayStr],year:[T0.getFullYear()+'-01-01',todayStr]};
}
function periodCard(){
  const [a,b]=repBounds(),dd=d=>d.split('-').reverse().join('/'),days=Math.round((new Date(b)-new Date(a))/864e5)+1;
  const by=new Map();let total=0,n=0;
  TX().filter(t=>t.d>=a&&t.d<=b).forEach(t=>{const v=expA(t);if(!v)return;total+=v;n++;const c=cat(t.c),id=c?.id||'';const o=by.get(id)||{name:c?.name||'ללא קטגוריה',color:col(c),s:0};o.s+=v;by.set(id,o)});
  const rows=[...by.values()].filter(r=>Math.abs(r.s)>=.5).sort((x,y)=>y.s-x.s);
  const pre=repPresets(),on=k=>pre[k][0]===ui.repFrom&&pre[k][1]===ui.repTo;
  return `<div class="card span2"><h2>סיכום הוצאות לתקופה</h2>
<p class="hint">בוחרים מתאריך עד תאריך. זיכויים מקטינים את הסכום. חיסכון, השקעות והעברות בין חשבונות לא נכללים.</p>
<div class="row2"><label>מתאריך<input class="field" id="repFrom" type="date" value="${esc(ui.repFrom)}"></label><label>עד תאריך<input class="field" id="repTo" type="date" value="${esc(ui.repTo)}"></label></div>
<div class="seg" id="repQuick" style="margin-top:10px;flex-wrap:wrap">${[['month','החודש'],['prev','חודש קודם'],['d30','30 יום'],['d90','90 יום'],['year','השנה']].map(([k,l])=>`<button type="button" data-rep="${k}" aria-pressed="${on(k)}">${l}</button>`).join('')}</div>
<p class="fcbig" style="margin-top:12px">${esc(fmt(total))}</p>
<p class="hint">${n?`${n} תנועות · `:''}${esc(dd(a))} עד ${esc(dd(b))} · ${days} ימים${n&&days?` · בממוצע ${esc(fmt(total/days))} ליום`:''}</p>
${rows.map(r=>`<div class="trow"><span><i class="sw" style="background:${r.color}"></i> ${esc(r.name)}</span><b>${esc(fmt(r.s))}</b></div>`).join('')||'<p class="hint" style="margin:0">אין הוצאות בתקופה הזו.</p>'}
</div>`;
}
function insightsCard(){
  const cur=ui.cur,inc=tot(cur,'inc'),exp=spendM(cur),net=inc-exp;
  const prev=shiftYm(cur,-1),pexp=spendM(prev);
  const tips=[];
  if(inc&&exp)tips.push(`הוצאת ${Math.round(exp/inc*100)}% מההכנסות החודש.`);
  if(pexp&&exp)tips.push(exp>pexp?`הוצאות גבוהות ב-${Math.round((exp-pexp)/pexp*100)}% מהחודש הקודם.`:`הוצאות נמוכות ב-${Math.round((pexp-exp)/pexp*100)}% מהחודש הקודם.`);
  if(net<0)tips.push('חרגת מההכנסות החודש.');
  else if(net>0)tips.push(`נשאר עודף של ${fmt(net)}.`);
  return tips.length?`<div class="card span2"><h2>תובנות קצרות</h2><ul class="hint" style="margin:0;padding-inline-start:18px">${tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`:'';
}
function renderReports(){
  const cur=ui.cur,prev=[1,2,3].map(k=>shiftYm(cur,-k)).filter(m=>inM(m).length),ly=shiftYm(cur,-12),hasLy=inM(ly).length>0,mn=MN[mIdx(cur)];
  const avg=(f)=>prev.length?prev.reduce((s,m)=>s+f(m),0)/prev.length:0;
  const rows=exps().map(c=>({c,now:spendOf(cur,c.id),av:avg(m=>spendOf(m,c.id)),ly:hasLy?spendOf(ly,c.id):null})).filter(r=>r.now||r.av||r.ly).sort((a,b)=>b.now-a.now);
  const tNow=spendOf(cur),tAv=avg(m=>spendOf(m)),tLy=hasLy?spendOf(ly):null;
  const pc=(a,b)=>b?Math.round((a-b)/b*100):null;
  const ins=[];
  if(prev.length&&tAv){const p=pc(tNow,tAv);ins.push([p>0?'up':'down',p>0?'↑':'↓',`ב${mn} הוצאתם ${fmt(tNow)}, ${Math.abs(p)}% ${p>0?'יותר':'פחות'} מהממוצע של ${prev.length===1?'החודש הקודם':`${prev.length} החודשים הקודמים`} (${fmt(tAv)}).${cur===nowYm?' החודש עוד לא נגמר.':''}`])}
  rows.filter(r=>r.av>=200&&r.now>r.av*1.3&&r.now-r.av>=100).sort((a,b)=>(b.now-b.av)-(a.now-a.av)).slice(0,3).forEach(r=>ins.push(['up','↑',`על ${r.c.name} הוצאתם ${fmt(r.now)}, ${pc(r.now,r.av)}% יותר מהרגיל (${fmt(r.av)} בממוצע).`]));
  rows.filter(r=>r.av>=200&&r.now<r.av*.7&&cur!==nowYm).sort((a,b)=>(b.av-b.now)-(a.av-a.now)).slice(0,2).forEach(r=>ins.push(['down','↓',`על ${r.c.name} הוצאתם ${fmt(r.now)}, ${Math.abs(pc(r.now,r.av))}% פחות מהרגיל.`]));
  if(tLy){const p=pc(tNow,tLy);ins.push([p>0?'up':'down',p>0?'↑':'↓',`לעומת ${mn} שנה שעברה (${fmt(tLy)}): ${Math.abs(p)}% ${p>0?'יותר':'פחות'}.`])}
  const big=inM(cur).filter(t=>expA(t)>0).sort((a,b)=>b.a-a.a)[0];if(big)ins.push(['','₪',`ההוצאה הגדולה החודש: ${big.n||cat(big.c)?.name} ב־${fmt(big.a)}.`]);
  const inc=tot(cur,'inc');if(inc)ins.push(['','%',`חסכתם ${Math.max(0,Math.round((inc-tNow)/inc*100))}% מההכנסות החודש.`]);
  const months=[...Array(12)].map((_,i)=>shiftYm(cur,i-11)),mx=Math.max(1,...months.map(m=>Math.max(tot(m,'inc'),spendOf(m))));
  const tagMap=new Map();TX().forEach(t=>(t.tags||[]).forEach(g=>{const o=tagMap.get(g)||{n:0,s:0,from:t.d,to:t.d};o.n++;o.s+=expA(t);if(t.d<o.from)o.from=t.d;if(t.d>o.to)o.to=t.d;tagMap.set(g,o)}));
  const tags=[...tagMap].sort((a,b)=>b[1].s-a[1].s);
  const y0=shiftYm(cur,-11),mer=new Map();TX().filter(t=>kd(t)==='exp'&&t.d.slice(0,7)>=y0&&t.d.slice(0,7)<=cur).forEach(t=>{const k=mkey(t.n)||'ללא תיאור';const o=mer.get(k)||{n:t.n,s:0,c:0};o.s+=expA(t);if(t.t==='exp')o.c++;mer.set(k,o)});
  const tops=[...mer.values()].filter(o=>o.s>0).sort((a,b)=>b.s-a.s).slice(0,10);
  const dd=d=>d.split('-').reverse().join('/');
  const chg=(a,b)=>{const p=pc(a,b);return p===null||!b?'':`<span class="${p>0?'up':'down'}">${p>0?'+':''}${p}%</span>`};
  $('#repBody').innerHTML=`
${periodCard()}
<div class="card"><h2>תובנות על ${esc(mn)}</h2>${ins.length?`<ul class="ins">${ins.map(i=>`<li class="${i[0]}"><i>${i[1]}</i><span>${esc(i[2])}</span></li>`).join('')}</ul>`:'<p class="hint" style="margin:0">צריך לפחות חודש קודם עם נתונים כדי להשוות.</p>'}</div>
<div class="card"><h2>12 חודשים</h2><div class="legend"><span><i class="sw" style="background:var(--inc)"></i>הכנסות</span><span><i class="sw" style="background:var(--ink)"></i>הוצאות</span></div>
${months.map(m=>{const i=tot(m,'inc'),e=spendOf(m),n=i-e;return `<div class="mrow2${m===cur?' cur':''}"><span>${MS[mIdx(m)]} ${m.slice(2,4)}</span><span class="bars"><b style="width:${(i/mx*100).toFixed(1)}%;background:var(--inc)"></b><b style="width:${(e/mx*100).toFixed(1)}%;background:var(--ink)"></b></span><span class="net" style="color:${n>=0?'var(--inc)':'var(--over)'}">${i||e?(n>0?'+':'')+esc(fmtK(n)):''}</span></div>`}).join('')}
<p class="hint" style="margin:8px 0 0">בלי העברות לחיסכון והשקעות.</p></div>
<div class="card span2"><h2>השוואה לפי קטגוריה</h2><div class="sheet"><div class="scroll"><table class="rtab"><thead><tr><th>קטגוריה</th><th class="num">${esc(MS[mIdx(cur)])}</th><th class="num">ממוצע ${prev.length||''} ח׳</th><th class="num">שינוי</th>${hasLy?`<th class="num">אשתקד</th>`:''}</tr></thead><tbody>
${rows.map(r=>`<tr><td><i class="sw" style="background:${col(r.c)}"></i> ${esc(r.c.name)}</td><td class="num">${esc(fmt(r.now))}</td><td class="num">${prev.length?esc(fmt(r.av)):''}</td><td class="num">${chg(r.now,r.av)}</td>${hasLy?`<td class="num">${esc(fmt(r.ly))}</td>`:''}</tr>`).join('')}
<tr><td><b>סה״כ בלי חיסכון</b></td><td class="num"><b>${esc(fmt(tNow))}</b></td><td class="num">${prev.length?esc(fmt(tAv)):''}</td><td class="num">${chg(tNow,tAv)}</td>${hasLy?`<td class="num">${esc(fmt(tLy))}</td>`:''}</tr></tbody></table></div></div></div>
<div class="card"><div class="ch"><h2>לפי תגיות</h2><button class="btn sm" data-act="bulktag"><svg class="ic"><use href="#i-tag"/></svg>תיוג לפי תאריכים</button></div>
${tags.length?tags.map(([g,o])=>`<a class="trow" href="#tx" data-tag="${esc(g)}" style="color:inherit;text-decoration:none"><span><b>#${esc(g)}</b><small>${o.n} תנועות, ${esc(dd(o.from))} עד ${esc(dd(o.to))}</small></span><b>${esc(fmt(o.s))}</b></a>`).join(''):'<p class="hint" style="margin:0">עוד אין תגיות. תייגו הוצאות של טיול או פרויקט, ותראו כאן כמה עלה הכול יחד.</p>'}</div>
<div class="card"><h2>איפה הוצאתם הכי הרבה</h2><p class="hint">12 החודשים האחרונים, לפי עסק, אחרי זיכויים.</p>
${tops.map(o=>`<div class="trow"><span>${esc(o.n.slice(0,40))}<small>${o.c} פעמים</small></span><b>${esc(fmt(o.s))}</b></div>`).join('')||'<p class="hint" style="margin:0">אין נתונים.</p>'}</div>
${extraCards()}`;
  hydrate($('#repBody'));
}
$('#repBody').addEventListener('change',e=>{
  if(e.target.id!=='repFrom'&&e.target.id!=='repTo')return;
  const v=e.target.value;if(!/^\d{4}-\d{2}-\d{2}$/.test(v))return;
  if(e.target.id==='repFrom')ui.repFrom=v;else ui.repTo=v;renderReports();
});
$('#repBody').addEventListener('click',e=>{const q=e.target.closest('[data-rep]');if(q){const p=repPresets()[q.dataset.rep];if(p){ui.repFrom=p[0];ui.repTo=p[1];renderReports()}return}const a=e.target.closest('[data-tag]');if(a){ui.tagF=a.dataset.tag;ui.scope='all'}});

