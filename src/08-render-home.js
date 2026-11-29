/* ---------- render: home ---------- */
function renderHome(){
  const cur=ui.cur,pm=shiftYm(cur,-1),inc=tot(cur,'inc'),exp=tot(cur,'exp'),net=inc-exp,pi=tot(pm,'inc');
  const mn=MN[mIdx(cur)],spend=spendM(cur),pspend=spendM(pm);
  const g=goalOf(cur),flow=savFlow(cur),sv=flow.net,left=Math.max(0,inc-exp),miss=Math.max(0,g-sv),free=Math.max(0,left-miss);
  if(g&&(inc||exp||sv)){
    $('#big').textContent=sv+0.5>=g?`היעד הושלם${sv>g+0.5?`, ועוד ${fmt(sv-g)}`:''} ב${mn}`:`חסרים ${fmt(miss)} ליעד החיסכון`;
    const bits=[];
    if(flow.inn||flow.out)bits.push(`הופקדו ${fmt(flow.inn)}`+(flow.out?`, נמשכו ${fmt(flow.out)}`:''));
    if(inc)bits.push(sv+0.5>=g?`נשארו ${fmt(left)} להוצאות`:`אם תעביר את החסר, נשארים ${fmt(free)} להוצאות`);
    $('#sub').textContent=bits.length?bits.join('. ')+'.':`היעד החודש ${fmt(g)}.`;
  }else{
    $('#big').textContent=!inc&&!exp?`עוד אין תנועות ב${mn}`:net>=0?`נשארו לך ${fmt(net)} ב${mn}`:`חרגת ב־${fmt(-net)} ב${mn}`;
    let top=null,tv=0;exps().filter(c=>!c.sav).forEach(c=>{const v=spent(cur,c.id);if(v>tv){tv=v;top=c}});
    $('#sub').textContent=inc?`הוצאת ${Math.round(spend/inc*100)}% מההכנסות${top?`, והכי הרבה הלך על ${top.name}`:''}.`:exp?`הוצאת ${fmt(exp)} ועוד לא נרשמה הכנסה החודש.`:'הוסף משכורת או הוצאה ראשונה כדי להתחיל.';
  }
  const ch=(a,b)=>b?`${a>=b?'↑':'↓'} ${Math.abs(Math.round((a-b)/b*100))}% מהחודש הקודם`:'אין נתון לחודש הקודם';
  const f=[['הכנסות',fmt(inc),ch(inc,pi)],['הוצאות',fmt(spend),ch(spend,pspend)]];
  $('#figs').innerHTML=f.map(x=>`<div><span>${esc(x[0])}</span><b>${esc(x[1])}</b><small>${esc(x[2])}</small></div>`).join('');
  const note=$('#noteHome');
  if(note){
    note.hidden=!sample;
    if(sample){
      note.innerHTML=`<div class="onb">
        <b>ברוך הבא לכסף שלי</b>
        <span>אלה נתוני דוגמה. אפשר לערוך אותם, או להתחיל מאפס עם הפעולות הבאות:</span>
        <div class="onb-acts">
          <button class="btn sm" data-act="set-name">הגדר שם</button>
          <button class="btn sm" data-act="set-goal">קבע יעד חיסכון</button>
          <button class="btn sm" data-act="add-salary">הוסף משכורת</button>
          <button class="btn sm" data-act="fresh">התחל טבלה ריקה</button>
        </div>
      </div>`;
    }
  }
  $('#hName').textContent=S.profile.name;
  renderIbBan();
  renderHomeMsg();renderHomeAlbum();renderForecast();renderInbox();renderCardHome();
  renderAlerts();renderGoal();renderCats();drawChart();
  const rec=inM(cur).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:0).slice(0,4);
  $('#recent').innerHTML=rec.length?`<div class="dayl">${rec.map(t=>txRow(t,true)).join('')}</div>`:'<p class="empty">אין תנועות בחודש הזה.<br><small>לחץ על + כדי להוסיף ראשונה</small></p>';
  hydrate($('#recent'));
}
function renderIbBan(){
  const el=$('#ibBan');if(!el)return;
  const ib=S.ib;
  el.hidden=!ib;
  if(!ib)return;
  el.href='#bank';delete el.dataset.sopen;
  const when=ib.d?ib.d.slice(8)+'/'+ib.d.slice(5,7):'';
  const pct=portShown()&&isFinite(ib.pct)?`<small class="${ib.pct>0?'up':ib.pct<0?'dn':''}">${esc(fmtPct(ib.pct))}${when?' · '+esc(when):''}</small>`:`<small class="k">${when?esc(when):'שווי סגירה'}</small>`;
  el.innerHTML=`<span><small class="k">אינטראקטיב</small><b>${portPeek(portNum(ib))}</b></span>${pct}`;
}
let showAllAlerts=false;
function renderAlerts(){
  const out=[],cur=ui.cur,inc=tot(cur,'inc'),exp=tot(cur,'exp'),ap=AP();
  if(inc&&exp>inc)out.push(['over','ההוצאות עברו את ההכנסות',`הוצאת ${fmt(exp-inc)} יותר ממה שנכנס החודש.`]);
  exps().filter(c=>!c.sav).map(c=>({c,b:budgetOf(cur,c),s:spent(cur,c.id)})).filter(r=>r.b&&r.s/r.b>=ap/100).sort((a,b)=>b.s/b.b-a.s/a.b).forEach(r=>{
    const p=Math.round(r.s/r.b*100);
    out.push(r.s>r.b+.5?['over',`${r.c.name}: חריגה של ${fmt(r.s-r.b)}`,`הוצאת ${p}% מהתקציב (${fmt(r.s)} מתוך ${fmt(r.b)}).`]:['warn',`${r.c.name}: ניצלת ${p}% מהתקציב`,`נשארו ${fmt(r.b-r.s)} עד סוף החודש.`]);
  });
  const g=goalOf(cur),sv=savFlow(cur).net;
  if(g&&sv+0.5<g&&cur===nowYm)out.push(['warn',`חסרים ${fmt(g-sv)} ליעד החיסכון`,`הופקדו ${fmt(savFlow(cur).inn)} מתוך ${fmt(g)} החודש.`]);
  if(!salary(cur)&&inM(cur).length&&!budFix())out.push(['warn','עוד לא נרשמה משכורת החודש','בלי משכורת אין תקציב לקטגוריות, אז אין גם התראות חריגה.']);
  if(cur===nowYm){const cf=cardForecast();if(cf&&cf.low)out.unshift(['over',`צפוי חוסר בבנק ב־${ddm(cf.d)}`,`חיוב הכרטיס (${fmt(cf.a)}) ישאיר בערך ${fmt(cf.after)}. כדאי להעביר כסף לפני.`]);
    subs().filter(s=>s.isNew||s.chg>0).slice(0,3).forEach(s=>out.push(['warn',s.isNew?`מנוי חדש: ${s.n.slice(0,30)}`:`${s.n.slice(0,30)} התייקר`,s.isNew?`${fmt(s.a)} ${s.yearly?'בשנה':'בחודש'}. אם זה לא שלך, כדאי לבדוק.`:`מ־${fmt(s.prev)} ל־${fmt(s.a)}.`]));
    const ow=sumBy(owed(),o=>o.a);if(ow>0)out.push(['warn',`מגיעים לך ${fmt(ow)} מחברים`,'פירוט ב"דוחות", בכרטיס "מי חייב לי".'])}
  const list=out.length?out:[['ok','הכול בתוך התקציב','אף קטגוריה לא קרובה לחריגה החודש.']];
  const view=showAllAlerts?list:list.slice(0,2);
  const rest=list.length-view.length;
  $('#alList').innerHTML=view.map(a=>`<li class="${a[0]}"><div><b>${esc(a[1])}</b><small>${esc(a[2])}</small></div></li>`).join('')+(rest?`<li class="more"><button type="button" class="lnk2" id="alMore" aria-expanded="false">עוד ${rest} התראות</button></li>`:'');
}
$('#alList').addEventListener('click',e=>{if(!e.target.closest('#alMore'))return;showAllAlerts=true;renderAlerts()});
function renderGoal(){
  const cur=ui.cur,g=goalOf(cur),flow=savFlow(cur),sv=flow.net,left=Math.max(0,tot(cur,'inc')-tot(cur,'exp')),mn=MN[mIdx(cur)];
  $('#gSaved').textContent=fmt(sv);$('#gOf').textContent=g?`מתוך יעד של ${fmt(g)} ב${mn}`:'לא הוגדר יעד';
  const pct=g?Math.min(100,Math.max(0,sv)/g*100):0,miss=Math.max(0,g-sv),pot=g?Math.min(miss,left)/g*100:0;
  $('#gBar').style.width=pct.toFixed(1)+'%';const gp=$('#gPot');gp.style.insetInlineStart=pct.toFixed(1)+'%';gp.style.width=pot.toFixed(1)+'%';
  $('#gTr').setAttribute('aria-label',`${Math.round(pct)}% מהיעד`);
  $('#gFlow').textContent=(flow.inn||flow.out)?`הופקדו ${fmt(flow.inn)}${flow.out?` · נמשכו ${fmt(flow.out)} · נטו ${fmt(sv)}`:''}`:'';
  $('#gNote').textContent=!g?'היעד הוא התקציב של קטגוריית החיסכון. קבע אותו בעוגה או בהגדרות.':!miss?`עמדת ביעד${sv>g+0.5?` ואף עברת אותו ב־${fmt(sv-g)}`:''}.`:left+0.5>=miss?`חסרים ${fmt(miss)}. היתרה שלך החודש (${fmt(left)}) מכסה את זה.`:left>0?`חסרים ${fmt(miss)}. גם אם תעביר את כל היתרה (${fmt(left)}) עוד יחסרו ${fmt(miss-left)}.`:`חסרים ${fmt(miss)}, ואין כרגע יתרה פנויה החודש.`;
  const move=Math.round(Math.min(miss,left));
  const btn=$('#gSave');btn.hidden=!(g&&miss>0.5&&left>0.5&&cur===nowYm);if(!btn.hidden)btn.textContent=`רשמתי העברה של ${fmt(move)}`;
  $('#gHist').innerHTML=[0,1,2,3,4,5].map(i=>{const k=shiftYm(cur,i-5),s2=savFlow(k).net,g2=goalOf(k),ok=g2&&s2+0.5>=g2;return `<div class="${ok?'ok':''}${k===cur?' now':''}" title="${esc(MN[mIdx(k)]+': '+fmt(s2)+(g2?' מתוך '+fmt(g2):''))}"><span></span>${MS[mIdx(k)]}</div>`}).join('');
}
$('#gSave').addEventListener('click',()=>{
  const c=savCat();if(!c){toast('אין קטגוריית חיסכון. סמן אחת כ«חיסכון והשקעות».');return}
  const g=goalOf(nowYm),flow=savFlow(nowYm),miss=Math.max(0,g-flow.net),left=Math.max(0,tot(nowYm,'inc')-tot(nowYm,'exp'));
  const a=Math.round(Math.min(miss,left)*100)/100;
  if(!(a>0)){toast('אין סכום פנוי להעברה החודש');return}
  const id=rid();
  change(()=>{S.tx.push({id,d:todayStr,t:'exp',a,c:c.id,n:'העברה לחיסכון',img:'',u:0})},{tx:[id]});
  toast(`נרשמה העברה של ${fmt(a)} ל${c.name}`,true);
});
function renderCats(){paintPie('home')}
let pieMode='plan',pieSel='';
function donutD(a0,a1){
  const cx=100,cy=100,ro=76,ri=48,tau=Math.PI*2,sw=a1-a0;
  if(sw>=tau-.001)return {d:`M ${cx+ro} ${cy} A ${ro} ${ro} 0 1 1 ${cx-ro} ${cy} A ${ro} ${ro} 0 1 1 ${cx+ro} ${cy} M ${cx+ri} ${cy} A ${ri} ${ri} 0 1 0 ${cx-ri} ${cy} A ${ri} ${ri} 0 1 0 ${cx+ri} ${cy}`,even:true};
  const pt=(r,a)=>[cx+Math.cos(a)*r,cy+Math.sin(a)*r],large=sw>Math.PI?1:0;
  const [x0,y0]=pt(ro,a0),[x1,y1]=pt(ro,a1),[x2,y2]=pt(ri,a1),[x3,y3]=pt(ri,a0);
  return {d:`M ${x0.toFixed(2)} ${y0.toFixed(2)} A ${ro} ${ro} 0 ${large} 1 ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)} A ${ri} ${ri} 0 ${large} 0 ${x3.toFixed(2)} ${y3.toFixed(2)} Z`,even:false};
}
function pieParts(mode,limit){
  const fix=budFix(),sal=salary(ui.cur);
  let rows=exps().map(c=>{const pct=+c.pct||0,plan=budgetOf(ui.cur,c),got=Math.max(0,spent(ui.cur,c.id)),v=mode==='plan'?(fix||sal?plan:pct):got;
    return {id:c.id,name:c.name,color:col(c),plan,got,pct,v,free:false,more:false}}).filter(r=>r.v>0.5);
  if(mode==='plan'){
    if(fix){const used=exps().reduce((s,c)=>s+budgetOf(ui.cur,c),0),freeN=sal>used+.5?sal-used:0;
      if(freeN>0.5)rows.push({id:'free',name:'נשאר חופשי',color:'#c4b6a4',plan:freeN,got:0,pct:0,v:freeN,free:true,more:false})}
    else{const free=Math.max(0,100-exps().reduce((s,c)=>s+(+c.pct||0),0));
      if(free>0.5)rows.push({id:'free',name:'נשאר חופשי',color:'#c4b6a4',plan:sal*free/100,got:0,pct:free,v:sal?sal*free/100:free,free:true,more:false})}
  }
  rows.sort((a,b)=>(a.free?1:0)-(b.free?1:0)||b.v-a.v);
  if(limit&&rows.filter(r=>!r.free).length>limit){const real=rows.filter(r=>!r.free),head=real.slice(0,limit-1),rest=real.slice(limit-1);
    head.push({id:'more',name:`עוד ${rest.length}`,color:'#8d8274',plan:rest.reduce((s,r)=>s+r.plan,0),got:rest.reduce((s,r)=>s+r.got,0),pct:0,v:rest.reduce((s,r)=>s+r.v,0),free:false,more:true});rows=head}
  return {rows,sum:rows.reduce((s,r)=>s+r.v,0)||1,sal};
}
function paintPie(kind){
  const home=kind==='home',svg=$(home?'#homePie':'#budPie'),cen=$(home?'#homePieCen':'#budPieCen'),list=$(home?'#homePieList':'#budPieList');
  if(!svg||!cen||!list)return;
  const fix=budFix(),mode=home?'spent':pieMode,{rows,sum,sal}=pieParts(mode,home?6:0);
  if(home){$('#catHint').textContent=rows.length?'לוחצים על פלח או על שם, ורואים כמה יצא מול התקציב.':'עוד אין הוצאות בחודש הזה.'}
  else{$('#pieHint').textContent=!rows.length?(fix?'כתוב כמה אתה מקדיש לכל קטגוריה, והעוגה תתחלק לפי זה.':'קבעו אחוז לכל קטגוריה למטה, והעוגה תתחלק לפי המשכורת.'):mode==='plan'?(fix?'כל פלח הוא הסכום שקבעת לחודש. לחיצה מראה כמה נשאר.':sal?'כל פלח הוא חלק מהמשכורת. לחיצה מראה כמה נשאר.':'אין משכורת החודש, אז הגודל הוא לפי האחוז שקבעת.'):'כל פלח הוא מה שיצא בפועל. חריגה כתובה ליד השם, לא רק בצבע.'}
  if(!rows.length){svg.innerHTML='';cen.innerHTML='<b>—</b><span>אין נתונים</span>';list.innerHTML=`<li class="empty">${home?'אין הוצאות בחודש הזה.':'אין עדיין חלוקה.'}</li>`;return}
  let ang=-Math.PI/2;const gap=rows.length>1?.04:0;
  const parts=rows.map(r=>{const sw=r.v/sum*Math.PI*2,a0=ang+(rows.length>1?gap/2:0),a1=ang+sw-(rows.length>1?gap/2:0);ang+=sw;return {...r,a0,a1:Math.max(a0+.01,a1)}});
  svg.innerHTML=parts.map(p=>{const mid=(p.a0+p.a1)/2,pull=p.id===pieSel?8:0,dx=(Math.cos(mid)*pull).toFixed(2),dy=(Math.sin(mid)*pull).toFixed(2),sh=donutD(p.a0,p.a1);
    return `<path d="${sh.d}" fill="${p.color}" ${sh.even?'fill-rule="evenodd"':''} data-pie="${esc(p.id)}" data-home="${home?1:0}" class="${p.id===pieSel?'on':''}" style="transform:translate(${dx}px,${dy}px)"><title>${esc(p.name)} ${esc(fmt(p.v))}</title></path>`}).join('');
  const picked=parts.find(p=>p.id===pieSel);
  if(picked)cen.innerHTML=`<b>${esc(fmt(mode==='plan'&&picked.plan?picked.plan:picked.v))}</b><span>${esc(picked.name)}</span>`;
  else{const planPct=!fix&&mode==='plan'&&!sal,label=home||mode==='spent'?'יצא החודש':fix?(sal&&parts.some(p=>p.free)?'המשכורת':'התקציב'):sal?'המשכורת':'החלוקה';
    cen.innerHTML=`<b>${esc(planPct?Math.round(rows.filter(r=>!r.free).reduce((s,r)=>s+r.pct,0))+'%':fmt(sum))}</b><span>${label}</span>`}
  list.innerHTML=parts.map(p=>{const over=p.plan>1&&p.got>p.plan+.5,left=fmt(Math.max(0,p.plan-p.got)),gap=fmt(p.got-p.plan);
    const sub=p.more?'לכל הקטגוריות בתקציב':p.free?(fix?'מהמשכורת, בלי ייעוד':`${Math.round(p.pct)}% לא משויך`):mode==='plan'?(fix?(over?`חריגה ${gap}`:(p.plan>1?`נשארו ${left}`:'')):`${Math.round(p.pct)}%${p.plan?` · תקציב ${fmt(p.plan)}`:''}${over?` · חריגה ${gap}`:(p.plan>1?` · נשארו ${left}`:'')}`):(p.plan>1?(over?`חריגה ${gap} מתוך ${fmt(p.plan)}`:`נשארו ${left} מתוך ${fmt(p.plan)}`):'בלי תקציב לחודש');
    return `<li><button type="button" data-pie="${esc(p.id)}" data-home="${home?1:0}" class="${p.id===pieSel?'on':''}${over?' over':''}" aria-pressed="${p.id===pieSel}"><i style="background:${p.color}" aria-hidden="true"></i><span>${esc(p.name)}<small>${esc(sub)}</small></span><b>${esc(p.free&&!sal&&!fix?Math.round(p.pct)+'%':fmt(p.v))}</b></button></li>`}).join('');
}
function pickPie(id){
  if(id==='more'){pieMode='spent';pieSel='';location.hash='#budget';return}
  pieSel=pieSel===id?'':id;paintPie('home');paintPie('bud');
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-pie]');if(b)pickPie(b.dataset.pie)});
$('#pieMode').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(!v||v===pieMode)return;pieMode=v;pieSel='';setSeg($('#pieMode'),v);paintPie('bud')});
const svg=$('#chart');
const niceStep=x=>{const p=10**Math.floor(Math.log10(x||1)),f=x/p;return (f<=1?1:f<=2?2:f<=5?5:10)*p};
function drawChart(){
  const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
  const cur=ui.cur,end=cur<=nowYm&&cur>=shiftYm(nowYm,-5)?nowYm:cur;
  const d=[0,1,2,3,4,5].map(i=>{const k=shiftYm(end,i-5);return {k,i:tot(k,'inc'),e:tot(k,'exp')}});
  const mx=Math.max(1,...d.map(x=>Math.max(x.i,x.e))),step=niceStep(mx/3),top=Math.ceil(mx/step)*step;
  const L=6,R=W<520?46:60,T=28,B=30,ih=H-T-B,iw=W-L-R,cw=iw/6,bw=Math.max(8,Math.min(30,cw*.3));const y=v=>T+ih-(v/top)*ih;
  let g='';
  d.forEach((m,i)=>{if(m.k===cur)g+=`<rect x="${L+cw*i+2}" y="2" width="${cw-4}" height="${H-4}" rx="10" fill="var(--mist)"/>`});
  for(let v=0;v<=top+1e-6;v+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${W-R+8}" y="${y(v)+4}">${esc(fmtK(v))}</text>`;
  d.forEach((m,i)=>{const cx=L+cw*i+cw/2,sel=m.k===cur,n=m.i-m.e;
    g+=`<rect x="${cx-bw-2}" y="${y(m.i)}" width="${bw}" height="${T+ih-y(m.i)}" rx="6" fill="var(--inc)"/><rect x="${cx+2}" y="${y(m.e)}" width="${bw}" height="${T+ih-y(m.e)}" rx="6" fill="var(--ink)"/>`;
    if((m.i||m.e)&&(cw>=60||sel))g+=`<text x="${cx}" y="${Math.min(y(m.i),y(m.e))-8}" text-anchor="middle" style="fill:${n>=0?'var(--inc)':'var(--over)'};font-weight:700">${n>=0?'+':''}${esc(fmtK(n))}</text>`;
    g+=`<text x="${cx}" y="${H-9}" text-anchor="middle" style="${sel?'fill:var(--ink);font-weight:700':''}">${(cw<70?MS:MN)[mIdx(m.k)]}</text><rect data-k="${m.k}" x="${L+cw*i}" y="0" width="${cw}" height="${H}" fill="transparent" style="cursor:pointer"><title>${MN[mIdx(m.k)]}: הכנסות ${esc(fmt(m.i))}, הוצאות ${esc(fmt(m.e))}</title></rect>`});
  svg.innerHTML=g;
}
const chartRO=new ResizeObserver(drawChart);chartRO.observe(svg);

