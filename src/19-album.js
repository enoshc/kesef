/* ---------- album ---------- */
function renderAlbum(){
  updNote($('#albUpd'),'התמונות');
  const list=ITEMS('pic').reverse();
  $('#albCount').textContent=list.length?`${list.length} תמונות`:'';
  $('#agrid').innerHTML=list.length?list.map(p=>`<button class="aitem" data-pic="${esc(p.id)}" aria-label="${esc(p.text||'תמונה')}"><img data-img="${esc(p.img)}" alt="">${p.text?`<small>${esc(p.text)}</small>`:''}</button>`).join(''):'<p class="hint" style="grid-column:1/-1;margin:0">עוד אין תמונות. הוסיפו תמונות של הבית, של הזוג או של מה שאתם חוסכים בשבילו.</p>';
  hydrate($('#agrid'));
  $('#bgMode').value=ui.bg.mode;$('#bgInt').value=String(ui.bg.int);$('#ssInt').value=String(ui.ss.int);$('#ssIdle').value=String(ui.ss.idle);$('#ssInfo').checked=ui.ss.info;
}
$('#albAdd').addEventListener('click',()=>$('#albFile').click());
$('#albFile').addEventListener('change',async e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;
  const made=[];toast(`מוסיף ${fs.length} תמונות…`);
  for(const f of fs){try{const d=await compress(f,1600);const img=rid(16);await IDB.put('i:'+img,{buf:d.buf,type:d.type,up:false});made.push({id:rid(16),k:'pic',by:ui.me,dv:ui.dev,ts:Date.now()+made.length,text:'',img,u:0})}catch{}}
  if(!made.length){toast('לא הצלחתי להוסיף את התמונות');return}
  change(()=>made.forEach(m=>S.items.push(m)),{items:made.map(m=>m.id)});
  toast(made.length===1?'התמונה נוספה':`נוספו ${made.length} תמונות`,true);Sync.schedule(400);
});
let picId=null;
$('#agrid').addEventListener('click',async e=>{const b=e.target.closest('[data-pic]');if(!b)return;const p=S.items.find(x=>x.id===b.dataset.pic);if(!p)return;picId=p.id;
  $('#picCap').value=p.text||'';$('#picBy').textContent=`${p.by?p.by+', ':''}${new Date(p.ts).toLocaleDateString('he-IL')}`;$('#picImg').removeAttribute('src');show($('#dPic'));const u=await imgURL(p.img);if(u)$('#picImg').src=u});
$('#picSave').addEventListener('click',()=>{const id=picId,v=$('#picCap').value.trim().slice(0,200);change(()=>{const p=S.items.find(x=>x.id===id);if(p)p.text=v},{items:[id]});hide($('#dPic'));toast('הכיתוב נשמר')});
$('#picDel').addEventListener('click',async()=>{const id=picId;if(!(await ask('למחוק את התמונה?',SY.on?'התמונה תימחק גם אצל כל מי שמחובר לחשבון.':'התמונה תימחק מהמכשיר.','מחק',true)))return;hide($('#dPic'));change(()=>removeItem(id),{items:[id]});toast('התמונה נמחקה',true)});
$('#ssInt').addEventListener('change',e=>{ui.ss.int=clamp(+e.target.value||8,3,120);persist()});
$('#ssIdle').addEventListener('change',e=>{ui.ss.idle=clamp(+e.target.value||0,0,60);persist();resetIdle();if(ui.ss.idle)toast(`שומר המסך יופעל אחרי ${ui.ss.idle===1?'דקה':ui.ss.idle+' דקות'} בלי נגיעה`)});
$('#ssInfo').addEventListener('change',e=>{ui.ss.info=e.target.checked;persist()});
let homeT=null,homeI=0,homeL=0;
function stopHomeAlbum(){clearInterval(homeT);homeT=null}
async function homeNext(){const list=ITEMS('pic');const c=$('#homeAlbum');if(!list.length||c.hidden)return;const p=list[homeI++%list.length];const u=await imgURL(p.img);if(!u)return;
  const ls=$$('.ssimg',c);if(ls.length<2)return;const a=ls[homeL],b=ls[1-homeL];homeL=1-homeL;a.style.backgroundImage=`url("${u}")`;a.classList.remove('on');void a.offsetWidth;a.classList.add('on');b.classList.remove('on');const cap=$('.cap',c);if(cap)cap.textContent=p.text||''}
function renderHomeAlbum(){
  const c=$('#homeAlbum'),list=ITEMS('pic');
  if(!list.length||ui.bg.mode!=='off'){stopHomeAlbum();c.hidden=true;return}
  c.hidden=false;
  if(homeT&&c.dataset.n===String(list.length))return;
  c.className='card albumcard';c.dataset.n=String(list.length);
  c.innerHTML=`<div class="ssimg"></div><div class="ssimg"></div><div class="ac"><div><b>${esc(S.profile.name||'התמונות שלנו')}</b><span class="cap"></span></div><div class="btnrow" style="margin:0"><a class="btn sm" href="#album">לאלבום</a></div></div>`;
  stopHomeAlbum();homeI=Math.floor(Math.random()*list.length);homeNext();homeT=setInterval(homeNext,7000);
}

