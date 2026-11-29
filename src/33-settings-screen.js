/* ---------- settings screen ---------- */
function cardBody(html){const d=document.createElement('div');d.innerHTML=html;const c=d.firstElementChild;if(!c)return '';c.querySelector('h2')?.remove();return c.innerHTML}
function wakeDetails(el){const d=el&&el.closest&&el.closest('details');if(!d||!d.open||d.dataset.waking)return;d.dataset.waking='1';d.open=false;d.open=true;delete d.dataset.waking}
const NOSYNC='<p class="hint" style="margin:0">עובד אחרי שמחברים גיליון ב<a href="#sync">סנכרון משותף</a>.</p>';
function renderSetDyn(){const keep={},ae=document.activeElement,aid=ae?.id;['wEm','wOn','wFreq','wDay','ingTest'].forEach(id=>{const el=$('#'+id);if(el)keep[id]=el.type==='checkbox'?el.checked:el.value});
  const F={push:pushCard,auto:autoCard,siri:siriCard,widget:widgetCard};
  $$('[data-sdyn]').forEach(el=>{try{el.innerHTML=!SY.on?NOSYNC:SY.ro?'<p class="hint" style="margin:0">לא זמין בחשבון לצפייה בלבד.</p>':cardBody(F[el.dataset.sdyn]());wakeDetails(el)}catch(e){el.innerHTML='<p class="hint bad">לא הצלחתי לפתוח את החלק הזה. רעננו את הדף.</p>'}});
  Object.keys(keep).forEach(id=>{const el=$('#'+id);if(el){if(el.type==='checkbox')el.checked=keep[id];else el.value=keep[id]}});if(aid)$('#'+aid)?.focus({preventScroll:true})}
function renderSettings(){try{$('#pName').value=S.profile.name;$('#pMe').value=ui.me}catch(e){}try{renderBudget()}catch(e){}try{renderSetBank()}catch(e){}try{renderSetIb()}catch(e){}try{renderLockCard()}catch(e){}try{renderSetDyn()}catch(e){}}
document.addEventListener('toggle',e=>{const d=e.target;if(!d.matches||!d.matches('details.ssec')||!d.open||d.dataset.waking)return;const body=d.querySelector(':scope > :not(summary)');if(!body)return;const empty=!body.textContent.trim();if(empty){if(body.id==='lockCard')renderLockCard();else if(body.dataset.sdyn)renderSetDyn();else if(body.id==='setIb')renderSetIb();else if(body.id==='setBank')renderSetBank()}if(empty||body.dataset.sdyn||body.id==='lockCard')wakeDetails(body)},true);

function applyTheme(t){
  const root=document.documentElement;
  if(t==='auto'){root.removeAttribute('data-theme')}
  else root.dataset.theme=t;
  localStorage.setItem('kesef-theme',t||'auto');
  $$('#themeSeg button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.theme===t?'true':'false'));
}
function initTheme(){
  const saved=localStorage.getItem('kesef-theme')||'auto';
  applyTheme(saved);
  const seg=$('#themeSeg');
  if(seg)seg.addEventListener('click',e=>{
    const b=e.target.closest('button[data-theme]');
    if(b)applyTheme(b.dataset.theme);
  });
}
