/* ---------- screensaver ---------- */
const SS={on:false,t:null,clk:null,i:0,list:[],lock:null,layer:0,
  async start(){
    if(this.on)return;this.on=true;closeSpeed();closeDrawer();
    const el=$('#ss');el.hidden=false;this.list=ITEMS('pic').slice().sort(()=>Math.random()-.5);this.i=0;
    el.classList.toggle('noimg',!this.list.length);$('#ssName').textContent=S.profile.name||'הכסף שלי';$('#ssText').textContent=this.list.length?'':'הוסיפו תמונות באלבום כדי שיתחלפו כאן';
    this.info();this.clk=setInterval(()=>this.info(),10000);
    await this.next();this.t=setInterval(()=>this.next(),ui.ss.int*1000);
    this.wake();
  },
  async wake(){try{if(this.on&&navigator.wakeLock&&document.visibilityState==='visible')this.lock=await navigator.wakeLock.request('screen')}catch{}},
  stop(){if(!this.on)return;this.on=false;clearInterval(this.t);clearInterval(this.clk);$('#ss').hidden=true;$$('#ss .ssimg').forEach(e=>{e.classList.remove('on');e.style.backgroundImage=''});try{this.lock?.release()}catch{}this.lock=null;resetIdle()},
  async next(){if(!this.list.length)return;const p=this.list[this.i++%this.list.length];const u=await imgURL(p.img);if(!u||!this.on)return;
    const a=$('#ssA'),b=$('#ssB'),[sh,hd]=this.layer?[a,b]:[b,a];this.layer^=1;sh.style.backgroundImage=`url("${u}")`;sh.classList.remove('on');void sh.offsetWidth;sh.classList.add('on');hd.classList.remove('on');$('#ssText').textContent=p.text||''},
  info(){const on=ui.ss.info;$('#ssInfoBox').hidden=!on;if(!on)return;const d=new Date();$('#ssClock').textContent=`${p2(d.getHours())}:${p2(d.getMinutes())}`;$('#ssDate').textContent=`${DN[d.getDay()]}, ${d.getDate()} ב${MN[d.getMonth()]}`;
    const net=tot(nowYm,'inc')-tot(nowYm,'exp');$('#ssLine').textContent=inM(nowYm).length?(net>=0?`נשארו ${fmt(net)} החודש`:`חריגה של ${fmt(-net)} החודש`):''}
};
$('#ss').addEventListener('pointerdown',()=>SS.stop());
let idleT=null,lastAct=0;
function resetIdle(){clearTimeout(idleT);if(!ui.ss.idle||SS.on)return;idleT=setTimeout(()=>{
  const busy=$$('dialog').some(d=>d.open)||document.activeElement?.matches?.('input,textarea,select')||document.visibilityState!=='visible';
  if(busy)resetIdle();else SS.start()},ui.ss.idle*60000)}
['pointerdown','keydown','wheel','touchstart'].forEach(ev=>window.addEventListener(ev,()=>{const n=Date.now();if(n-lastAct>1000){lastAct=n;resetIdle()}},{passive:true}));
document.addEventListener('keydown',e=>{if(SS.on){e.preventDefault();SS.stop()}},true);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')SS.wake()});

