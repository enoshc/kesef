/* ---------- recurring + forecast ---------- */
const RECID=/^r([a-z0-9]{8})(\d{4})(\d{2})$/;
const recId=(r,ym)=>'r'+r.id+ym.replace('-','');
const daysIn=ym=>new Date(+ym.slice(0,4),+ym.slice(5),0).getDate();
const isRecTx=t=>RECID.test(t.id);
function genRecurring(){
  const ids=[];
  S.rec.forEach(r=>{if(!r.on)return;let ym=r.start,g=0;
    while(ym<=nowYm&&g++<72&&(!r.end||ym<=r.end)){const d=`${ym}-${p2(Math.min(r.day,daysIn(ym)))}`;
      if(d<=todayStr&&!r.skip.includes(ym)){const id=recId(r,ym);if(!S.tx.some(t=>t.id===id)){S.tx.push({id,d,t:r.t,a:r.a,c:r.c,n:r.n,img:'',u:0});ids.push(id)}}
      ym=shiftYm(ym,1)}});
  return ids;
}
function runRec(quiet){if(sample||SY.ro)return false;const ids=genRecurring();if(!ids.length)return false;const t=Date.now();ids.forEach(id=>{const x=S.tx.find(y=>y.id===id);if(x){x.u=t;markDirty(id)}});persist();if(!quiet){render();Sync.schedule()}return true}
function forecast(){
  if(ui.cur!==nowYm)return null;
  const ym=nowYm,dim=daysIn(ym),day=T0.getDate(),inc=tot(ym,'inc'),exp=tot(ym,'exp');
  const up=S.rec.filter(r=>r.on&&r.start<=ym&&(!r.end||ym<=r.end)&&!r.skip.includes(ym)&&!S.tx.some(t=>t.id===recId(r,ym)))
    .map(r=>({r,d:Math.min(r.day,dim)})).sort((a,b)=>a.d-b.d);
  const pt=up.map(x=>({t:x.r.t,c:x.r.c,a:x.r.a})),upInc=sumBy(pt,incA),upExp=sumBy(pt,t=>expA(t)+savA(t));
  const varOf=m=>sumBy(inM(m).filter(t=>!isRecTx(t)),expA);
  const now=varOf(ym);let rate=now/day;
  if(day<7){const prev=[1,2,3].map(k=>shiftYm(ym,-k)).filter(m=>inM(m).length);if(prev.length){const tv=prev.reduce((s,m)=>s+varOf(m),0),td=prev.reduce((s,m)=>s+daysIn(m),0);rate=tv/td}}
  const restVar=Math.max(0,rate*(dim-day));
  return {net:inc+upInc-(exp+upExp+restVar),up,upInc,upExp,restVar,left:dim-day};
}
function renderForecast(){
  const f=forecast(),el=$('#fc'),c=$('#homeFc');
  if(!f||(!inM(nowYm).length&&!f.up.length)){el.hidden=true;c.hidden=true;return}
  el.hidden=false;el.innerHTML=`צפי לסוף החודש: ${f.net>=0?`יישארו בערך <b>${esc(fmt(f.net))}</b>`:`חריגה של בערך <b>${esc(fmt(-f.net))}</b>`}`;
  c.hidden=true;
}
function renderRecList(){
  const l=S.rec.slice().sort((a,b)=>(b.on-a.on)||a.day-b.day);
  $('#recList').innerHTML=l.length?l.map(r=>{const c=cat(r.c);const tail=r.end?`, עד ${r.end.slice(5)}/${r.end.slice(0,4)}`:'';return `<button class="recr${r.on?'':' off'}" data-rec="${esc(r.id)}"><span class="ri" style="--c:${col(c)}"><svg class="ic"><use href="#i-repeat"/></svg></span><span><b>${esc(r.n||c?.name||'')}</b><small>${esc(c?.name||'')}, כל ${r.day} בחודש${tail}${r.on?'':', מושהית'}</small></span><span class="amt2" style="${r.t==='inc'?'color:var(--inc)':''}">${r.t==='inc'?'+':''}${esc(fmt(r.a))}</span></button>`}).join(''):'<p class="hint" style="margin:0">עוד אין קבועות. אפשר להוסיף כאן, או לסמן "חוזרת כל חודש" כשמוסיפים הוצאה.</p>';
}
let recEdit=null,recType='exp';
function recCats(sel){const l=S.cats.filter(c=>c.k===recType);$('#recC').innerHTML=l.map(c=>`<option value="${esc(c.id)}"${c.id===sel?' selected':''}>${esc(c.name)}</option>`).join('')}
function openRec(id){
  recEdit=id?S.rec.find(r=>r.id===id):null;const r=recEdit;recType=r?r.t:'exp';setSeg($('#recSeg'),recType);
  $('#recT').textContent=r?'עריכת קבועה':'קבועה חדשה';$('#recN').value=r?r.n:'';$('#recA').value=r?r.a:'';$('#recD').value=r?r.day:T0.getDate();$('#recS').value=r?r.start:nowYm;$('#recOn').checked=r?r.on:true;$('#recErr').textContent='';$('#recDel').hidden=!r;
  recCats(r?.c);show($('#dRec'));if(!r)setTimeout(()=>$('#recN').focus(),80);
}
$('#recAdd').addEventListener('click',()=>openRec());
$('#recList').addEventListener('click',e=>{const b=e.target.closest('[data-rec]');if(b)openRec(b.dataset.rec)});
$('#recSeg').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(v){recType=v;setSeg($('#recSeg'),v);recCats()}});
$('#recF').addEventListener('submit',e=>{e.preventDefault();
  const n=$('#recN').value.trim().slice(0,60),a=parseFloat($('#recA').value),day=Math.round(+$('#recD').value),start=$('#recS').value,c=$('#recC').value,on=$('#recOn').checked;
  if(!n){$('#recErr').textContent='צריך שם.';return}if(!(a>0)){$('#recErr').textContent='צריך סכום.';return}if(!(day>=1&&day<=31)){$('#recErr').textContent='יום בחודש בין 1 ל־31.';return}if(!/^\d{4}-\d{2}$/.test(start)){$('#recErr').textContent='בחר חודש התחלה.';return}
  const id=recEdit?.id;
  change(()=>{if(id){const r=S.rec.find(x=>x.id===id);Object.assign(r,{n,a:Math.round(a*100)/100,day,start,c,t:recType,on})}else S.rec.push({id:rid(8),n,a:Math.round(a*100)/100,t:recType,c,day,start,skip:[],on})},{cfg:true});
  hide($('#dRec'));runRec();toast(id?'הקבועה עודכנה':`נוספה קבועה: ${n}, ${fmt(a)} כל ${day} בחודש`,true);
});
$('#recDel').addEventListener('click',async()=>{const id=recEdit?.id;if(!id)return;if(!(await ask('למחוק את הקבועה?','היא תפסיק להיכנס מעכשיו. התנועות שכבר נכנסו נשארות.','מחק',true)))return;hide($('#dRec'));change(()=>{S.rec=S.rec.filter(r=>r.id!==id)},{cfg:true});toast('הקבועה נמחקה',true)});

