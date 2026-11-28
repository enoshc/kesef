/* ---------- render all ---------- */
function render(){
  chrome();
  if(ui.view==='home')renderHome();else if(ui.view==='tx')renderTx();else if(ui.view==='budget')renderBudget();else if(ui.view==='sync')renderSync();else if(ui.view==='import')renderImport();else if(ui.view==='msgs')renderMsgs();else if(ui.view==='reports')renderReports();else if(ui.view==='bank')renderBank();else if(ui.view==='docs')renderDocs();else if(ui.view==='album')renderAlbum();else if(ui.view==='settings')renderSettings();
  if(ui.view!=='home')stopHomeAlbum();
  BG.apply();
}

