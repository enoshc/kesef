/* ---------- import ---------- */
const IMP={name:'',wb:null,sheet:'',aoa:[],hdr:0,map:{},opts:{auto:true,newCats:true,dedupe:true,defType:'exp',skipCard:false},parsed:null};
const CARDPAY=/חיוב כרטיס|מקס איט|ישראכרט|isracard|כאל |לאומי קארד|אמריקן אקספרס|דיינרס|חיוב חודשי כרטיס/i;
const FIELDS=[['d','תאריך'],['n','תיאור'],['o','הערה'],['a','סכום'],['out','סכום הוצאה (חובה)'],['in','סכום הכנסה (זכות)'],['t','סוג (הכנסה/הוצאה)'],['c','קטגוריה']];
const HRX={d:/תאריך|date|^יום$/i,n:/תיאור|פירוט|בית ה?עסק|שם ה?עסק|description|desc|payee|פרטים|אסמכתא.*תיאור/i,o:/^הער|note|memo|remark/i,a:/סכום|amount|sum|סה"?כ|total/i,out:/חובה|debit|withdraw|הוצאה|חיוב/i,in:/זכות|credit|deposit|זיכוי|הכנסה/i,t:/^סוג$|type|^סוג תנועה/i,c:/קטגוריה|category|ענף/i};
const RULES=[['תחבורה ודלק',/תחנת (?:ד|סו|פז)/],
 ['בילויים ומסעדות',/קופי|coffee|cafe|פסטה|פאדתאי|גלידר|\bbar\b|ביסטרו|פינתי|תנדי|הצרפתי|מאפה|בייגל|שניצל|סטייק|ראמן|פרנצ'וק|מועדון לינקולן/i],
 ['ציוד ועבודה',/פוטו|photo|alipay/i],
 ['סופר ואוכל',/גדרון|כוורת|ביסטופ|עיר הבה"?דים|שופרסל|רמי לוי|ויקטורי|יוחננוף|אושר עד|מגה|טיב טעם|חצי חינם|יינות ביתן|סופר|מכולת|קרפור|carrefour|פרש מרקט|מאפי|ירקות|קצביה|מש - קר|נאייקס|מכונות אוטומטיות|פיצוחי|המשביע|מינימרקט|ממתקי/i],
 ['תחבורה ודלק',/פז |פז\/|פזYELLOW|yellow|סונול|דור אלון|דלק|רב.?קו|רכבת|אגד|gett|מונית|חניון|חניונים|פנגו|pango|cellopark|סלופארק|כביש 6|נתיבי|מוסך|אופנועים|טסט|רכב|תחבורה|רישוי/i],
 ['חשבונות ותקשורת',/סלקום|פרטנר|פלאפון|הוט |hot |בזק|גולן טלקום|we4g|חברת החשמל|חשמל|מקורות|תאגיד מים|ארנונה|סופרגז|אמישראגז|netflix|spotify|apple\.com|google|מועצה|עירי/i],
 ['בילויים ומסעדות',/ארומה|קפה|מקדונלד|בורגר|פיצה|וולט|wolt|תן ביס|10bis|מסעד|סינמה|קולנוע|גלידה|שווארמה|פלאפל|בר |אז בר|סביח|חומוס|סושי|GO OUT|כרטיסים|tickets|הופעות/i],
 ['בריאות וביטוחים',/מכבי|כללית|מאוחדת|לאומית|סופר.?פארם|בי פארם|פארם|ביטוח|הראל|מגדל|הפניקס|מנורה|רופא|מרפאה|אופטיקה/i],
 ['מגורים ושכירות',/שכירות|שכר דירה|ועד בית|משכנתא/i],
 ['חיסכון והשקעות',/חיסכון|השקע|גמל|קרן השתלמות|פיקדון|פקדון/i],
 ['ציוד ועבודה',/ksp|קי אס פי|באג |איבורי|ivory|מחסני חשמל|צילום|canon|קנון|amazon|אמזון|aliexpress|עלי אקספרס|temu|davinci|adobe|runway|מחשבים|ציוד משרדי/i]];
const IRULES=[['משכורת',/משכורת|שכר עבודה|salary|payroll/i]];
function okDate(y,m,d){y=+y;m=+m;d=+d;if(y<1990||y>2100||m<1||m>12||d<1||d>31)return '';return `${y}-${p2(m)}-${p2(d)}`}
function cellDate(v){
  if(v instanceof Date&&!isNaN(v))return okDate(v.getFullYear(),v.getMonth()+1,v.getDate());
  if(typeof v==='number'&&v>20000&&v<80000){const d=new Date(Math.round((v-25569)*864e5));return okDate(d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate())}
  const s=String(v??'').trim();let m;
  if((m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/)))return okDate(m[1],m[2],m[3]);
  if((m=s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/))){let y=+m[3];if(y<100)y+=2000;return okDate(y,m[2],m[1])}
  return '';
}
function num(v){
  if(typeof v==='number')return v;let s=String(v??'').trim();if(!s)return 0;
  const neg=/^[-−]|[-−]$|^\(.*\)$/.test(s);s=s.replace(/[^\d.,]/g,'');
  if(s.includes(',')&&s.includes('.'))s=s.replace(/,/g,'');else if(/^\d{1,3}(,\d{3})+$/.test(s))s=s.replace(/,/g,'');else s=s.replace(',','.');
  const n=parseFloat(s)||0;return neg?-n:n;
}
function guessMap(){
  const h=(IMP.aoa[IMP.hdr]||[]).map(x=>String(x??'').trim());const used=new Set(),m={};
  for(const f of ['d','c','t','out','in','a','n','o']){const i=h.findIndex((x,j)=>!used.has(j)&&x&&HRX[f].test(x));if(i>=0){m[f]=i;used.add(i)}}
  if(m.a===undefined&&m.out===undefined&&m.in===undefined){const r=IMP.aoa.slice(IMP.hdr+1,IMP.hdr+20);const ncol=Math.max(0,...IMP.aoa.map(r=>r.length));for(let j=0;j<ncol;j++){if(used.has(j))continue;if(r.filter(x=>typeof x[j]==='number'||/^[-−]?[\d,.]+$/.test(String(x[j]??'').trim())).length>=r.length*.6&&r.length){m.a=j;used.add(j);break}}}
  if(m.d===undefined){const r=IMP.aoa.slice(IMP.hdr+1,IMP.hdr+20);const ncol=Math.max(0,...IMP.aoa.map(r=>r.length));for(let j=0;j<ncol;j++){if(!used.has(j)&&r.length&&r.filter(x=>cellDate(x[j])).length>=r.length*.6){m.d=j;used.add(j);break}}}
  IMP.map=m;
}
function findHeader(){let best=0,score=0;IMP.aoa.slice(0,20).forEach((r,i)=>{const sc=r.filter(x=>Object.values(HRX).some(rx=>rx.test(String(x??'').trim()))).length;if(sc>score){score=sc;best=i}});IMP.hdr=score>=2?best:0}
function loadSheet(){const ws=IMP.wb.Sheets[IMP.sheet];IMP.aoa=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:'',blankrows:false});findHeader();guessMap();parseImp();renderImport();}
function ruleCat(n,kind){for(const [name,rx] of (kind==='inc'?IRULES:RULES))if(rx.test(n)){const c=S.cats.find(x=>x.k===kind&&x.name===name);if(c)return c.id}return ''}
let pdfP=null;
function loadPdf(){if(window.pdfjsLib)return Promise.resolve();return pdfP||(pdfP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';res()};s.onerror=()=>{pdfP=null;rej(new Error('pdf'))};document.head.appendChild(s)}))}
function pdfRows(items){
  const sorted=[...items].sort((a,b)=>b.y-a.y||a.x-b.x),lines=[];
  for(const it of sorted){const last=lines[lines.length-1];if(last&&Math.abs(last.y-it.y)<3)last.items.push(it);else lines.push({y:it.y,items:[it]})}
  const out=[];
  for(const l of lines){
    const bits=[];
    for(const it of [...l.items].sort((a,b)=>a.x-b.x)){const s=String(it.s||'').trim();if(!s)continue;const prev=bits[bits.length-1];
      if(prev&&(s==='-'||s==='−')&&/^\d[\d,]*\.\d{2}$/.test(prev.s)){prev.s+='-';continue}
      if(prev&&/^[-−]$/.test(prev.s)&&/^\d[\d,]*\.\d{2}$/.test(s)){prev.s=s+'-';continue}
      bits.push({s,x:it.x})}
    const date=bits.find(b=>/^\d{1,2}[./]\d{1,2}[./]\d{2,4}$/.test(b.s));
    const amts=bits.filter(b=>/^\d{1,3}(?:,\d{3})*\.\d{2}-?$|^\d+\.\d{2}-?$/.test(b.s));
    if(!date||!amts.length)continue;
    const mov=amts.length>1?amts.slice().sort((a,b)=>b.x-a.x)[0]:amts[0];
    const desc=bits.filter(b=>b!==date&&b!==mov&&!amts.includes(b)).map(b=>b.s).join(' ').replace(/\s+/g,' ').trim();
    if(/סה"?כ|יתרת פתיחה|יתרת סגירה|^תאריך$/.test(desc))continue;
    out.push([date.s,desc.slice(0,120),mov.s]);
  }
  return out.length?[['תאריך','תיאור','סכום'],...out]:null;
}
async function pdfToAoa(buf){
  const pdf=await pdfjsLib.getDocument({data:new Uint8Array(buf)}).promise;
  const items=[];
  for(let p=1;p<=pdf.numPages;p++){
    const tc=await (await pdf.getPage(p)).getTextContent();
    tc.items.forEach(it=>{if(!it.str||!String(it.str).trim())return;items.push({s:it.str,x:it.transform[4],y:it.transform[5]+p*100000})});
  }
  if(!items.length)return null;
  return pdfRows(items);
}
