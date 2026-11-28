/* ---------- toast, dialogs ---------- */
let tt,toastAct=null;
function toast(msg,undoable,act){$('#tmsg').textContent=msg;toastAct=act?act.fn:null;$('#tundo').textContent=act?act.label:'בטל';$('#tundo').hidden=!(undoable||act);$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),6000)}
function show(d){try{d.showModal()}catch{d.setAttribute('open','')}}
function hide(d){try{d.close()}catch{d.removeAttribute('open')}}
function ask(title,text,ok='אישור',danger=false){return new Promise(res=>{const d=$('#dAsk');$('#askT').textContent=title;$('#askX').textContent=text;const b=$('#askOk');b.textContent=ok;b.className='btn '+(danger?'solid danger':'solid');
  const done=v=>{b.onclick=null;$('#askNo').onclick=null;d.onclose=null;hide(d);res(v)};b.onclick=()=>done(true);$('#askNo').onclick=()=>done(false);d.onclose=()=>res(false);show(d)})}
function showText(title,text,body){$('#textT').textContent=title;$('#textX').textContent=text;$('#textA').value=body;show($('#dText'));setTimeout(()=>{$('#textA').focus();$('#textA').select()},80)}
async function copyText(s,okMsg,title){try{await navigator.clipboard.writeText(s);toast(okMsg)}catch{showText(title||'העתקה','ההעתקה האוטומטית לא זמינה כאן. סמן את הטקסט והעתק.',s)}}
async function dl(name,blob){
  try{const f=new File([blob],name,{type:blob.type});if(/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return true}}catch(e){if(e&&e.name==='AbortError')return false}
  const u=URL.createObjectURL(blob);const a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);return true;
}
let xlsxP=null;
function loadXLSX(){if(window.XLSX)return Promise.resolve();return xlsxP||(xlsxP=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=()=>res();s.onerror=()=>{xlsxP=null;rej(new Error('xlsx'))};document.head.appendChild(s)}))}

