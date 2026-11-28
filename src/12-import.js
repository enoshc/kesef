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
  const clean=items.map(it=>({s:String(it.s||'').replace(/[\u200e\u200f\u202a-\u202e]/g,'').trim(),x:it.x,y:it.y,w:it.w||0})).filter(it=>it.s);
  const sorted=[...clean].sort((a,b)=>b.y-a.y||b.x-a.x),lines=[];
  for(const it of sorted){const last=lines[lines.length-1];if(last&&Math.abs(last.y-it.y)<5)last.items.push(it);else lines.push({y:it.y,items:[it]})}
  const joined=l=>l.items.map(i=>i.s).join(' ');
  const hi=lines.findIndex(l=>/תאריך/.test(joined(l))&&/חובה|זכות|פעולה/.test(joined(l)));
  const right=it=>it.x+(it.w||0);
  if(hi>=0){
    const heads=[];
    for(const it of lines[hi].items){
      let key='';
      if(/תאריך/.test(it.s)&&!/ערך/.test(it.s))key='d';
      else if(/פעולה|תיאור|פרטים/.test(it.s))key='n';
      else if(/^חובה$|חובה/.test(it.s)&&it.s.length<8)key='out';
      else if(/זכות/.test(it.s)&&it.s.length<8)key='in';
      else if(/יתרה/.test(it.s))key='bal';
      if(key)heads.push({key,r:right(it)});
    }
    if(heads.some(h=>h.key==='d')&&heads.some(h=>h.key==='out'||h.key==='in')){
      const col=it=>{let b=null,d=1e9;const r=right(it);for(const h of heads){const dd=Math.abs(h.r-r);if(dd<d){d=dd;b=h}}return b&&d<90?b.key:''};
      const money=arr=>{const s=arr.join('').replace(/[₪\s]/g,'').replace(/−/g,'-');const m=s.match(/\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+\.\d{2}/);return m?m[0]:''};
      const out=[];
      for(const l of lines.slice(hi+1)){
        const cell={d:[],n:[],out:[],in:[]};
        for(const it of [...l.items].sort((a,b)=>right(b)-right(a))){const k=col(it);if(cell[k])cell[k].push(it.s)}
        const d=(cell.d.join('').match(/\d{1,2}[./]\d{1,2}[./]\d{2,4}/)||[])[0];
        const debit=money(cell.out),credit=money(cell.in);
        if(!d||(!debit&&!credit))continue;
        const n=cell.n.join(' ').replace(/\s+/g,' ').trim().slice(0,120);
        if(/סה"?כ|יתרת פתיחה|יתרת סגירה/.test(n))continue;
        out.push([d,n,debit,credit]);
      }
      if(out.length)return [['תאריך','תיאור','חובה','זכות'],...out];
    }
  }
  const out=[];
  for(const l of lines){
    const bits=[];
    for(const it of [...l.items].sort((a,b)=>a.x-b.x)){const s=it.s;if(!s)continue;const prev=bits[bits.length-1];
      if(prev&&(s==='-'||s==='−')&&/^\d[\d,]*\.\d{2}$/.test(prev.s)){prev.s+='-';continue}
      if(prev&&/^[-−]$/.test(prev.s)&&/^\d[\d,]*\.\d{2}$/.test(s)){prev.s=s+'-';continue}
      bits.push({s,x:it.x,r:right(it)})}
    const date=bits.find(b=>/^\d{1,2}[./]\d{1,2}[./]\d{2,4}$/.test(b.s));
    const amts=bits.filter(b=>/^₪?\d{1,3}(?:,\d{3})*\.\d{2}-?$|^₪?\d+\.\d{2}-?$/.test(b.s.replace(/₪/g,''))||/^₪/.test(b.s)&&/\d/.test(b.s));
    const plain=amts.filter(b=>!/^₪/.test(b.s));
    if(!date||!plain.length)continue;
    const mov=plain.slice().sort((a,b)=>b.r-a.r)[0];
    const desc=bits.filter(b=>b!==date&&!amts.includes(b)).map(b=>b.s).join(' ').replace(/\s+/g,' ').trim();
    if(/סה"?כ|יתרת פתיחה|יתרת סגירה|^תאריך$/.test(desc))continue;
    out.push([date.s,desc.slice(0,120),mov.s.replace(/₪/g,'')]);
  }
  return out.length?[['תאריך','תיאור','סכום'],...out]:null;
}
async function pdfToAoa(buf){
  const pdf=await pdfjsLib.getDocument({data:new Uint8Array(buf)}).promise;
  const items=[];
  for(let p=1;p<=pdf.numPages;p++){
    const tc=await (await pdf.getPage(p)).getTextContent();
    tc.items.forEach(it=>{if(!it.str||!String(it.str).trim())return;items.push({s:it.str,x:it.transform[4],y:it.transform[5]+p*100000,w:it.width||0})});
  }
  if(!items.length)return null;
  return pdfRows(items);
}
