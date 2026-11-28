/* ---------- salary sheet ---------- */
let draft=[];
function openSal(){
  const sc=incs(),first=sc.find(x=>x.sal)||sc[0];
  $('#salC').innerHTML=sc.map(c=>`<option value="${esc(c.id)}"${c===first?' selected':''}>${esc(c.name)}</option>`).join('');
  $('#salA').value='';$('#salN').value='משכורת חודשית';$('#salD').value=defDate();$('#salErr').textContent='';
  draft=exps().map(c=>({id:c.id,p:+c.pct||0}));
  $('#salSplitLbl').textContent=budFix()?'האחוזים נשמרים לכשתחזור למצב לפי משכורת. התקציב עצמו נשאר הסכומים שקבעת.':'כך היא מתחלקת. האחוזים יישמרו כחלוקה הקבועה.';
  $('#split').innerHTML=exps().map(c=>`<div class="sp"><span class="cn"><i style="background:${col(c)}"></i>${esc(c.name)}</span><input class="field" type="number" min="0" max="100" step="1" inputmode="numeric" data-sid="${esc(c.id)}" value="${+c.pct||0}" aria-label="אחוז ל${esc(c.name)}"><b data-sv="${esc(c.id)}"></b></div>`).join('');
  updSplit();show($('#dSal'));setTimeout(()=>$('#salA').focus(),80);
}
function updSplit(){const a=parseFloat($('#salA').value)||0;let sum=0;draft.forEach(x=>{sum+=x.p;const el=$(`[data-sv="${CSS.escape(x.id)}"]`);if(el)el.textContent=fmt(a*x.p/100)});
  const el=$('#splitSum');el.textContent=`סה״כ ${sum}%`+(sum<100?`, ${fmt(a*(100-sum)/100)} נשארים לא מוקצים`:sum>100?', יותר מ־100%':', כל השקל מוקצה');el.className='sumline'+(sum>100?' bad':'')}
$('#salA').addEventListener('input',updSplit);
$('#split').addEventListener('input',e=>{const id=e.target.dataset.sid;if(!id)return;const x=draft.find(d=>d.id===id);if(x){x.p=clamp(Math.round(+e.target.value||0),0,100);updSplit()}});
$('#salF').addEventListener('submit',e=>{e.preventDefault();
  const a=parseFloat($('#salA').value),d=$('#salD').value,c=$('#salC').value,sum=draft.reduce((s,x)=>s+x.p,0);
  if(!(a>0)){$('#salErr').textContent='צריך סכום משכורת.';return}
  if(!YMD.test(d)){$('#salErr').textContent='צריך תאריך.';return}
  if(sum>100){$('#salErr').textContent='החלוקה עוברת 100%. הורד אחוזים באחת הקטגוריות.';return}
  const id=rid();
  change(()=>{S.tx.push({id,d,t:'inc',a:Math.round(a*100)/100,c,n:$('#salN').value.trim().slice(0,120)||'משכורת',img:'',u:0});draft.forEach(x=>{const k=cat(x.id);if(k)k.pct=x.p});const ic=cat(c);if(ic)ic.sal=true},{tx:[id],cfg:true});
  hide($('#dSal'));ui.cur=ymOf(d);render();toast(`משכורת של ${fmt(a)} נכנסה וחולקה לקטגוריות`,true);
});

