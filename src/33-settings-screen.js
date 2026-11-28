/* ---------- settings screen ---------- */
function cardBody(html){const d=document.createElement('div');d.innerHTML=html;const c=d.firstElementChild;if(!c)return '';c.querySelector('h2')?.remove();return c.innerHTML}
const NOSYNC='<p class="hint" style="margin:0">עובד אחרי שמחברים גיליון ב<a href="#sync">סנכרון משותף</a>.</p>';
function renderSetDyn(){const keep={},ae=document.activeElement,aid=ae?.id;['wEm','wOn','wFreq','wDay','ingTest'].forEach(id=>{const el=$('#'+id);if(el)keep[id]=el.type==='checkbox'?el.checked:el.value});
  const F={push:pushCard,mail:weeklyCard,auto:autoCard,siri:siriCard,widget:widgetCard};
  $$('[data-sdyn]').forEach(el=>{el.innerHTML=!SY.on?NOSYNC:SY.ro?'<p class="hint" style="margin:0">לא זמין בחשבון לצפייה בלבד.</p>':cardBody(F[el.dataset.sdyn]())});
  Object.keys(keep).forEach(id=>{const el=$('#'+id);if(el){if(el.type==='checkbox')el.checked=keep[id];else el.value=keep[id]}});if(aid)$('#'+aid)?.focus({preventScroll:true})}
function renderSettings(){$('#pName').value=S.profile.name;$('#pMe').value=ui.me;renderBudget();renderSetBank();renderSetIb();renderSetBn();renderLockCard();renderSetDyn()}
document.addEventListener('click',e=>{
  const sum=e.target.closest('details.ssec > summary');
  if(!sum||e.target.closest('a,button,input,select,textarea'))return;
  e.preventDefault();
  const d=sum.parentElement;
  d.open=!d.open;
});

