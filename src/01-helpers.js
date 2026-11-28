/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p2=n=>String(n).padStart(2,'0');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const MN=['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
const MS=['ינו׳','פבר׳','מרץ','אפר׳','מאי','יוני','יולי','אוג׳','ספט׳','אוק׳','נוב׳','דצמ׳'];
const DN=['יום א׳','יום ב׳','יום ג׳','יום ד׳','יום ה׳','יום ו׳','שבת'];
const PAL=['#2f6fed','#f59e0b','#8e4ec6','#12a5b8','#e5484d','#d6409f','#6b7f2a','#a16207','#64748b','#0b6e99'];
const fmt=n=>(n<0?'−':'')+'₪'+Math.round(Math.abs(n)).toLocaleString('he-IL');
const fmtK=n=>{const a=Math.abs(n);return (n<0?'−':'')+'₪'+(a>=1000?(a/1000).toFixed(a>=10000?0:1).replace(/\.0$/,'')+'K':Math.round(a))};
const rid=(n=12)=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return [...a].map(b=>'abcdefghijklmnopqrstuvwxyz0123456789'[b%36]).join('')};
const HEX=/^#[0-9a-f]{6}$/i,YMD=/^\d{4}-\d{2}-\d{2}$/;
const T0=new Date();
const todayStr=`${T0.getFullYear()}-${p2(T0.getMonth()+1)}-${p2(T0.getDate())}`;
const nowYm=todayStr.slice(0,7);
const ymOf=d=>String(d).slice(0,7);
const shiftYm=(ym,k)=>{const [y,m]=ym.split('-').map(Number);const d=new Date(y,m-1+k,1);return `${d.getFullYear()}-${p2(d.getMonth()+1)}`};
const mIdx=ym=>+ym.slice(5)-1;
const APP_URL=location.origin+location.pathname;

const DEF=()=>[
  {id:'c1',k:'exp',name:'מגורים ושכירות',color:'#2f6fed',pct:30},
  {id:'c2',k:'exp',name:'סופר ואוכל',color:'#f59e0b',pct:15},
  {id:'c3',k:'exp',name:'תחבורה ודלק',color:'#8e4ec6',pct:8},
  {id:'c4',k:'exp',name:'חשבונות ותקשורת',color:'#12a5b8',pct:7},
  {id:'c5',k:'exp',name:'בילויים ומסעדות',color:'#e5484d',pct:8},
  {id:'c6',k:'exp',name:'ציוד ועבודה',color:'#d6409f',pct:7},
  {id:'c7',k:'exp',name:'בריאות וביטוחים',color:'#6b7f2a',pct:5},
  {id:'c8',k:'exp',name:'חיסכון והשקעות',color:'#a16207',pct:15,sav:true},
  {id:'c9',k:'exp',name:'שונות',color:'#64748b',pct:5},
  {id:'i1',k:'inc',name:'משכורת',color:'#00a862',sal:true},
  {id:'i2',k:'inc',name:'עבודות צד',color:'#12a5b8'},
  {id:'i3',k:'inc',name:'הכנסה אחרת',color:'#6b7f2a'},
  {id:'t1',k:'exp',name:'העברות בין חשבונות',color:'#94a3b8',int:true}];
const blank=()=>({cats:DEF().map(normCat),tx:[],items:[],rec:[],rules:{},weekly:{emails:[],on:false,freq:'month',mday:11},goal:2000,alertPct:80,budMode:'pct',su:0,profile:{name:''},ex:normEx()});
function sampleData(){
  let s=20261127;const r=()=>(s=s*16807%2147483647)/2147483647;const tx=[];
  for(let k=5;k>=0;k--){
    const ym=shiftYm(nowYm,-k),lim=k===0?T0.getDate():28,m=mIdx(ym)+1;
    const add=(day,t,a,c,n)=>{if(day<=lim)tx.push({id:rid(),d:`${ym}-${p2(day)}`,t,a:Math.round(a),c,n,img:'',u:0})};
    add(10,'inc',9800+(k%3===0?450:0),'i1','משכורת חודשית');
    if(r()>.45)add(3+Math.floor(r()*22),'inc',700+r()*2300,'i2','צילום אירוע');
    add(1,'exp',2900,'c1','שכר דירה');
    if(m%2===0)add(2,'exp',310,'c1','ארנונה');
    ['רמי לוי','שופרסל','מכולת','שוק'].forEach((n,i)=>add(4+i*7,'exp',260+r()*280,'c2',n));
    add(6,'exp',220+r()*90,'c3','דלק');add(20,'exp',190+r()*110,'c3','דלק');
    add(8,'exp',59,'c4','סלולר');add(8,'exp',99,'c4','אינטרנט');if(m%2)add(15,'exp',330+r()*140,'c4','חשמל');
    add(12,'exp',120+r()*110,'c5','מסעדה');add(23,'exp',60+r()*90,'c5','קפה ובילוי');
    if(r()>.45)add(16,'exp',150+r()*600,'c6','ציוד צילום');
    add(11,'exp',185,'c7','ביטוח בריאות');
    add(11,'exp',1500,'c8','העברה לחיסכון');
    if(r()>.5)add(24,'exp',60+r()*160,'c9','מתנה');
  }
  return {...blank(),tx};
}
function normCat(c){if(!c||typeof c!=='object')return null;const int=!!c.int,k=c.k==='inc'?'inc':'exp';return {id:String(c.id||rid()),k,name:String(c.name||'ללא שם').slice(0,40),color:HEX.test(c.color||'')?c.color:'#64748b',pct:int?0:clamp(Math.round(+c.pct||0),0,100),amt:int?0:Math.max(0,Math.min(1e7,Math.round(+c.amt||0))),sal:!int&&k==='inc'&&!!c.sal,sav:!int&&k==='exp'&&!!c.sav,int}}
function normX(x){if(!x||typeof x!=='object')return null;const o={};
  if(x.rv)o.rv=1;if(['card','bank','cash'].includes(x.ac))o.ac=x.ac;if(YMD.test(x.bd||''))o.bd=x.bd;
  if(Array.isArray(x.sp)){const sp=x.sp.map(p=>{const q={n:String(p?.n||'').trim().slice(0,30),a:Math.round(Math.abs(+p?.a||0)*100)/100};if(p?.ok)q.ok=1;if(p?.lk)q.lk=String(p.lk).slice(0,40);return q}).filter(p=>p.n&&p.a>0).slice(0,12);if(sp.length)o.sp=sp}
  if(x.lk)o.lk=String(x.lk).slice(0,40);
  if(x.in&&+x.in.n>1)o.in={i:clamp(Math.round(+x.in.i||1),1,99),n:clamp(Math.round(+x.in.n),2,99)};
  if(x.ab)o.ab=1;if(/^[A-Z]{2}$/.test(x.cc||''))o.cc=x.cc;if(x.cur)o.cur=String(x.cur).slice(0,24);
  return Object.keys(o).length?o:null}
function normTx(t){if(!t||!YMD.test(t.d))return null;const o={id:String(t.id||rid()),d:t.d,t:t.t==='inc'?'inc':'exp',a:Math.round(Math.abs(+t.a||0)*100)/100,c:String(t.c||''),n:String(t.n||'').slice(0,200),img:String(t.img||''),u:+t.u||0};const nt=String(t.note||'').slice(0,500);if(nt)o.note=nt;const tg=normTags(t.tags);if(tg.length)o.tags=tg;const xx=normX(t.x);if(xx)o.x=xx;if(t.del)o.del=1;return o}
function normBiz(b){b=b&&typeof b==='object'?b:{};const email=String(b.email||'').trim().slice(0,80);return {name:String(b.name||'').trim().slice(0,60),id:String(b.id||'').replace(/\D/g,'').slice(0,9),addr:String(b.addr||'').trim().slice(0,80),phone:String(b.phone||'').replace(/[^\d+\- ]/g,'').slice(0,20),email:/@/.test(email)?email:'',bank:String(b.bank||'').replace(/[^\d\-]/g,'').slice(0,20),next:clamp(Math.round(+b.next||1),1,999999)}}
function normDoc(r){if(!r||typeof r!=='object')return null;const id=String(r.id||'').replace(/[^a-z0-9]/gi,'').slice(0,16);if(id.length<6)return null;const a=Math.round(Math.abs(+r.a||0)*100)/100;if(!(a>0)||!(+r.n>0))return null;const pay=['cash','bank','bit','card','paypal','other'].includes(r.pay)?r.pay:'bank';const qty=clamp(Math.round((+r.qty||1)*100)/100,0.01,9999);return {id,n:Math.round(+r.n),d:YMD.test(r.d)?r.d:todayStr,who:String(r.who||'').trim().slice(0,80),whoId:String(r.whoId||'').replace(/\D/g,'').slice(0,9),whoAddr:String(r.whoAddr||'').trim().slice(0,120),what:String(r.what||'').trim().slice(0,240),qty,a,pay,ref:String(r.ref||'').trim().slice(0,80),tx:String(r.tx||'').replace(/[^a-z0-9]/gi,'').slice(0,16),void:r.void?1:0,copy:r.copy?1:0}}
function normEx(e){e=e&&typeof e==='object'?e:{};const str=(a,n=30,m=40)=>Array.isArray(a)?[...new Set(a.map(x=>String(x||'').trim().slice(0,m)).filter(Boolean))].slice(0,n):[];
  const bal=e.bal&&YMD.test(e.bal.d||'')&&isFinite(+e.bal.v)?{d:e.bal.d,v:Math.round(+e.bal.v*100)/100}:null;
  const docs=Array.isArray(e.docs)?e.docs.map(normDoc).filter(Boolean).slice(-500):[];
  docs.sort((a,b)=>a.n-b.n);
  const biz=normBiz(e.biz);const maxN=docs.reduce((m,d)=>Math.max(m,d.n),0);if(biz.next<=maxN)biz.next=maxN+1;
  return {self:str(e.self,6),own:str(e.own,20),nosub:str(e.nosub,80,60),bill:clamp(Math.round(+e.bill||10),1,28),cut:clamp(Math.round(+e.cut||7),1,28),bal,minBal:Math.round(+e.minBal||0),people:str(e.people,40,30),biz,docs}}
function normTags(a){return Array.isArray(a)?[...new Set(a.map(x=>String(x||'').replace(/,/g,' ').trim().slice(0,30)).filter(Boolean))].slice(0,8):[]}
function normRec(r){if(!r||typeof r!=='object')return null;const id=String(r.id||'').replace(/[^a-z0-9]/g,'').slice(0,8);if(id.length!==8)return null;const a=Math.round(Math.abs(+r.a||0)*100)/100;if(!(a>0))return null;const o={id,n:String(r.n||'').slice(0,60),a,t:r.t==='inc'?'inc':'exp',c:String(r.c||''),day:clamp(Math.round(+r.day||1),1,31),start:/^\d{4}-\d{2}$/.test(r.start)?r.start:nowYm,skip:Array.isArray(r.skip)?r.skip.filter(x=>/^\d{4}-\d{2}$/.test(x)).slice(-60):[],on:r.on!==false};if(/^\d{4}-\d{2}$/.test(r.end))o.end=r.end;return o}
function normRules(o){const r={};if(o&&typeof o==='object')Object.keys(o).slice(0,600).forEach(k=>{if(k&&k.length<=60&&typeof o[k]==='string')r[k]=o[k].slice(0,40)});return r}
function normWeekly(w){return {emails:Array.isArray(w?.emails)?w.emails.map(String).slice(0,5):[],on:!!w?.on,freq:['week','month','both'].includes(w?.freq)?w.freq:'month',mday:clamp(Math.round(+w?.mday||11),1,28)}}
function normIb(o){if(!o||!isFinite(+o.v))return null;const d=YMD.test(o.d)?o.d:'';const out={v:Math.round(+o.v*100)/100,ccy:String(o.ccy||'USD').slice(0,8),d,at:+o.at||0};if(isFinite(+o.pct))out.pct=Math.round(+o.pct*100)/100;return out}
function fmtIb(ib){if(!ib)return '';const n=Math.abs(ib.v).toLocaleString('he-IL',{minimumFractionDigits:2,maximumFractionDigits:2});const c=String(ib.ccy||'').toUpperCase();if(c==='ILS'||c==='NIS')return fmt(ib.v);if(c==='USD')return (ib.v<0?'−':'')+'$'+n;return (ib.v<0?'−':'')+n+' '+c}
function fmtPct(p){const n=Math.abs(p).toLocaleString('he-IL',{maximumFractionDigits:2});return (p>0?'+':p<0?'−':'')+n+'%'}
function portShown(){return !!ui.portShow}
function portNum(ib){return portShown()?fmtIb(ib):'******'}
function portPeek(text){const on=portShown();return `<button type="button" class="peek" data-act="port-peek" aria-pressed="${on}" aria-label="${on?'הסתר את שווי התיק':'הצג את שווי התיק'}">${esc(text)}</button>`}
function normItem(it){if(!it||(it.k!=='msg'&&it.k!=='pic'))return null;const id=String(it.id||'').replace(/[^a-z0-9]/gi,'').slice(0,40);if(!id)return null;const o={id,k:it.k,u:+it.u||0,by:String(it.by||'').slice(0,40),dv:String(it.dv||'').replace(/[^a-z0-9]/gi,'').slice(0,20),ts:+it.ts||0,text:String(it.text||'').slice(0,2000),img:String(it.img||'').replace(/[^a-z0-9]/gi,'').slice(0,40)};if(it.del)o.del=1;return o}
function norm(d){
  const o=blank();if(!d||typeof d!=='object')return o;
  if(Array.isArray(d.cats)){const cs=d.cats.map(normCat).filter(Boolean);if(cs.some(c=>c.k==='exp'&&!c.int)&&cs.some(c=>c.k==='inc'&&!c.int))o.cats=cs}
  if(Array.isArray(d.tx))o.tx=d.tx.map(normTx).filter(Boolean);
  if(Array.isArray(d.items))o.items=d.items.map(normItem).filter(Boolean);
  if(Array.isArray(d.rec))o.rec=d.rec.map(normRec).filter(Boolean);
  o.rules=normRules(d.rules);o.weekly=normWeekly(d.weekly);
  o.goal=d.goal===undefined?2000:Math.max(0,+d.goal||0);
  o.alertPct=clamp(+d.alertPct||80,50,100);
  o.budMode=d.budMode==='fix'?'fix':'pct';
  o.su=+d.su||0;o.profile={name:String(d.profile?.name||'').slice(0,40)};o.ex=normEx(d.ex);
  return o;
}

