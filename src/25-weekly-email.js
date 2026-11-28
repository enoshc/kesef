/* ---------- weekly email ---------- */
function weeklyCard(){
  const w=S.weekly,old=SY.sv&&SY.sv<7,f=w.freq||'month',md=w.mday||11;
  return `<div class="card"><h2><svg class="ic" style="vertical-align:-4px"><use href="#i-mail"/></svg> סיכום במייל</h2>
<p class="hint">מייל קצר מהגיליון לשניכם. <b>חודשי:</b> ביום שתבחרו בכל חודש ב־8:00, סיכום החודש הקודם, כולל הכנסות, הוצאות, חיסכון מול היעד, קטגוריות מול התקציב וההוצאות הגדולות. <b>שבועי:</b> כל יום ראשון ב־8:00, מה הוצאתם השבוע ומה קרוב לחריגה.</p>
${old?'<p class="hint bad">צריך קודם לעדכן את הסקריפט בגיליון (ההוראות למעלה).</p>':''}
<label class="lbl" for="wFreq">כל כמה זמן</label>
<select class="field" id="wFreq" style="margin-bottom:10px"><option value="month"${f==='month'?' selected':''}>כל חודש</option><option value="week"${f==='week'?' selected':''}>כל שבוע</option><option value="both"${f==='both'?' selected':''}>גם חודשי וגם שבועי</option></select>
<label class="lbl" for="wDay">המייל החודשי נשלח ב־</label>
<select class="field" id="wDay" style="margin-bottom:10px">${Array.from({length:28},(_,i)=>i+1).map(d=>`<option value="${d}"${d===md?' selected':''}>${d} לחודש${d===11?' (יום אחרי חיוב האשראי)':''}</option>`).join('')}</select>
<label class="lbl" for="wEm">כתובות מייל, מופרדות בפסיק (עד 5)</label>
<input class="field" id="wEm" type="email" multiple inputmode="email" placeholder="you@gmail.com, partner@gmail.com" value="${esc(w.emails.join(', '))}">
<label class="chk"><input type="checkbox" id="wOn"${w.on?' checked':''}>לשלוח</label>
<p class="err" id="wErr"></p>
<div class="btnrow"><button class="btn solid sm" data-act="weekly-save"${old?' disabled':''}>שמור</button><button class="btn sm" data-act="weekly-test"${old?' disabled':''}>שלח דוגמה עכשיו</button></div></div>`;
}
async function weeklySave(test,btn){
  const emails=$('#wEm').value.split(/[,\s;]+/).map(x=>x.trim()).filter(Boolean),on=$('#wOn').checked,freq=$('#wFreq').value,mday=+$('#wDay').value||11,er=$('#wErr');er.textContent='';
  const bad=emails.filter(e=>!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e));if(bad.length){er.textContent='כתובת לא תקינה: '+bad[0];return}
  if((on||test)&&!emails.length){er.textContent='צריך לפחות כתובת אחת.';return}
  btn.disabled=true;const lbl=btn.textContent;btn.textContent=test?'שולח…':'שומר…';
  try{const r=await Sync.call({action:'weekly',emails,on,test,freq,mday,app:APP_URL});
    if(!r.ok){er.textContent=r.err==='action'?'הסקריפט בגיליון ישן. עדכן אותו לפי ההוראות למעלה.':r.err==='server'?'הסקריפט עוד לא קיבל הרשאה לשלוח מיילים. בעורך Apps Script בחר בפונקציה authorize, לחץ Run ואשר, ואז פרסם גרסה חדשה.':errText(new Error(r.err));}
    else{const fr=r.freq||freq,md=r.mday||mday;change(()=>{S.weekly={emails:r.emails,on:r.on,freq:fr,mday:md}},{cfg:true,undo:false});toast(test?`נשלח מייל לדוגמה ל־${r.emails.join(', ')}`:r.on?(fr==='month'?`הסיכום יישלח ב־${md} לכל חודש ב־8:00`:fr==='week'?'הסיכום יישלח כל יום ראשון ב־8:00':`יישלח סיכום חודשי ב־${md} לחודש וסיכום שבועי בכל יום ראשון`):'הסיכום במייל כבוי');}
  }catch(e){er.textContent=errText(e)}
  btn.disabled=false;btn.textContent=lbl;
}

