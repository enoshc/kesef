/* ---------- messages ---------- */
const hm=ts=>{const d=new Date(ts);return `${p2(d.getHours())}:${p2(d.getMinutes())}`};
const dkey=ts=>{const d=new Date(ts);return `${d.getFullYear()}-${p2(d.getMonth()+1)}-${p2(d.getDate())}`};
function updNote(el,what){
  if(!SY.on){el.innerHTML=`${what} נשמרים במכשיר הזה. כדי שיגיעו גם למי שמנהל איתך את החשבון, <a href="#sync">חבר סנכרון משותף</a>.`;el.hidden=false;return}
  if(SY.sv&&SY.sv<3){el.innerHTML=`כדי ש${what} יגיעו לשותף צריך לעדכן את הסקריפט בגיליון. זה לוקח שתי דקות: <a href="#sync">איך מעדכנים</a>.`;el.hidden=false;return}
  el.hidden=true;
}
function renderMsgs(){
  updNote($('#msgUpd'),'ההודעות');
  const list=ITEMS('msg');let last='';
  $('#chat').innerHTML=list.length?list.map(m=>{const mine=m.dv===ui.dev,dk=dkey(m.ts);let sep='';if(dk!==last){last=dk;sep=`<div class="cday">${esc(dayLabel(dk))}</div>`}
    return `${sep}<div class="msg${mine?' me':''}${SY.on&&SY.idirty.includes(m.id)?' pend':''}"><p>${esc(m.text)}</p><div class="mm"><span>${mine?'':`<b>${esc(m.by||'שותף')}</b> `}${hm(m.ts)}</span>${mine?`<button class="mx" data-mdel="${esc(m.id)}">מחק</button>`:''}</div></div>`}).join('')
    :'<div class="card empty">עוד אין הודעות. כתבו כאן תזכורות, בקשות או סתם מילה טובה, וכל מי שמחובר לחשבון יראה.</div>';
  $('#meIn').hidden=!!ui.me;
  const mx=Math.max(0,...list.filter(m=>m.dv!==ui.dev).map(m=>m.ts));if(mx>ui.read){ui.read=mx;persist()}
}
function scrollChat(){requestAnimationFrame(()=>window.scrollTo(0,document.body.scrollHeight))}
function renderHomeMsg(){
  const c=$('#homeMsg'),list=ITEMS('msg');
  if(!list.length){c.hidden=true;return}c.hidden=false;const un=unread();
  c.innerHTML=`<div class="ch"><h2>הודעות${un?` <span class="cnt" style="vertical-align:3px">${un}</span>`:''}</h2><a href="#msgs" class="lnk">${list.length?'לכל ההודעות':'כתוב הודעה'}</a></div>`+
    (list.length?list.slice(-2).map(m=>`<a class="mrow" href="#msgs" style="color:inherit;text-decoration:none"><small>${esc(m.dv===ui.dev?'אני':(m.by||'שותף'))}, ${esc(dayLabel(dkey(m.ts)).split(',')[0])} ${hm(m.ts)}</small><span>${esc(m.text)}</span></a>`).join(''):'<p class="hint" style="margin:0">השאירו כאן הודעות זה לזה. הן יופיעו אצל כל מי שמחובר לחשבון.</p>');
}
$('#msgF').addEventListener('submit',e=>{e.preventDefault();
  if(!ui.me){const v=$('#meIn').value.trim().slice(0,40);if(!v){$('#meIn').focus();toast('כתוב קודם איך קוראים לך');return}ui.me=v}
  const text=$('#msgIn').value.trim().slice(0,2000);if(!text)return;
  const it={id:rid(16),k:'msg',by:ui.me,dv:ui.dev,ts:Date.now(),text,img:'',u:0};
  change(()=>S.items.push(it),{items:[it.id],undo:false});
  $('#msgIn').value='';$('#msgIn').style.height='';scrollChat();Sync.schedule(300);
});
$('#msgIn').addEventListener('input',e=>{const t=e.target;t.style.height='';t.style.height=Math.min(140,t.scrollHeight+2)+'px'});
$('#msgIn').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(hover:hover)').matches){e.preventDefault();$('#msgF').requestSubmit()}});
$('#chat').addEventListener('click',e=>{const b=e.target.closest('[data-mdel]');if(!b)return;const id=b.dataset.mdel;change(()=>removeItem(id),{items:[id]});toast('ההודעה נמחקה',true)});

