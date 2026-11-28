/* ---------- read-only partner: stop edits before they start ---------- */
const RO_ACTS=new Set(['exp','inc','salary','photo','undo','fresh','wipe-tx','wipe','imp-go','bulktag','rv-all','rule-add','sub-reset','bal-anchor','weekly-save','weekly-test','ing-get','ing-rotate','wt-get','wt-rotate','vk-get','vk-rotate','copy-gs','copy-loader','gs-reload','rotate-key','inv-mint']);
const RO_SEL='[data-rvok],[data-rvlink],[data-nosub],[data-trip],[data-repay],[data-paid],[data-cdel],[data-del],[data-rdel],[data-spdel],#addRow,#recAdd,#addE,#addI,#addT,#txDel,#recDel,#btRemove,#albAdd,#picSave,#picDel,#bkFile';
function roStop(e){if(!(SY.on&&SY.ro))return false;e.preventDefault();e.stopImmediatePropagation();toast('החשבון הזה מחובר לצפייה בלבד. אפשר לראות הכול, אבל לא לשנות');return true}
document.addEventListener('click',e=>{if(!(SY.on&&SY.ro))return;const a=e.target.closest('[data-act]');if((a&&RO_ACTS.has(a.dataset.act))||e.target.closest(RO_SEL))roStop(e)},true);
document.addEventListener('submit',e=>{if(SY.on&&SY.ro&&!e.target.closest('#lockF'))roStop(e)},true);
document.addEventListener('change',e=>{if(SY.on&&SY.ro&&e.target.closest('#impFile,#albFile,#bkFile,#txFile,#pFile')){e.target.value='';roStop(e)}},true);

