/* ---------- learning categories ---------- */
const mkey=n=>String(n||'').toLowerCase().replace(/\(.*?\)/g,' ').replace(/[^a-zא-ת0-9 ]/g,' ').trim().split(/\s+/).filter(w=>w.length>1).slice(0,3).join(' ');
let chipTouched=false;
function learn(n,c,silent){const k=mkey(n);if(!k||!cat(c))return '';S.rules[k]=c;if(SY.on)SY.cfgDirty=true;return silent?'':k}
function applyAllOffer(k){const c=S.rules[k],cc=cat(c);if(!cc)return null;const g=catKind(cc)==='inc'?['inc']:catKind(cc)==='int'?['int']:['exp','sav'];const others=TX().filter(t=>mkey(t.n)===k&&t.c!==c&&g.includes(kd(t)));
  if(!others.length)return {msg:`למדתי: "${k}" שייך ל${cc.name}. בייבוא הבא זה יקרה לבד.`,act:null};
  return {msg:`למדתי: "${k}" שייך ל${cc.name}. יש עוד ${others.length} תנועות כאלה בקטגוריה אחרת.`,act:{label:'עדכן הכול',fn:()=>{const ids=others.map(t=>t.id);change(()=>ids.forEach(id=>{S.tx.find(t=>t.id===id).c=c}),{tx:ids});toast(`עודכנו ${ids.length} תנועות ל${cc.name}`,true)}}};
}
$('#txC').addEventListener('change',()=>{chipTouched=true});
$('#txN').addEventListener('input',()=>{if(chipTouched)return;const r=S.rules[mkey($('#txN').value)];if(r&&cat(r)){const inp=$(`#txC input[value="${CSS.escape(r)}"]`);if(inp)inp.checked=true}});

