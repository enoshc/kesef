/* ---------- mutations ---------- */
function pushHist(){hist.push(JSON.stringify(S));if(hist.length>60)hist.shift()}
function markDirty(id){if(SY.on&&!SY.ro&&!SY.dirty.includes(id))SY.dirty.push(id)}
function markIDirty(id){if(!SY.on||SY.idirty.includes(id))return;const t=S.items.find(x=>x.id===id);if(t&&t.k==='pic')return;SY.idirty.push(id)}
function change(fn,{tx=[],items=[],cfg=false,undo=true}={}){
  if(SY.on&&SY.ro){toast('החשבון הזה מחובר לצפייה בלבד. אפשר לראות הכול, אבל לא לשנות');render();return}
  if(undo)pushHist();
  sample=false;
  const r=fn();const t=Date.now();
  tx.forEach(id=>{const x=S.tx.find(y=>y.id===id);if(x){x.u=t;markDirty(id)}});
  items.forEach(id=>{const x=S.items.find(y=>y.id===id);if(x){x.u=t;markIDirty(id)}});
  if(cfg){S.su=t;if(SY.on)SY.cfgDirty=true}
  persist();render();Sync.schedule();
  return r;
}
function removeItem(id){const i=S.items.findIndex(t=>t.id===id);if(i<0)return;if(SY.on){S.items[i].del=1}else S.items.splice(i,1)}
function removeTx(id){const i=S.tx.findIndex(t=>t.id===id);if(i<0)return;const rm=String(id).match(RECID);if(rm){const r=S.rec.find(x=>x.id===rm[1]);const ym=rm[2]+'-'+rm[3];if(r&&!r.skip.includes(ym)){r.skip.push(ym);S.su=Date.now();if(SY.on)SY.cfgDirty=true}}if(SY.on){S.tx[i].del=1}else S.tx.splice(i,1)}
function replaceAll(next){
  const t=Date.now();
  if(SY.on){
    const prev=new Map(S.tx.map(x=>[x.id,x]));const nids=new Set(next.tx.map(x=>x.id));
    const strip=x=>JSON.stringify({...x,u:0});
    next.tx.forEach(x=>{const p=prev.get(x.id);if(!p||strip(p)!==strip(x)){x.u=t;markDirty(x.id)}});
    prev.forEach((p,id)=>{if(!nids.has(id)&&!p.del){next.tx.push({...p,del:1,u:t});markDirty(id)}});
    const prevI=new Map(S.items.map(x=>[x.id,x]));const nI=new Set(next.items.map(x=>x.id));
    next.items.forEach(x=>{const p=prevI.get(x.id);if(!p||strip(p)!==strip(x)){x.u=t;markIDirty(x.id)}});
    prevI.forEach((p,id)=>{if(!nI.has(id)&&!p.del){next.items.push({...p,del:1,u:t});markIDirty(id)}});
    SY.cfgDirty=true;
  }
  next.su=t;S=next;sample=false;persist();render();Sync.schedule();
}
function undo(){if(!hist.length){toast('אין מה לבטל');return}replaceAll(norm(JSON.parse(hist.pop())));toast('הפעולה האחרונה בוטלה')}

