/* ---------- state ---------- */
const LS='kesef-li-v1',LSY='kesef-sync-v1',LSU='kesef-ui-v1';
let S=blank(),sample=false,hist=[];
let SY={on:false,url:'',key:'',since:0,dirty:[],idirty:[],cfgDirty:false,last:0,err:'',sheet:'',sv:0};
const wide=matchMedia('(min-width:900px)').matches;
const ui={view:'home',cur:nowYm,scope:'month',typeF:'all',catF:'',tagF:'',q:'',sortK:'d',sortD:-1,mode:wide?'grid':'list',me:'',dev:'',read:0,ss:{int:8,idle:0,info:true},bg:{mode:'hero',int:10},push:{on:false,cov:0,prefs:{tx:true,msg:true,budget:true,rec:true,bank:true,week:false,month:true}}};
function applyUi(u){
  if(!u)return;
  if(u.mode==='list'||u.mode==='grid')ui.mode=u.mode;
  ui.me=String(u.me||'').slice(0,40);ui.dev=String(u.dev||'');ui.read=+u.read||0;
  if(u.ss)ui.ss={int:clamp(+u.ss.int||8,3,120),idle:clamp(+u.ss.idle||0,0,60),info:u.ss.info!==false};
  if(u.push&&typeof u.push==='object')ui.push={on:!!u.push.on,cov:+u.push.cov||0,prefs:{tx:u.push.prefs?.tx!==false,msg:u.push.prefs?.msg!==false,budget:u.push.prefs?.budget!==false,rec:u.push.prefs?.rec!==false,bank:u.push.prefs?.bank!==false,week:u.push.prefs?.week===true,month:u.push.prefs?.month!==false}};
  if(u.bg)ui.bg={mode:['hero','app','off'].includes(u.bg.mode)?u.bg.mode:'hero',int:clamp(+u.bg.int||10,3,300)};
}
function uiSnap(){return {mode:ui.mode,me:ui.me,dev:ui.dev,read:ui.read,ss:ui.ss,bg:ui.bg,push:ui.push}}
function applySnapshot(data){
  if(!data||typeof data!=='object')return;
  if(data.S)S=norm(data.S);
  if(data.SY&&typeof data.SY==='object')SY={...SY,...data.SY,dirty:Array.isArray(data.SY.dirty)?data.SY.dirty:[],idirty:Array.isArray(data.SY.idirty)?data.SY.idirty:[]};
  applyUi(data.ui);sample=false;
}
function load(){
  let rawV=null;try{rawV=localStorage.getItem('kesef-vault-v1')}catch{}
  if(rawV){window.__kesefSealed=true;LOCK.boxRaw=rawV;try{LOCK.box=JSON.parse(rawV)}catch{LOCK.box=null}S=blank();sample=false;return}
  let raw=null;try{raw=localStorage.getItem(LS)}catch{}
  if(raw){try{S=norm(JSON.parse(raw));sample=false}catch{S=norm(sampleData());sample=true}}else{S=norm(sampleData());sample=true}
  try{const y=JSON.parse(localStorage.getItem(LSY)||'null');if(y&&typeof y==='object')SY={...SY,...y,dirty:Array.isArray(y.dirty)?y.dirty:[],idirty:Array.isArray(y.idirty)?y.idirty:[]}}catch{}
  try{applyUi(JSON.parse(localStorage.getItem(LSU)||'null'))}catch{}
  if(!/^[a-z0-9]{8,}$/.test(ui.dev))ui.dev=rid(10);
  try{const ib=JSON.parse(localStorage.getItem('kesef-ib')||'null');if(ib&&isFinite(+ib.v))S.ib=normIb(ib)}catch{}
  try{localStorage.removeItem('kesef-bn')}catch{}
}
let saveT=null,storageOk=true;
function persist(){clearTimeout(saveT);saveT=setTimeout(persistNow,150)}
function persistPlain(){
  try{if(!sample)localStorage.setItem(LS,JSON.stringify(S));localStorage.setItem(LSY,JSON.stringify(SY));localStorage.setItem(LSU,JSON.stringify(uiSnap()));storageOk=true}
  catch{storageOk=false}
  chrome();
}
function persistNow(){
  clearTimeout(saveT);
  if(window.__kesefSealed&&!(LOCK&&LOCK.aes))return;
  const job=LOCK&&LOCK.aes?LOCK.writeVault():Promise.resolve().then(persistPlain);
  window.__persist=Promise.resolve(window.__persist).then(()=>job).catch(()=>{storageOk=false});
}
window.addEventListener('pagehide',persistNow);

const TX=()=>S.tx.filter(t=>!t.del);
/* תמונות האלבום נשמרות רק במכשיר שהעלה אותן ולא עוברות לגיליון. */
const ITEMS=k=>S.items.filter(i=>i.k===k&&!i.del&&(k!=='pic'||i.dv===ui.dev)).sort((a,b)=>a.ts-b.ts);
const unread=()=>ITEMS('msg').filter(m=>m.dv!==ui.dev&&m.ts>ui.read).length;
const cat=id=>S.cats.find(c=>c.id===id);
const col=c=>HEX.test(c?.color||'')?c.color:'#64748b';
const exps=()=>S.cats.filter(c=>c.k==='exp'&&!c.int);
const incs=()=>S.cats.filter(c=>c.k==='inc'&&!c.int);
const ints=()=>S.cats.filter(c=>c.int);
const inM=ym=>TX().filter(t=>t.d.slice(0,7)===ym);
/* kind of a transaction comes from its category: exp, sav (savings), inc, int (between own accounts, not counted).
   direction comes from t.t: an 'inc' row in an expense category is a refund that lowers that category,
   an 'inc' row in savings is a withdrawal. */
const kd=t=>{const c=cat(t.c);return c?(c.int?'int':c.sav?'sav':c.k):t.t};
const sgn=t=>t.t==='exp'?1:-1;
const incA=t=>kd(t)==='inc'?-sgn(t)*t.a:0;
const expA=t=>kd(t)==='exp'?sgn(t)*t.a:0;
const savA=t=>kd(t)==='sav'?sgn(t)*t.a:0;
const isRef=t=>t.t==='inc'&&(kd(t)==='exp'||kd(t)==='sav');
const sumBy=(l,f)=>l.reduce((s,t)=>s+f(t),0);
const tot=(ym,k)=>{const l=inM(ym);return k==='inc'?sumBy(l,incA):sumBy(l,t=>expA(t)+savA(t))};
const spendM=ym=>sumBy(inM(ym),expA);
const salary=ym=>sumBy(inM(ym).filter(t=>cat(t.c)?.sal),incA);
const spent=(ym,id)=>{const c=cat(id),inc=c&&!c.int&&c.k==='inc';return sumBy(inM(ym).filter(t=>t.c===id),t=>inc?-sgn(t)*t.a:sgn(t)*t.a)};
const catKind=c=>c.int?'int':c.sav?'sav':c.k;
const KINDL={exp:'הוצאה',sav:'חיסכון והשקעות',inc:'הכנסה',int:'העברה בין חשבונות'};
function typeLabel(t){const k=kd(t),i=t.t==='inc';return k==='int'?(i?'העברה נכנסת':'העברה יוצאת'):k==='sav'?(i?'משיכה מחיסכון':'הפקדה לחיסכון'):k==='inc'?(i?'הכנסה':'החזר הכנסה'):(i?'זיכוי':'הוצאה')}
function ensureInt(){let c=ints()[0];if(!c){c=normCat({id:S.cats.some(x=>x.id==='t1')?rid(8):'t1',k:'exp',name:'העברות בין חשבונות',color:'#94a3b8',int:true});S.cats.push(c);S.su=Date.now();if(SY.on)SY.cfgDirty=true}return c}
const G=()=>Math.max(0,+S.goal||0);
const savCat=()=>S.cats.find(c=>c.sav&&!c.int)||null;
function goalOf(ym){
  const c=savCat();
  if(!c)return G();
  const b=Math.round(budgetOf(ym,c));
  if(b>0)return b;
  if(!budFix()&&(+c.pct||0)>0)return 0;
  return G();
}
function savFlow(ym){
  let inn=0,out=0;
  inM(ym).forEach(t=>{if(kd(t)!=='sav')return;if(t.t==='exp')inn+=t.a;else out+=t.a});
  return {inn,out,net:inn-out};
}
const AP=()=>clamp(+S.alertPct||80,50,100);
const budFix=()=>S.budMode==='fix';
const budgetOf=(ym,c)=>budFix()?Math.max(0,+c.amt||0):salary(ym)*(+c.pct||0)/100;
const savedIn=ym=>sumBy(inM(ym),savA);
const defDate=()=>ui.cur===nowYm?todayStr:ui.cur+'-01';
function lvl(ym,id){const c=cat(id);if(!c||c.k!=='exp'||c.sav||c.int)return 0;const b=budgetOf(ym,c);if(!b)return 0;const r=spent(ym,id)/b;return r>1.0001?2:r>=AP()/100?1:0}
function snapLv(yms){const o={};[...new Set(yms)].forEach(ym=>exps().forEach(c=>o[ym+'|'+c.id]=lvl(ym,c.id)));return o}
function crossMsg(before){for(const k in before){const [ym,id]=k.split('|');const n=lvl(ym,id);if(n>before[k]){const c=cat(id),b=budgetOf(ym,c),sp=spent(ym,id);return n===2?`שים לב: ${c.name} חרגה מהתקציב ב־${fmt(sp-b)}.`:`שים לב: ${c.name} הגיעה ל־${Math.round(sp/b*100)}% מהתקציב.`}}return ''}

