/* ---------- smart import: max credit card + Pepper bank account ---------- */
const SRX={pmax:/חיוב כרטיס מקס|מקס איט/,invest:/INTERACTIVE|IBKR|קנית ני"?ע|מכירת ני"?ע|פעולה במטח/i,sal:/משכורת|בל-מילואים|מת"?ש|מת ש חובה|מילואים|שכר עבודה/,
  org:/בע"?מ|בעמ|קבוצת|מרכז|אגודה|עמותה|בנק|ביטוח|כללית|קרן|חברת|מועצה|עירי|האגודה|שירותי|שרותי/,
  person:/BIT|PAYBOX|פייבוקס/i,biz:/בע"?מ|בעמ/,
  travel:/מט"ח|airlines|אל על|ELAL|booking\.com|hotel|hostel|agoda|trip\.com|12go|airalo|airgsm|holafly|budgetair|travix|airbnb|נתב"ג|duty free|היינמן|evisa|ivisa|klook|getyourguide|2c2p/i,
  insur:/ביטוח|ליברה|הראל|מגדל|הפניקס|מנורה|פספורטכארד|איי\.די\.איי נסיעות/};
const MAXCAT={'מזון וצריכה':'סופר ואוכל','מסעדות, קפה וברים':'בילויים ומסעדות','דלק, חשמל וגז':'תחבורה ודלק','תחבורה ורכבים':'תחבורה ודלק','חשמל ומחשבים':'ציוד ועבודה','פנאי, בידור וספורט':'בילויים ומסעדות','ביטוח':'בריאות וביטוחים','רפואה ובתי מרקחת':'בריאות וביטוחים','עירייה וממשלה':'חשבונות ותקשורת','שירותי תקשורת':'חשבונות ותקשורת','ספרים ודפוס':'ציוד ועבודה','טיסות ותיירות':'חופשות וטיולים','העברת כספים':'העברות לאנשים'};
const NEWCAT={'חופשות וטיולים':['exp','#0b6e99'],'העברות לאנשים':['exp','#d6409f'],'העברות מאנשים':['inc','#12a5b8'],'העברות בין חשבונות':['int','#94a3b8'],'חיסכון והשקעות':['sav','#a16207'],'עבודות צד':['inc','#12a5b8'],'הכנסה אחרת':['inc','#6b7f2a'],'משכורת':['inc','#00a862'],'שונות':['exp','#64748b']};
const PLATFORM=new Set(['google','paypal','apple','amazon','bit','paybox']),GENW=new Set(['העברה','תשלום','בע','בעמ','il','ie','us','lu','gb','nl','cy','th','la','vn','lk','ge','com','www','co','the','ltd','inc','plan','standard']);
const skelW=w=>/[א-ת]/.test(w)?w.replace(/[יו]/g,''):w;
function nkey(s){s=String(s||'').toLowerCase().trim();if(/מט"ח|מט״ח/.test(s))return ['fx'];if(/עמלת|עמלה|החזר עמ\.|עמ\.ח/.test(s))return ['fee'];
  s=s.replace(/^(?:העברה|תשלום)\s+/,'').replace(/^[מל](?=[א-ת]{2})/,'').replace(/[^a-zא-ת ]/g,' ');return s.split(/\s+/).filter(x=>x.length>1&&!GENW.has(x)).map(skelW)}
function sameM(a,b){const wa=nkey(a),wb=nkey(b);if(!wa.length||!wb.length)return false;if(PLATFORM.has(wa[0])||PLATFORM.has(wb[0]))return wa.length>1&&wa[0]===wb[0]&&wa[1]===wb[1];
  if(wa[0]===wb[0]&&wa[0].length>=2)return true;if(wa.length>1&&wb.length>1&&wa[0]===wb[0]&&wa[1]===wb[1])return true;const sb=new Set(wb);return wa.filter(x=>sb.has(x)).length>=2}
const ruleName=n=>{for(const [c,rx] of RULES)if(rx.test(n))return c;return ''};
const sheetAoa=(wb,n)=>XLSX.utils.sheet_to_json(wb.Sheets[n],{header:1,raw:true,defval:'',blankrows:false});
function detectFmt(wb){for(const n of wb.SheetNames){for(const r of sheetAoa(wb,n).slice(0,15)){const h=r.map(x=>String(x??'').trim());if(h.includes('שם בית העסק')&&h.some(x=>/^סכום חיוב/.test(x)))return 'max';if(h[0]==='תאריך'&&h.includes('תיאור')&&h.includes('סכום')&&h.includes('יתרה'))return 'pepper'}}return null}
function parseMaxWb(wb){const out=[];wb.SheetNames.forEach(sn=>{const a=sheetAoa(wb,sn),hi=a.findIndex(r=>r.some(x=>String(x).trim()==='שם בית העסק'));if(hi<0)return;
  const h=a[hi].map(x=>String(x??'').trim()),ix=k=>h.findIndex(x=>x===k||x.startsWith(k)),I={d:ix('תאריך עסקה'),n:ix('שם בית העסק'),c:ix('קטגוריה'),card:ix('4 ספרות'),typ:ix('סוג עסקה'),a:ix('סכום חיוב'),cur:ix('מטבע חיוב'),oa:ix('סכום עסקה מקורי'),ocur:ix('מטבע עסקה מקורי'),bd:ix('תאריך חיוב'),note:ix('הערות'),how:ix('אופן ביצוע')};
  const g=(r,k)=>I[k]>=0?String(r[I[k]]??'').trim():'';
  a.slice(hi+1).forEach(r=>{const d=cellDate(r[I.d]),amt=num(r[I.a]);if(!d||!amt)return;out.push({src:'max',sheet:sn,d,n:g(r,'n').replace(/\s{2,}/g,' ').slice(0,120),mcat:g(r,'c'),card:g(r,'card'),typ:g(r,'typ'),a:amt,cur:g(r,'cur')||'₪',oa:I.oa>=0?num(r[I.oa]):0,ocur:g(r,'ocur'),bd:I.bd>=0?cellDate(r[I.bd]):'',note:g(r,'note'),how:g(r,'how')})})});
  return out}
function parsePepperWb(wb){const out=[];let owner='';wb.SheetNames.forEach(sn=>{const a=sheetAoa(wb,sn);a.slice(0,8).forEach(r=>{const i=r.findIndex(x=>/שם לקוח/.test(String(x)));if(i>=0&&r[i+1])owner=String(r[i+1]).trim()});
  const hi=a.findIndex(r=>String(r[0]).trim()==='תאריך'&&r.some(x=>String(x).trim()==='יתרה'));if(hi<0)return;const h=a[hi].map(x=>String(x??'').trim()),ix=k=>h.indexOf(k),I={d:ix('תאריך'),n:ix('תיאור'),a:ix('סכום'),bal:ix('יתרה')};
  a.slice(hi+1).forEach((r,k)=>{const d=cellDate(r[I.d]),amt=num(r[I.a]);if(!d||!amt)return;out.push({src:'pepper',d,n:String(r[I.n]??'').trim().slice(0,120),a:amt,bal:I.bal>=0&&r[I.bal]!==''?num(r[I.bal]):null,k})})});
  return {rows:out,owner}}
function selfTest(names){const toks=names.map(n=>String(n).trim().split(/\s+/).filter(x=>x.length>1)).filter(w=>w.length>=2).map(w=>[w[0],w[w.length-1]]);return s=>!!s&&toks.some(([f,l])=>s.includes(f)&&s.includes(l))}
function smartRun(){
  const SM=IMP.smart,o=SM.opts,M=[],Pp=[];let owner='';
  SM.files.forEach(f=>{if(f.fmt==='max')M.push(...parseMaxWb(f.wb));else{const p=parsePepperWb(f.wb);Pp.push(...p.rows);if(p.owner)owner=p.owner}});
  if(owner&&!SM.ownerSet){SM.ownerSet=1;if(!o.self.includes(owner))o.self.unshift(owner)}
  const isSelf=selfTest(o.self),own=o.own,rows=[],skip=[],hasMax=M.length>0||TX().some(t=>acct(t)==='card');
  const add=(r)=>{rows.push(r);return r};
  const dd=d=>d.split('-').reverse().join('/');
  // max rows
  M.forEach(m=>{
    if(m.cur&&m.cur!=='₪'){skip.push({d:m.d,n:m.n,a:-m.a,src:'max',why:`עסקה ב־${m.cur} מארנק המט״ח. הכסף כבר נספר ברכישת המט״ח בשקלים`});return}
    const t=m.a>0?'exp':'inc',inst=m.note.match(INRX);let kind=t==='inc'?'refund':'buy';
    if(/צובר ושב/.test(m.n))kind=m.a>0?'save':'unsave';else if(/מכירת מט"ח/.test(m.n))kind='refund';else if(t==='exp'&&isSelf(m.note))kind='self';
    const abroad=m.sheet.startsWith('עסקאות חו')&&m.how!=='אינטרנט'&&!/\bIL$/.test(m.n),cc=(m.n.match(/\s([A-Z]{2})\s*$/)||[])[1];
    const x={ac:'card'};if(m.bd)x.bd=m.bd;if(inst)x.in={i:+inst[1],n:+inst[2]};if(m.ocur&&m.ocur!=='₪')x.cur=`${m.oa} ${m.ocur}`;if(abroad){x.ab=1;if(cc&&CC[cc])x.cc=cc}
    const note=[m.note,x.cur||'',m.bd?'חויב '+dd(m.bd):'',m.card?'כרטיס '+m.card:''].filter(Boolean).join(' · ');
    add({d:m.typ==='תשלומים'&&m.bd?m.bd:m.d,t,a:Math.abs(m.a),n:m.n,note,tags:['max'],x,src:'max',kind,mcat:m.mcat,abroad})});
  // pepper rows: skip card bills, drop debits that also appear in the max file
  const pool=M.filter(m=>(!m.cur||m.cur==='₪')&&m.bd),used=new Set();const pmaxRows=[];
  Pp.forEach(p=>{
    if(SRX.pmax.test(p.n)){pmaxRows.push(p);if(o.skipCard)skip.push({d:p.d,n:p.n,a:p.a,src:'pepper',why:hasMax?'חיוב או זיכוי של max. העסקאות עצמן נכללות מהפירוט':'חיוב של כרטיס האשראי. בטל את הסימון למעלה אם אין לך פירוט'});else add({d:p.d,t:p.a<0?'exp':'inc',a:Math.abs(p.a),n:p.n,note:'חיוב כרטיס אשראי, בלי פירוט',tags:['pepper'],x:{ac:'bank'},src:'pepper',kind:p.a<0?'buy':'refund'});return}
    let best=-1,gap=9;pool.forEach((m,j)=>{if(used.has(j)||Math.abs(m.a+p.a)>.005)return;const g=Math.abs(dayDiff(m.bd,p.d));if(g<=3&&g<gap){gap=g;best=j}});
    if(best>=0){used.add(best);skip.push({d:p.d,n:p.n,a:p.a,src:'pepper',why:`כפולה: אותה עסקה מופיעה בפירוט max (${pool[best].n}, ${dd(pool[best].d)})`});return}
    const t=p.a>0?'inc':'exp',n=p.n;let kind;
    if(isSelf(n)||own.has(n))kind='self';else if(SRX.invest.test(n))kind=t==='exp'?'save':'unsave';else if(/הפקדה לחיסכון/.test(n))kind='save';else if(/משיכה מחיסכון/.test(n))kind='unsave';
    else if(t==='inc'&&SRX.sal.test(n))kind='salary';else if(t==='inc'&&/צ'ק|שיק/.test(n))kind='org';else if(SRX.person.test(n))kind='person';else if(/^העברה (?:מ|ל)/.test(n))kind=SRX.org.test(n)?'org':'person';else kind=t==='exp'?'buy':'refund';
    add({d:p.d,t,a:Math.abs(p.a),n,note:'',tags:['pepper'],x:{ac:'bank'},src:'pepper',kind})});
  // card bills that have no detail in the max file
  if(M.length&&pmaxRows.length&&o.skipCard){const ex=new Map(),pd=new Map();pool.forEach((m,j)=>{if(!used.has(j))ex.set(m.bd,(ex.get(m.bd)||0)+m.a)});pmaxRows.forEach(p=>pd.set(p.d,(pd.get(p.d)||0)+p.a));
    const res=new Map();[...new Set([...ex.keys(),...pd.keys()])].forEach(D=>res.set(D,Math.round(((pd.get(D)||0)+(ex.get(D)||0))*100)/100));
    const ks=[...res.keys()].sort(),first=pool.length?pool.map(m=>m.bd).sort()[0]:'';
    ks.filter(D=>res.get(D)<-.5).forEach(D=>{for(const E of ks)if(res.get(E)>.5&&Math.abs(dayDiff(D,E))<=4&&Math.abs(res.get(D)+res.get(E))<=.5){res.set(D,0);res.set(E,0);break}});
    ks.forEach(D=>{const r=res.get(D);if(r<-.5)add({d:D,t:'exp',a:-r,n:'חיוב max ללא פירוט',note:D<=first?'חיוב max מלפני התקופה שבקובץ הפירוט':'חלק מחיוב max שלא מופיע בפירוט (תשלומים על עסקה ישנה, ריבית או עמלה)',tags:['pepper'],x:{ac:'bank'},src:'pepper',kind:'buy',fixed:'שונות'});
      else if(r>.5&&(pd.get(D)||0)>0&&!(ex.get(D)||0))add({d:D,t:'inc',a:r,n:'זיכוי מ־max ללא פירוט',note:'זיכוי מ־max שלא מופיע בפירוט',tags:['pepper'],x:{ac:'bank'},src:'pepper',kind:'refund',fixed:'שונות'})})}
  // categories
  const ruleOf=n=>{const id=S.rules[mkey(n)],c=id&&cat(id);return c?{id:c.id,name:c.name,kind:catKind(c)}:null};
  const spec=(name,kind)=>({name,kind:kind||NEWCAT[name]?.[0]||'exp'});
  rows.forEach(r=>{const n=r.n,k=r.kind;let c=null;
    if(r.fixed)c=spec(r.fixed,'exp');
    else if(k==='self')c=spec('העברות בין חשבונות','int');
    else if(k==='save'||k==='unsave')c=spec('חיסכון והשקעות','sav');
    else if(k==='salary')c=spec('משכורת','inc');
    else if(r.t==='exp'){c=ruleOf(n);if(c&&c.kind==='inc')c=null;
      if(!c){if(SRX.insur.test(n)||r.mcat==='ביטוח')c=spec('בריאות וביטוחים');else if(SRX.travel.test(n)||r.mcat==='טיסות ותיירות'||r.abroad)c=spec('חופשות וטיולים');
        else if(k==='person'||(r.src==='max'&&r.mcat==='העברת כספים'&&/BIT|PAYBOX|העברה/i.test(n)))c=spec('העברות לאנשים');else c=spec(ruleName(n)||MAXCAT[r.mcat]||'שונות')}}
    else if(k==='person')c=spec('העברות מאנשים','inc');
    else r.match=1;
    r.cat=c});
  // refunds and credits: take the category of the purchase they belong to
  const exist=TX().filter(t=>t.t==='exp'&&(kd(t)==='exp'||kd(t)==='sav'));
  rows.filter(r=>r.match).forEach(f=>{const strict=f.kind==='org',ok=e=>{const g=dayDiff(e.d,f.d);return g>=-3&&g<=150},m=e=>strict?nkey(f.n).length>1&&nkey(f.n).slice(0,2).join(' ')===nkey(e.n).slice(0,2).join(' '):sameM(f.n,e.n);
    const cand=[...rows.filter(e=>e.t==='exp'&&e.cat&&e.cat.kind!=='int'&&e.cat.kind!=='inc'&&ok(e)&&m(e)).map(e=>({d:e.d,a:e.a,n:e.n,cat:e.cat})),...exist.filter(e=>ok(e)&&m(e)).map(e=>({d:e.d,a:e.a,n:e.n,cat:{id:e.c,name:cat(e.c)?.name,kind:kd(e)}}))];
    cand.sort((a,b)=>(Math.abs(a.a-f.a)<.01?0:1)-(Math.abs(b.a-f.a)<.01?0:1)||Math.abs(dayDiff(a.d,f.d))-Math.abs(dayDiff(b.d,f.d)));
    if(cand.length){f.cat=cand[0].cat;f.refOf=cand[0];f.note=[f.note,`זיכוי על ${cand[0].n}, ${dd(cand[0].d)}`].filter(Boolean).join(' · ');return}
    if(f.kind==='org'){f.cat=spec(SRX.biz.test(f.n)?'עבודות צד':'הכנסה אחרת','inc');return}
    const rc=ruleOf(f.n);f.cat=rc&&rc.kind!=='inc'?rc:spec(ruleName(f.n)||MAXCAT[f.mcat]||'שונות')});
  // already in the app (same row, or the live notification of the same charge)
  const seen=new Set(TX().map(t=>`${t.d}|${t.t}|${(+t.a).toFixed(2)}|${(t.n||'').trim()}`)),autos=TX().filter(t=>(t.tags||[]).includes('אוטומטי')),takenA=new Set(),upg=[];
  let dupN=0,autoN=0;
  rows.forEach(r=>{if(!o.dedupe)return;if(seen.has(`${r.d}|${r.t}|${r.a.toFixed(2)}|${r.n.trim()}`)){r.dup='exists';dupN++;return}
    const tol=t=>t.x?.cur?Math.max(1,t.a*.06):Math.max(.01,t.a*.005);
    const a=autos.find(t=>!takenA.has(t.id)&&t.t===r.t&&Math.abs(t.a-r.a)<=tol(t)&&Math.abs(dayDiff(t.d,r.d))<=3&&(acct(t)===''||acct(t)===r.x.ac));
    if(a){takenA.add(a.id);r.dup='auto';autoN++;upg.push({id:a.id,x:r.x})}});
  const cnt={exp:0,inc:0,ref:0,int:0,sav:0};rows.filter(r=>!r.dup).forEach(r=>{const k=r.cat.kind;if(k==='int')cnt.int++;else if(k==='sav')cnt.sav++;else if(k==='inc')cnt.inc++;else if(r.t==='inc')cnt.ref++;else cnt.exp++});
  const pRows=Pp.filter(p=>p.bal!==null).sort((a,b)=>a.d<b.d?1:a.d>b.d?-1:a.k-b.k),bal=pRows.length?{d:pRows[0].d,v:pRows[0].bal}:null;
  const orgs=new Map();rows.filter(r=>r.src==='pepper'&&(r.kind==='org'||r.kind==='self'&&own.has(r.n))).forEach(r=>{const g=orgs.get(r.n)||{n:r.n,a:0,c:0};g.a+=r.t==='inc'?r.a:-r.a;g.c++;orgs.set(r.n,g)});
  SM.res={rows:rows.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0),skip,cnt,dupN,autoN,upg,bal,owner,orgs:[...orgs.values()].sort((a,b)=>Math.abs(b.a)-Math.abs(a.a)),nMax:M.length,nPep:Pp.length,pmaxN:pmaxRows.length,hasMax};
}
function renderSmart(b){
  const SM=IMP.smart,R=SM.res,o=SM.opts,good=R.rows.filter(r=>!r.dup),dd=d=>d.split('-').reverse().join('/'),kn=r=>r.cat.kind==='int'?'העברה':r.cat.kind==='sav'?(r.t==='inc'?'משיכה':'חיסכון'):r.cat.kind==='inc'?'הכנסה':r.t==='inc'?'זיכוי':'';
  const exist=new Set(S.cats.map(c=>c.name)),newc=[...new Set(good.map(r=>r.cat.name))].filter(n=>!exist.has(n));
  const fl=ui.impF||'all',F={all:()=>1,ref:r=>r.cat.kind!=='inc'&&r.cat.kind!=='int'&&r.t==='inc',int:r=>r.cat.kind==='int',sav:r=>r.cat.kind==='sav',inc:r=>r.cat.kind==='inc',exp:r=>r.cat.kind==='exp'&&r.t==='exp'};
  const shown=good.filter(F[fl]||F.all);
  b.innerHTML=`<div class="ch"><h2>${SM.files.map(f=>f.fmt==='max'?`פירוט max${f.name?'':''}`:'עו״ש Pepper').join(' + ')}</h2></div>
<p class="hint">זיהיתי את הקבצים לבד: ${R.nMax?`${R.nMax} שורות מ־max (כל הגיליונות)`:''}${R.nMax&&R.nPep?' ו־':''}${R.nPep?`${R.nPep} שורות מ־Pepper`:''}. ${R.nMax&&!R.nPep?'אם תבחר גם את קובץ ה־Pepper יחד, אבדוק שאין כפילויות ביניהם.':''}${R.nPep&&!R.nMax?'אפשר לבחור יחד גם את קובץ הפירוט של max, ואז כל חיוב חודשי יפורק לעסקאות.':''}</p>
<div class="smsum">
<div><b>${R.cnt.exp}</b><span>הוצאות</span></div><div><b>${R.cnt.ref}</b><span>זיכויים</span><small>מקטינים את ההוצאה בקטגוריה</small></div><div><b>${R.cnt.inc}</b><span>הכנסות</span></div><div><b>${R.cnt.sav}</b><span>חיסכון והשקעות</span></div><div><b>${R.cnt.int}</b><span>בין החשבונות שלך</span><small>לא נספרות</small></div>
</div>
${R.skip.length||R.dupN||R.autoN?`<details class="smskip"><summary>${[R.skip.length?`${R.skip.length} שורות דולגו כדי לא לספור פעמיים`:'',R.dupN?`${R.dupN} כבר קיימות באפליקציה`:'',R.autoN?`${R.autoN} כבר נקלטו מההודעות (יקבלו את פרטי החיוב)`:''].filter(Boolean).join(', ')}</summary>
${R.skip.slice(0,60).map(s=>`<div class="trow"><span>${esc(s.n)}<small>${esc(dd(s.d))} · ${esc(s.why)}</small></span><b>${esc(fmt(Math.abs(s.a)))}</b></div>`).join('')}${R.skip.length>60?`<p class="hint">ועוד ${R.skip.length-60}…</p>`:''}</details>`:''}
<label class="chk"><input type="checkbox" data-sopt="dedupe"${o.dedupe?' checked':''}>לדלג על תנועות שכבר באפליקציה, כולל חיובים שנקלטו לבד מההודעות</label>
${R.pmaxN?`<label class="chk"><input type="checkbox" data-sopt="skipCard"${o.skipCard?' checked':''}>לדלג על ${R.pmaxN} החיובים החודשיים של max בבנק${R.hasMax?', כי העסקאות עצמן כבר בפירוט':'. סמן רק אם יש לך את פירוט max'}</label>`:''}
${R.nPep?`<label class="lbl" for="smSelf" style="margin-top:10px">השם שלך כמו שמופיע בהעברות, כדי לזהות העברות בין החשבונות שלך</label><input class="field" id="smSelf" value="${esc(o.self.join(', '))}" placeholder="למשל: ישראל ישראלי">`:''}
${R.orgs.length?`<div class="lbl" style="margin-top:12px">העברות מגופים. אם אחד מהם הוא חשבון שלך (בנק אחר, ארנק), סמן אותו והוא לא ייספר:</div>${R.orgs.slice(0,12).map(g=>`<label class="chk"><input type="checkbox" data-own="${esc(g.n)}"${o.own.has(g.n)?' checked':''}>${esc(g.n)} <span class="hint" style="margin:0">(${g.c} פעמים, ${g.a>0?'נכנסו':'יצאו'} ${esc(fmt(Math.abs(g.a)))})</span></label>`).join('')}`:''}
${R.bal?`<p class="hint" style="margin-top:10px">היתרה בבנק ב־${esc(dd(R.bal.d))} הייתה ${esc(fmt(R.bal.v))}. אשמור אותה כנקודת התחלה לבדיקת היתרה במסך "בנק וכרטיס".</p>`:''}
${newc.length?`<p class="hint">ייווצרו קטגוריות חדשות: ${newc.map(esc).join(', ')}.</p>`:''}
<div class="seg" id="smF" style="margin:12px 0 8px;flex-wrap:wrap">${Object.entries({all:'הכול',exp:'הוצאות',ref:'זיכויים',inc:'הכנסות',sav:'חיסכון',int:'העברות'}).map(([k,l])=>`<button type="button" data-v="${k}" aria-pressed="${fl===k}">${l}</button>`).join('')}</div>
<div class="sheet prev"><div class="scroll"><table><thead><tr><th>תאריך</th><th>תיאור</th><th style="text-align:end">סכום</th><th>קטגוריה</th></tr></thead><tbody>${shown.slice(-40).reverse().map(r=>{const c=S.cats.find(x=>x.name===r.cat.name);return `<tr><td>${esc(dd(r.d))}</td><td class="n">${esc(r.n)}${r.refOf?`<small class="hint" style="display:block;margin:0">על ${esc(r.refOf.n)}</small>`:''}</td><td class="num${r.t==='inc'?' okt':''}">${r.t==='inc'?'+':''}${fmt(r.a)}</td><td><i class="sw" style="background:${c?col(c):NEWCAT[r.cat.name]?.[1]||'#64748b'}"></i> ${esc(r.cat.name)}${kn(r)?` <span class="bdg">${kn(r)}</span>`:''}</td></tr>`}).join('')||'<tr><td colspan="4" class="empty">אין שורות בסינון הזה.</td></tr>'}</tbody></table></div></div>
<p class="hint" style="margin:6px 0 0">מוצגות ${Math.min(40,shown.length)} האחרונות מתוך ${shown.length}.</p>
<div class="btnrow"><button class="btn solid" data-act="imp-go"${good.length||R.upg.length?'':' disabled'}>ייבא ${good.length} תנועות</button><button class="btn" data-act="imp-cancel">ביטול</button></div>`}
function doSmartImport(){
  const SM=IMP.smart,R=SM.res,good=R.rows.filter(r=>!r.dup);if(!good.length&&!R.upg.length)return;const ids=[];
  change(()=>{
    const byName=new Map();const catFor=sp=>{if(sp.id&&cat(sp.id))return sp.id;const k=sp.name+'|'+sp.kind;if(byName.has(k))return byName.get(k);
      const grp=c=>catKind(c)===sp.kind||(sp.kind==='exp'&&catKind(c)==='exp');let c=S.cats.find(x=>x.name===sp.name&&grp(x))||(sp.kind==='int'?ints()[0]:null)||(sp.kind==='sav'?S.cats.find(x=>x.sav):null);
      if(!c){const nc=normCat({id:rid(8),k:sp.kind==='inc'?'inc':'exp',name:sp.name,color:NEWCAT[sp.name]?.[1]||PAL[S.cats.length%PAL.length],int:sp.kind==='int',sav:sp.kind==='sav',sal:sp.name==='משכורת'});S.cats.push(nc);c=nc}
      byName.set(k,c.id);return c.id};
    good.forEach(r=>{const id=rid();ids.push(id);const t={id,d:r.d,t:r.t,a:Math.round(r.a*100)/100,c:catFor(r.cat),n:r.n,img:'',u:0};if(r.note)t.note=r.note.slice(0,500);const tg=normTags(r.tags);if(tg.length)t.tags=tg;const x=normX(r.x);if(x)t.x=x;S.tx.push(t)});
    R.upg.forEach(u=>{const t=S.tx.find(x=>x.id===u.id);if(!t)return;const x=normX({...(t.x||{}),...u.x,rv:t.x?.rv});if(x)t.x=x;ids.push(t.id)});
    if(R.bal&&(!S.ex.bal||R.bal.d>=S.ex.bal.d))S.ex.bal=R.bal;
    S.ex.self=[...new Set(SM.opts.self)].slice(0,6);S.ex.own=[...new Set([...S.ex.own,...SM.opts.own])].slice(0,20);
  },{tx:ids,cfg:true});
  const n=good.length;IMP.smart=null;IMP.aoa=[];$('#impFile').value='';ui.scope='all';location.hash='#tx';
  toast(`יובאו ${n} תנועות${R.upg.length?`, ו־${R.upg.length} חיובים שנקלטו מההודעות קיבלו את פרטי החיוב`:''}${R.bal?'. נקודת ההתחלה של היתרה נשמרה':''}`,true);
}
async function readFiles(list){
  const files=[...list];if(!files.length)return;$('#impErr').textContent='';
  if(files.some(f=>/\.pdf$/i.test(f.name)||f.type==='application/pdf')){
    if(files.length>1){$('#impErr').textContent='קובץ PDF מייבאים לבד.';return}
    try{await loadPdf();const aoa=await pdfToAoa(await files[0].arrayBuffer());
      if(!aoa){$('#impErr').textContent='לא מצאתי תנועות ב-PDF. אם זה צילום, הורד מהבנק קובץ Excel.';return}
      IMP.smart=null;IMP.name=files[0].name;IMP.wb={SheetNames:['PDF']};IMP.sheet='PDF';IMP.aoa=aoa;findHeader();guessMap();parseImp();renderImport();
    }catch(e){$('#impErr').textContent=String(e&&e.message)==='pdf'?'לא הצלחתי לטעון את קורא ה-PDF. בדוק את האינטרנט.':'לא הצלחתי לקרוא את ה-PDF. נסה קובץ Excel.'}
    return;
  }
  try{await loadXLSX()}catch{$('#impErr').textContent='לא הצלחתי לטעון את רכיב האקסל. בדוק את החיבור לאינטרנט ונסה שוב.';return}
  const read=[];for(const f of files){try{const wb=await readWb(f);read.push({name:f.name,wb,fmt:detectFmt(wb)})}catch{$('#impErr').textContent=`לא הצלחתי לקרוא את ${f.name}. נסה לשמור אותו כ־xlsx, csv או PDF עם טקסט.`;return}}
  const sm=read.filter(f=>f.fmt);
  if(sm.length){if(sm.length<read.length)$('#impErr').textContent='חלק מהקבצים לא זוהו כפירוט max או עו״ש Pepper ודולגו. ייבא אותם בנפרד.';
    IMP.smart={files:sm,opts:{dedupe:true,skipCard:true,self:[...S.ex.self],own:new Set(S.ex.own)},res:null};IMP.aoa=[1];smartRun();renderImport();return}
  if(read.length>1){$('#impErr').textContent='אפשר לבחור כמה קבצים יחד רק של max ו־Pepper. קבצים אחרים מייבאים אחד אחד.';return}
  IMP.smart=null;const f=read[0];IMP.name=f.name;IMP.wb=f.wb;const wb=f.wb,rc=n=>{const r=wb.Sheets[n]['!ref'];return r?XLSX.utils.decode_range(r).e.r:0};IMP.sheet=wb.SheetNames.reduce((b,n)=>rc(n)>rc(b)?n:b,wb.SheetNames[0]);loadSheet();
}
async function readWb(f){const buf=await f.arrayBuffer();
  if(/\.(csv|tsv|txt)$/i.test(f.name)||/csv|text/.test(f.type)){let text;try{text=new TextDecoder('utf-8',{fatal:true}).decode(buf)}catch{text=new TextDecoder('windows-1255').decode(buf)}text=text.replace(/^﻿/,'');return XLSX.read(text,{type:'string',raw:true,FS:/\.tsv$/i.test(f.name)?'\t':undefined})}
  return XLSX.read(buf,{type:'array',cellDates:false})}
function parseImp(){
  const m=IMP.map,rows=IMP.aoa.slice(IMP.hdr+1),out=[];let bad=0,dup=0,cardN=0,learnedN=0;
  const has=k=>m[k]!==undefined&&m[k]!=='';
  const hasNeg=has('a')&&rows.some(r=>num(r[m.a])<0);
  const seen=new Set(TX().map(t=>`${t.d}|${(+t.a).toFixed(2)}|${(t.n||'').trim()}`));
  const newCats=new Map();
  rows.forEach(r=>{
    const d=has('d')?cellDate(r[m.d]):'';let a=0,t='exp';
    if(has('out')||has('in')){const o=has('out')?num(r[m.out]):0,i=has('in')?num(r[m.in]):0;if(o>0){a=o;t='exp'}else if(o<0){a=-o;t='inc'}else if(i>0){a=i;t='inc'}else if(i<0){a=-i;t='exp'}}
    else if(has('a')){const v=num(r[m.a]);a=Math.abs(v);if(has('t'))t=/הכנס|זכות|income|credit|^in$|זיכוי|נכנסת|משיכה מחיסכון/i.test(String(r[m.t]))?'inc':'exp';else if(hasNeg)t=v<0?'exp':'inc';else t=IMP.opts.defType}
    const n=has('n')?String(r[m.n]??'').trim().slice(0,120):'';
    if(!d||!(a>0)){if(r.some(x=>String(x??'').trim()))bad++;return}
    if(t==='exp'&&CARDPAY.test(n)){cardN++;if(IMP.opts.skipCard)return}
    a=Math.round(a*100)/100;
    let c='',cnNew='';
    if(has('c')){const nm=String(r[m.c]??'').trim();if(nm){const ex=S.cats.find(x=>x.name===nm&&x.k===t)||S.cats.find(x=>x.name===nm);if(ex)c=ex.id;else if(IMP.opts.newCats)cnNew=nm.slice(0,40)}}
    if(!c&&!cnNew){const lr=S.rules[mkey(n)];if(lr&&cat(lr)?.k===t){c=lr;learnedN++}}
    if(!c&&!cnNew&&IMP.opts.auto)c=ruleCat(n,t);
    if(!c&&!cnNew)c=(S.cats.find(x=>x.k===t&&/שונות|אחרת/.test(x.name))||S.cats.find(x=>x.k===t)).id;
    if(cnNew){const k=cnNew+'|'+t;if(!newCats.has(k))newCats.set(k,{id:rid(8),k:t,name:cnNew,color:PAL[(S.cats.length+newCats.size)%PAL.length],pct:0,sal:false,sav:false});c=newCats.get(k).id}
    const isDup=IMP.opts.dedupe&&seen.has(`${d}|${a.toFixed(2)}|${n}`);if(isDup)dup++;
    const o=has('o')?String(r[m.o]??'').trim().slice(0,500):'';
    out.push({d,a,t,c,n,o,dup:isDup});
  });
  IMP.parsed={rows:out,bad,dup,cardN,learnedN,newCats:[...newCats.values()]};
}
function renderImport(){
  const b=$('#impBody');if(!IMP.aoa.length){b.hidden=true;return}b.hidden=false;if(IMP.smart){renderSmart(b);return}
  const h=IMP.aoa[IMP.hdr]||[],ncol=Math.max(...IMP.aoa.slice(0,50).map(r=>r.length),h.length);
  const L=j=>j<26?String.fromCharCode(65+j):'C'+(j+1);
  const opt=f=>`<option value="">לא בשימוש</option>`+Array.from({length:ncol},(_,j)=>`<option value="${j}"${IMP.map[f]===j?' selected':''}>${L(j)}: ${esc(String(h[j]??'').slice(0,24)||'ללא כותרת')}</option>`).join('');
  const P=IMP.parsed,good=P.rows.filter(r=>!r.dup),allCats=[...S.cats,...P.newCats];
  const M=IMP.map,needDef=M.a!==undefined&&M.t===undefined&&M.out===undefined&&M.in===undefined&&!IMP.aoa.slice(IMP.hdr+1).some(r=>num(r[M.a])<0);
  b.innerHTML=`<div class="ch"><h2>${esc(IMP.name)}</h2>${IMP.wb.SheetNames.length>1?`<label class="lbl" style="margin:0">גיליון <select class="field" id="impSheet" style="width:auto">${IMP.wb.SheetNames.map(n=>`<option${n===IMP.sheet?' selected':''}>${esc(n)}</option>`).join('')}</select></label>`:''}</div>
<p class="hint">זיהיתי את העמודות לבד. בדוק שהן נכונות ותקן אם צריך. לקובץ בנק עם עמודות חובה וזכות, בחר אותן במקום "סכום".</p>
<div class="mapg"><label>שורת הכותרות<input class="field" type="number" min="1" max="${IMP.aoa.length}" id="impHdr" value="${IMP.hdr+1}"></label>${FIELDS.map(([f,l])=>`<label>${l}<select class="field" data-map="${f}">${opt(f)}</select></label>`).join('')}</div>
<label class="chk"><input type="checkbox" data-opt="auto"${IMP.opts.auto?' checked':''}>שיוך אוטומטי לקטגוריות לפי שם העסק (שופרסל לסופר, פז לדלק וכו׳)</label>
<label class="chk"><input type="checkbox" data-opt="newCats"${IMP.opts.newCats?' checked':''}>ליצור קטגוריות חדשות לפי עמודת הקטגוריה בקובץ</label>
<label class="chk"><input type="checkbox" data-opt="dedupe"${IMP.opts.dedupe?' checked':''}>לדלג על תנועות שכבר קיימות (אותו תאריך, סכום ותיאור)</label>
${P.cardN?`<label class="chk"><input type="checkbox" data-opt="skipCard"${IMP.opts.skipCard?' checked':''}>לדלג על ${P.cardN} תשלומי כרטיס אשראי. סמן אם אתה מייבא גם את פירוט הכרטיס, אחרת אותן הוצאות ייספרו פעמיים</label>`:''}
${needDef?`<div class="lbl" style="margin-top:8px">כל הסכומים בקובץ חיוביים. הם:</div><div class="seg" id="impDef"><button type="button" data-v="exp" aria-pressed="${IMP.opts.defType==='exp'}">הוצאות</button><button type="button" data-v="inc" aria-pressed="${IMP.opts.defType==='inc'}">הכנסות</button></div>`:''}
<p style="margin:14px 0 0"><b>${good.length} תנועות לייבוא</b>${P.dup?`, ${P.dup} כפולות ידולגו`:''}${P.bad?`, ${P.bad} שורות בלי תאריך או סכום לא ייקראו`:''}${P.newCats.length?`, ${P.newCats.length} קטגוריות חדשות`:''}${P.learnedN?`, ${P.learnedN} שויכו לפי מה שלמדתי מהתיקונים שלך`:''}.</p>
<div class="sheet prev"><div class="scroll"><table><thead><tr><th>תאריך</th><th>תיאור</th><th style="text-align:end">סכום</th><th>קטגוריה</th></tr></thead><tbody>${P.rows.slice(0,12).map(r=>{const c=allCats.find(x=>x.id===r.c);return `<tr class="${r.dup?'skip':''}"><td>${esc(r.d.split('-').reverse().join('/'))}</td><td class="n">${esc(r.n)}</td><td class="num${r.t==='inc'?' okt':''}">${r.t==='inc'?'+':''}${fmt(r.a)}</td><td><i class="sw" style="background:${col(c)}"></i> ${esc(c?.name||'')}</td></tr>`}).join('')||'<tr><td colspan="4" class="empty">לא נמצאו שורות. בדוק את שורת הכותרות ואת עמודות התאריך והסכום.</td></tr>'}</tbody></table></div></div>
<div class="btnrow"><button class="btn solid" data-act="imp-go"${good.length?'':' disabled'}>ייבא ${good.length} תנועות</button><button class="btn" data-act="imp-cancel">ביטול</button></div>`;
}
function doImport(){
  if(IMP.smart){doSmartImport();return}
  const P=IMP.parsed,good=P.rows.filter(r=>!r.dup);if(!good.length)return;
  const ids=[];const usedNew=new Set(good.map(r=>r.c));
  change(()=>{P.newCats.filter(c=>usedNew.has(c.id)).forEach(c=>S.cats.push(normCat(c)));good.forEach(r=>{const id=rid();ids.push(id);S.tx.push({id,d:r.d,t:r.t,a:r.a,c:r.c,n:r.n,img:'',u:0,...(r.o?{note:r.o}:{})})})},{tx:ids,cfg:true});
  IMP.aoa=[];IMP.parsed=null;$('#impFile').value='';
  ui.cur=nowYm;ui.scope='month';const inNow=good.filter(r=>r.d.slice(0,7)===nowYm).length;
  location.hash='#tx';toast(`יובאו ${good.length} תנועות${inNow!==good.length?`, ${inNow} מהן החודש`:''}`,false,inNow!==good.length?{label:'הצג את כולן',fn:()=>{ui.scope='all';renderTx()}}:null);
}

