/* ---------- tags ---------- */
let edTags=[];
function allTags(){const s=new Map();TX().forEach(t=>(t.tags||[]).forEach(g=>s.set(g,(s.get(g)||0)+1)));return [...s.keys()].sort((a,b)=>s.get(b)-s.get(a))}
function drawTags(){$('#txTags').innerHTML=edTags.map((g,i)=>`<span class="tg">#${esc(g)}<button type="button" data-tgi="${i}" aria-label="הסר תגית ${esc(g)}">×</button></span>`).join('')}
function addTagFromInput(){const v=$('#txTagIn').value.split(',').map(x=>x.trim()).filter(Boolean);if(!v.length)return;edTags=normTags([...edTags,...v]);$('#txTagIn').value='';drawTags()}
$('#txTagIn').addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===',')&&!e.isComposing){e.preventDefault();addTagFromInput()}});
$('#txTagIn').addEventListener('change',()=>{if(allTags().includes($('#txTagIn').value.trim()))addTagFromInput()});
$('#txTags').addEventListener('click',e=>{const b=e.target.closest('[data-tgi]');if(b){edTags.splice(+b.dataset.tgi,1);drawTags()}});
$('#tagF').addEventListener('change',e=>{ui.tagF=e.target.value;if(ui.tagF)ui.scope='all';renderTx()});
function btRange(){const n=$('#btName').value.trim().slice(0,30),f=$('#btFrom').value,t=$('#btTo').value,ex=$('#btExp').checked;return {n,f,t,ex,list:(YMD.test(f)&&YMD.test(t))?TX().filter(x=>x.d>=f&&x.d<=t&&(!ex||x.t==='exp')):[]}}
function btUpd(){const r=btRange();$('#btCount').textContent=r.list.length?`${r.list.length} תנועות בטווח, ${fmt(r.list.reduce((s,x)=>s+(x.t==='exp'?x.a:0),0))} הוצאות`:''}
['#btFrom','#btTo','#btExp','#btName'].forEach(s=>$(s).addEventListener('input',btUpd));
function openBulkTag(tag){$('#btName').value=tag||'';const l=currentList();const ds=l.map(t=>t.d).sort();$('#btFrom').value=ds[0]||ui.cur+'-01';$('#btTo').value=ds[ds.length-1]||todayStr;$('#btErr').textContent='';$('#tagList').innerHTML=allTags().map(g=>`<option value="${esc(g)}">`).join('');btUpd();show($('#dTag'));setTimeout(()=>$('#btName').focus(),80)}
$('#tagF2').addEventListener('submit',e=>{e.preventDefault();const r=btRange();if(!r.n){$('#btErr').textContent='צריך שם לתגית.';return}if(!r.list.length){$('#btErr').textContent='אין תנועות בטווח הזה.';return}
  const ids=r.list.map(x=>x.id);change(()=>ids.forEach(id=>{const t=S.tx.find(x=>x.id===id);t.tags=normTags([...(t.tags||[]),r.n])}),{tx:ids});hide($('#dTag'));ui.tagF=r.n;ui.scope='all';render();toast(`${ids.length} תנועות תויגו #${r.n}`,true)});
$('#btRemove').addEventListener('click',()=>{const r=btRange();if(!r.n){$('#btErr').textContent='בחר איזו תגית להסיר.';return}const ids=r.list.filter(x=>(x.tags||[]).includes(r.n)).map(x=>x.id);if(!ids.length){$('#btErr').textContent='אין בטווח תנועות עם התגית הזו.';return}
  change(()=>ids.forEach(id=>{const t=S.tx.find(x=>x.id===id);t.tags=t.tags.filter(g=>g!==r.n);if(!t.tags.length)delete t.tags}),{tx:ids});hide($('#dTag'));render();toast(`התגית הוסרה מ־${ids.length} תנועות`,true)});

