/* ---------- subscriptions, trips, split ---------- */
const SUBRX=/apple\.com|itunes|icloud|google one|google \*|google play|youtube|netflix|spotify|disney|adobe|microsoft|msft|office ?365|xbox|playstation|claude|anthropic|openai|chatgpt|midjourney|runway|canva|dropbox|notion|figma|wix|godaddy|squarespace|amazon prime|prime video|audible|deezer|tidal|duolingo|patreon|envato|shutterstock|capcut|elevenlabs|descript|grammarly|1password|nordvpn|expressvpn|proton|linkedin|medium|substack|github|vercel|zoom|slack|discord|twitch|יס פלוס|yes|סלקום tv|פרטנר tv|nextv|סטינג|nexttv|פרטנר טי וי/i;
function subs(){
  const since=ymd(new Date(T0.getFullYear(),T0.getMonth()-13,1)),no=new Set(S.ex.nosub),g=new Map();
  TX().filter(t=>t.d>=since&&t.t==='exp'&&kd(t)==='exp'&&t.a<2000&&!instOf(t)).forEach(t=>{const k=mkey(t.n);if(!k||no.has(k))return;(g.get(k)||g.set(k,[]).get(k)).push(t)});
  const out=[];
  g.forEach((l,k)=>{l.sort((a,b)=>a.d<b.d?-1:1);const known=SUBRX.test(l[0].n),standing=!known&&l.some(t=>/הוראת קבע|מנוי/.test(t.note||''));
    const cl=[];if(standing)cl.push({a:l[l.length-1].a,l});else l.forEach(t=>{const c=cl.find(c=>Math.abs(t.a-c.a)<=Math.max(1,c.a*.12));if(c){c.l.push(t);c.a=t.a}else cl.push({a:t.a,l:[t]})});
    cl.forEach(c=>{const L=c.l,ms=[...new Set(L.map(t=>t.d.slice(0,7)))],last=L[L.length-1],age=dayDiff(last.d,todayStr);
      const gaps=L.slice(1).map((t,i)=>dayDiff(L[i].d,t.d)),monthly=ms.length>=2&&gaps.length&&gaps.filter(x=>x>=20&&x<=40).length>=gaps.length*.7,yearly=L.length>=2&&gaps.every(x=>x>=330&&x<=400);
      const perMonth=L.length/ms.length;
      if(!(known&&(monthly||yearly||L.length===1&&age<=40)||(standing&&monthly&&ms.length>=2&&perMonth<=1.3)||(!known&&!standing&&monthly&&ms.length>=3&&perMonth<=1.2)))return;
      const active=yearly?age<=400:age<=45;if(!active)return;
      const prev=L.length>1?L[L.length-2].a:null,chg=!standing&&prev&&Math.abs(last.a-prev)>=1&&Math.abs(last.a-prev)/prev>=.03?last.a-prev:0;
      out.push({k,n:last.n,a:last.a,last:last.d,first:L[0].d,cnt:L.length,yearly,monthly:yearly?last.a/12:last.a,isNew:!standing&&dayDiff(L[0].d,todayStr)<=40,chg,prev,c:last.c,known,standing})})});
  return out.sort((a,b)=>b.monthly-a.monthly)}
const CC={TH:'תאילנד',VN:'וייטנאם',LK:'סרי לנקה',GE:'גאורגיה',LA:'לאוס',KH:'קמבודיה',NP:'נפאל',IN:'הודו',JP:'יפן',GB:'אנגליה',FR:'צרפת',IT:'איטליה',ES:'ספרד',DE:'גרמניה',NL:'הולנד',GR:'יוון',CY:'קפריסין',BG:'בולגריה',RO:'רומניה',HU:'הונגריה',CZ:'צ׳כיה',AT:'אוסטריה',PT:'פורטוגל',US:'ארה״ב',TR:'טורקיה',AE:'איחוד האמירויות',EG:'מצרים',JO:'ירדן',MA:'מרוקו',PL:'פולין',HR:'קרואטיה',ME:'מונטנגרו',AL:'אלבניה',RS:'סרביה',SG:'סינגפור',MY:'מלזיה',ID:'אינדונזיה',PH:'הפיליפינים',CN:'סין',KR:'דרום קוריאה',CH:'שווייץ',BE:'בלגיה',DK:'דנמרק',SE:'שוודיה',NO:'נורווגיה',IS:'איסלנד',MX:'מקסיקו',BR:'ברזיל',AR:'ארגנטינה',PE:'פרו',CO:'קולומביה',TZ:'טנזניה',KE:'קניה',ZA:'דרום אפריקה',MV:'המלדיביים',UZ:'אוזבקיסטן',AM:'ארמניה',AZ:'אזרבייג׳ן',CA:'קנדה',AU:'אוסטרליה',NZ:'ניו זילנד',SI:'סלובניה',SK:'סלובקיה',MT:'מלטה',LV:'לטביה',LT:'ליטא',EE:'אסטוניה',FI:'פינלנד',IE:'אירלנד'};
const ONLINE=/aliexpress|amazon|google|apple|paypal|microsoft|adobe|netflix|spotify|claude|anthropic|openai|temu|shein|ebay|etsy|booking|airbnb|agoda|trip\.com|expedia|ryanair|wizz|easyjet|airalo|airgsm|holafly|udemy|coursera|steam|patreon|canva|zoom|dropbox|wix|godaddy|namecheap|facebook|meta|instagram|tiktok|linkedin|github|vercel|runway|midjourney|bolt\.eu|uber|12go|2c2p|klook|getyourguide|viator|hostelworld|skyscanner|kiwi\.com|budgetair|travix|ivisa|evisa/i;
const TRAVELRX=/טיול|חופש|תיירות|טיסות|נסיעות/;
function abroadCC(t){if(t.x?.cc)return t.x.cc;const m=String(t.n||'').match(/\s([A-Z]{2})\s*$/);if(m&&m[1]!=='IL'&&CC[m[1]]&&!ONLINE.test(t.n))return m[1];if(t.x?.ab)return '??';return ''}
function trips(){
  const ab=TX().filter(t=>t.t==='exp'&&kd(t)!=='int'&&abroadCC(t)).sort((a,b)=>a.d<b.d?-1:1),out=[];let cur=null;
  ab.forEach(t=>{if(cur&&dayDiff(cur.to,t.d)<=10){cur.to=t.d;cur.l.push(t)}else{cur={from:t.d,to:t.d,l:[t]};out.push(cur)}});
  return out.filter(r=>r.l.length>=3&&new Set(r.l.map(t=>t.d)).size>=2).map(r=>{
    const cc=new Map();r.l.forEach(t=>{const c=abroadCC(t);if(c&&c!=='??')cc.set(c,(cc.get(c)||0)+1)});
    const pre=ymd(new Date(+r.from.slice(0,4),+r.from.slice(5,7)-1,+r.from.slice(8)-75));
    const inR=TX().filter(t=>kd(t)==='exp'&&((t.d>=r.from&&t.d<=r.to&&(abroadCC(t)||ONLINE.test(t.n)&&/\s[A-Z]{2}\s*$/.test(t.n)||TRAVELRX.test(cat(t.c)?.name||'')||t.x?.cur))||(t.d>=pre&&t.d<r.from&&TRAVELRX.test(cat(t.c)?.name||''))));
    const names=[...cc].sort((a,b)=>b[1]-a[1]).map(x=>CC[x[0]]);const yr=r.from.slice(0,4);
    const tag=('טיול '+(names.slice(0,2).join(' ')||'לחו״ל')+' '+yr).slice(0,30);
    const tagged=inR.length&&inR.every(t=>(t.tags||[]).some(g=>/טיול|trip/i.test(g)));
    return {...r,names,cost:sumBy(inR,expA),n:inR.length,ids:inR.map(t=>t.id),days:dayDiff(r.from,r.to)+1,tag,tagged}}).reverse()}
function owed(){const m=new Map();TX().forEach(t=>(t.x?.sp||[]).forEach((p,i)=>{if(p.ok)return;const o=m.get(p.n)||{n:p.n,a:0,l:[]};o.a+=p.a;o.l.push({t,i,p});m.set(p.n,o)}));return [...m.values()].sort((a,b)=>b.a-a.a)}
function repayCands(p,t){return TX().filter(x=>x.t==='inc'&&!x.x?.lk&&Math.abs(x.a-p.a)<.01&&x.d>=t.d&&dayDiff(t.d,x.d)<=90).slice(0,3)}
function extraCards(){
  const sb=subs(),tot=sumBy(sb,s=>s.monthly),tr=trips(),ow=owed(),dd=d=>d.split('-').reverse().join('/');
  return `<div class="card"><div class="ch"><h2>מנויים</h2><b>${esc(fmt(tot))} בחודש</b></div>
<p class="hint">חיובים שחוזרים כל חודש או כל שנה. ${sb.filter(s=>s.isNew).length?'<b>חדש</b> מסומן כשמנוי הופיע בחודש האחרון. ':''}אפשר להסיר מהרשימה מה שאינו מנוי.</p>
${sb.length?sb.map(s=>`<div class="trow" data-sub="${esc(s.k)}"><span>${esc(s.n.slice(0,36))}${s.isNew?' <span class="bdg rv">חדש</span>':''}${s.chg?` <span class="bdg ${s.chg>0?'up':'ok'}">${s.chg>0?'התייקר':'הוזל'} מ־${esc(fmt(s.prev))}</span>`:''}<small>${s.yearly?'שנתי, ':s.standing?'הוראת קבע, ':''}${s.cnt} חיובים מאז ${esc(dd(s.first))}, אחרון ${esc(dd(s.last))}</small></span><span class="subr"><b>${esc(fmt(s.a))}</b><button class="icon" data-nosub aria-label="זה לא מנוי"><svg class="ic"><use href="#i-x"/></svg></button></span></div>`).join(''):'<p class="hint" style="margin:0">לא זוהו מנויים. הם מופיעים אחרי חיוב או שניים.</p>'}
${S.ex.nosub.length?`<button class="btn sm" data-act="sub-reset" style="margin-top:10px">החזר ${S.ex.nosub.length} שהוסרו</button>`:''}</div>
<div class="card"><h2>טיולים</h2><p class="hint">זוהו לפי עסקאות בחו״ל שקרובות בזמן. העלות כוללת את מה שהוצאתם בחו״ל ואת הטיסות, הלינה והביטוח בחודשיים שלפני.</p>
${tr.length?tr.map((r,i)=>`<div class="trow"><span><b>${esc(r.names.join(', ')||'חו״ל')}</b><small>${esc(dd(r.from))} עד ${esc(dd(r.to))}, ${r.days} ימים, ${r.n} תנועות</small></span><span class="subr"><b>${esc(fmt(r.cost))}</b>${r.tagged?'':`<button class="btn sm" data-trip="${i}">תייג</button>`}</span></div>`).join(''):'<p class="hint" style="margin:0">לא נמצאו טיולים. הם מזוהים לפי עסקאות בחו״ל בפירוט האשראי.</p>'}</div>
<div class="card span2"><div class="ch"><h2>מי חייב לי</h2><b>${esc(fmt(sumBy(ow,o=>o.a)))}</b></div><p class="hint">מהוצאות שחילקת עם חברים. כשמישהו מחזיר, לוחצים "קשר" ליד ההעברה, וההוצאה בקטגוריה קטנה בהתאם.</p>
${ow.length?ow.map(o=>`<div class="owp"><div class="trow"><span><b>${esc(o.n)}</b><small>${o.l.length} הוצאות</small></span><b>${esc(fmt(o.a))}</b></div>${o.l.map(({t,i,p})=>{const c=repayCands(p,t);return `<div class="owi"><button class="lnk2" data-open="${esc(t.id)}">${esc(t.n||cat(t.c)?.name||'')}, ${esc(dd(t.d))}: ${esc(fmt(p.a))}</button>${c.map(x=>`<button class="btn sm green" data-repay="${esc(x.id)}" data-ex="${esc(t.id)}" data-i="${i}">קשר להעברה של ${esc(fmt(x.a))} מ־${esc(dd(x.d))}${x.n?' ('+esc(x.n.slice(0,20))+')':''}</button>`).join('')}<button class="btn sm" data-paid="${esc(t.id)}" data-i="${i}">החזיר במזומן</button></div>`}).join('')}</div>`).join(''):'<p class="hint" style="margin:0">אין חובות פתוחים. כשמוסיפים הוצאה, פותחים "חלוקה עם חברים" ומוסיפים מי חייב כמה.</p>'}</div>`}
document.addEventListener('click',e=>{
  const ns=e.target.closest('[data-nosub]');if(ns){const k=ns.closest('[data-sub]').dataset.sub;change(()=>{S.ex.nosub=[...S.ex.nosub,k].slice(-80)},{cfg:true});toast('הוסר מרשימת המנויים',true);return}
  const tp=e.target.closest('[data-trip]');if(tp){const r=trips()[+tp.dataset.trip];if(!r)return;change(()=>r.ids.forEach(id=>{const t=S.tx.find(x=>x.id===id);t.tags=normTags([...(t.tags||[]),r.tag])}),{tx:r.ids});toast(`${r.ids.length} תנועות תויגו #${r.tag}`,true);return}
  const rp=e.target.closest('[data-repay]');if(rp){linkRepay(rp.dataset.repay,rp.dataset.ex,+rp.dataset.i);return}
  const pd=e.target.closest('[data-paid]');if(pd){const id=pd.dataset.paid,i=+pd.dataset.i;change(()=>{const t=S.tx.find(x=>x.id===id);if(t?.x?.sp?.[i])t.x.sp[i].ok=1},{tx:[id]});toast('סומן שהחזיר',true)}
});
ACT['sub-reset']=()=>{change(()=>{S.ex.nosub=[]},{cfg:true})};

