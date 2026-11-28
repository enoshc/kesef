/* ---------- transaction sheet ---------- */
let edit=null,txType='exp',txDir='exp',edSp=[],pend={data:null,removed:false,url:null};
const TXT={exp:'הוצאה חדשה',inc:'הכנסה חדשה',ref:'זיכוי או החזר',tr:'העברה בין החשבונות שלך'};
const TXH={ref:'החזר על קנייה, ביטול עסקה או כסף שחבר החזיר. הסכום מקטין את ההוצאה בקטגוריה שתבחר. בחיסכון זו משיכה.',tr:'כסף שעבר בין החשבונות שלך, למשל לחשבון נוסף או לכרטיס נטען. לא נספר בהכנסות ובהוצאות.'};
const txCats=()=>txType==='inc'?incs():txType==='tr'?ints():exps();
const txT=()=>txType==='tr'?txDir:txType==='exp'?'exp':'inc';
function txMode(t){const c=cat(t.c);return c?.int?'tr':t.t==='inc'&&c&&c.k==='exp'?'ref':t.t}
function setTxType(v){txType=v;setSeg($('#txSeg'),v);if(v==='tr'&&!ints().length)ensureInt();$('#txHint').hidden=!TXH[v];$('#txHint').textContent=TXH[v]||'';$('#txDir').hidden=v!=='tr';setSeg($('#txDir'),txDir);$('#txSpW').hidden=v!=='exp';$('#txRecL').hidden=!!edit||v==='ref';if(!edit)$('#txTitle').textContent=TXT[v]}
function drawSp(){const tot=parseFloat($('#txA').value)||0,o=edSp.filter(p=>!p.ok).reduce((s,p)=>s+p.a,0);
  $('#txSp').innerHTML=edSp.map((p,i)=>`<div class="spi"><span>${esc(p.n)}</span><b>${esc(fmt(p.a))}</b><label class="chk" style="margin:0"><input type="checkbox" data-spok="${i}"${p.ok?' checked':''}>החזיר</label><button type="button" class="icon" data-spdel="${i}" aria-label="הסר את ${esc(p.n)}"><svg class="ic"><use href="#i-x"/></svg></button></div>`).join('');
  $('#txSpS').textContent=edSp.length?(o?`מגיע לך ${fmt(o)}`:'כולם החזירו')+(tot?`, החלק שלך ${fmt(Math.max(0,tot-edSp.reduce((s,p)=>s+p.a,0)))}`:''):'';
  $('#peopleList').innerHTML=S.ex.people.map(n=>`<option value="${esc(n)}">`).join('')}
function txChips(sel){const l=txCats();const s=sel&&l.some(c=>c.id===sel)?sel:l[0]?.id;$('#txC').innerHTML=l.map(c=>`<label><input type="radio" name="txc" value="${esc(c.id)}"${c.id===s?' checked':''}><span><i class="sw" style="background:${col(c)}"></i>${esc(c.name)}</span></label>`).join('')}
function setPic(url){const f=$('#txPicFig');if(url){$('#txPicImg').src=url;f.hidden=false;$('#txPicBtn').hidden=true}else{f.hidden=true;$('#txPicImg').removeAttribute('src');$('#txPicBtn').hidden=false}}
async function openTx({type='exp',id=null}={}){
  edit=id?S.tx.find(t=>t.id===id&&!t.del):null;
  if(pend.url)URL.revokeObjectURL(pend.url);pend={data:null,removed:false,url:null};
  txDir=edit?edit.t:'exp';edSp=(edit?.x?.sp||[]).map(p=>({...p}));setTxType(edit?txMode(edit):type);$('#txSpW').open=!!edSp.length;drawSp();
  $('#txTitle').textContent=edit?(edit.x?.rv?'בדיקת תנועה שנקלטה':'עריכת תנועה'):TXT[txType];
  $('#txA').value=edit?edit.a:'';$('#txN').value=edit?edit.n:'';$('#txO').value=edit?.note||'';edTags=[...(edit?.tags||[])];drawTags();$('#txTagIn').value='';$('#tagList').innerHTML=allTags().map(g=>`<option value="${esc(g)}">`).join('');$('#txRec').checked=false;$('#txRecL').hidden=!!edit||txType==='ref';chipTouched=!!edit;$('#txD').value=edit?edit.d:defDate();$('#txErr').textContent='';
  txChips(edit?.c);$('#txAc').value=edit?acct(edit):(ui.lastAc||'');$('#txDel').hidden=!edit;setPic(null);
  show($('#dTx'));
  if(edit?.img){const u=await imgURL(edit.img);if(u&&!pend.data&&!pend.removed)setPic(u)}
  else if(!edit)setTimeout(()=>{if($('#dTx').open&&!$('#txFile').dataset.picking)$('#txA').focus();delete $('#txFile').dataset.picking},80);
}
$('#txSeg').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(!v)return;const keep=$('input[name=txc]:checked')?.value;setTxType(v);txChips(keep)});
$('#txDir').addEventListener('click',e=>{const v=e.target.closest('button')?.dataset.v;if(v){txDir=v;setSeg($('#txDir'),v)}});
$('#txA').addEventListener('input',()=>{if(edSp.length)drawSp()});
function spAdd(){const n=$('#txSpN').value.trim().slice(0,30),a=parseFloat($('#txSpA').value);if(!n){$('#txSpN').focus();return}
  if(!(a>0)){const tot=parseFloat($('#txA').value)||0;if(!tot){$('#txErr').textContent='קודם הכנס את הסכום הכולל.';return}edSp.push({n,a:0});const each=Math.round(tot/(edSp.length+1)*100)/100;edSp.forEach(p=>{if(!p.ok)p.a=each})}
  else edSp.push({n,a:Math.round(a*100)/100});
  $('#txSpN').value='';$('#txSpA').value='';drawSp();$('#txSpN').focus()}
$('#txSpAdd').addEventListener('click',spAdd);
$('#txSpN').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();spAdd()}});
$('#txSpA').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();spAdd()}});
$('#txSpEq').addEventListener('click',()=>{const tot=parseFloat($('#txA').value)||0;if(!tot){$('#txErr').textContent='קודם הכנס את הסכום הכולל.';return}if(!edSp.length){$('#txErr').textContent='הוסף קודם את מי שהשתתף.';$('#txSpN').focus();return}const each=Math.round(tot/(edSp.length+1)*100)/100;edSp.forEach(p=>p.a=each);drawSp()});
$('#txSp').addEventListener('click',e=>{const d=e.target.closest('[data-spdel]');if(d){edSp.splice(+d.dataset.spdel,1);drawSp()}});
$('#txSp').addEventListener('change',e=>{const k=e.target.dataset.spok;if(k!==undefined){edSp[+k].ok=e.target.checked?1:0;drawSp()}});
$('#txPicBtn').addEventListener('click',()=>$('#txFile').click());
$('#txPicChg').addEventListener('click',()=>$('#txFile').click());
$('#txPicDel').addEventListener('click',()=>{if(pend.url)URL.revokeObjectURL(pend.url);pend={data:null,removed:true,url:null};setPic(null)});
$('#txPicImg').addEventListener('click',()=>viewImg($('#txPicImg').src));
$('#txFile').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';delete e.target.dataset.picking;if(!f)return;
  try{const d=await compress(f);if(pend.url)URL.revokeObjectURL(pend.url);pend={data:d,removed:false,url:URL.createObjectURL(new Blob([d.buf],{type:d.type}))};setPic(pend.url);if(!$('#txA').value)$('#txA').focus()}
  catch{$('#txErr').textContent='לא הצלחתי לקרוא את התמונה. נסה תמונה אחרת.'}});
$('#txF').addEventListener('submit',async e=>{e.preventDefault();
  addTagFromInput();const a=parseFloat($('#txA').value),d=$('#txD').value,c=$('input[name=txc]:checked')?.value,n=$('#txN').value.trim().slice(0,120),note=$('#txO').value.trim().slice(0,500),tags=normTags(edTags),mkRec=$('#txRec').checked&&!edit&&txType!=='ref',tt=txT();
  if($('#txSpN').value.trim())spAdd();const sp=txType==='exp'?edSp.filter(p=>p.n&&p.a>0):[],ac=$('#txAc').value;if(!edit)ui.lastAc=ac;
  if(!(a>0)){$('#txErr').textContent='צריך סכום גדול מאפס.';$('#txA').focus();return}
  if(!YMD.test(d)){$('#txErr').textContent='צריך תאריך.';return}
  if(!c){$('#txErr').textContent='בחר קטגוריה.';return}
  let img=edit?edit.img:'';
  if(pend.data){img=rid(16);try{await IDB.put('i:'+img,{buf:pend.data.buf,type:pend.data.type,up:false})}catch{img=edit?edit.img:'';toast('לא הצלחתי לשמור את התמונה במכשיר')}}
  else if(pend.removed)img='';
  const am=Math.round(a*100)/100,bl=snapLv([ymOf(d),edit?ymOf(edit.d):ymOf(d)]);
  const newPeople=sp.map(p=>p.n).filter(x=>!S.ex.people.includes(x)),cfgP=newPeople.length>0;
  const setX=t=>{const x={...(t.x||{})};delete x.rv;if(sp.length)x.sp=sp;else delete x.sp;if(ac)x.ac=ac;else delete x.ac;const nx=normX(x);if(nx)t.x=nx;else delete t.x};
  const addP=()=>{if(cfgP)S.ex.people=[...newPeople,...S.ex.people].slice(0,40)};
  let learned='';
  if(edit){const id=edit.id,oldC=edit.c;change(()=>{const t=S.tx.find(x=>x.id===id);Object.assign(t,{t:tt,a:am,c,d,n,img});if(note)t.note=note;else delete t.note;if(tags.length)t.tags=tags;else delete t.tags;setX(t);addP();if(c!==oldC)learned=learn(n,c)},{tx:[id],cfg:c!==edit.c||cfgP})}
  else if(mkRec){const r={id:rid(8),n:n||cat(c)?.name||'',a:am,t:tt,c,day:+d.slice(8),start:ymOf(d),skip:[],on:true};const id=recId(r,ymOf(d));
    change(()=>{S.rec.push(r);const t={id,d,t:tt,a:am,c,n,img,u:0,...(note?{note}:{}),...(tags.length?{tags}:{})};setX(t);S.tx.push(t);addP()},{tx:[id],cfg:true});runRec()}
  else{const id=rid();change(()=>{const t={id,d,t:tt,a:am,c,n,img,u:0,...(note?{note}:{}),...(tags.length?{tags}:{})};setX(t);S.tx.push(t);addP();if(chipTouched&&n)learn(n,c,true)},{tx:[id],cfg:(chipTouched&&!!n)||cfgP})}
  const was=!!edit;hide($('#dTx'));ui.cur=ymOf(d);render();
  const lm=learned?applyAllOffer(learned):null;
  const what={exp:'הוצאה של '+fmt(am)+' נוספה',inc:'הכנסה של '+fmt(am)+' נוספה',ref:'זיכוי של '+fmt(am)+' נוסף והקטין את '+(cat(c)?.name||'הקטגוריה'),tr:'העברה של '+fmt(am)+' נרשמה ולא נספרת'}[txType];
  if(lm)toast(lm.msg,false,lm.act);else toast(`${was?'התנועה עודכנה':what+(mkRec?', וחוזרת כל חודש':'')}. ${crossMsg(bl)}`.trim().replace(/\.\s*$/,'.'),true);
  if(pend.data)Sync.schedule(500);
});
$('#txDel').addEventListener('click',()=>{if(!edit)return;const id=edit.id;hide($('#dTx'));change(()=>removeTx(id),{tx:[id]});toast('התנועה נמחקה',true)});
function viewImg(src){if(!src)return;$('#viewImg').src=src;show($('#dImg'))}

