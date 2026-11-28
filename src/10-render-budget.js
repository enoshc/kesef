/* ---------- render: budget ---------- */
function renderBudget(){
  renderRecList();
  const gi=$('#goalIn'),ai=$('#apIn'),sc=savCat(),sal=salary(ui.cur);
  if(document.activeElement!==gi)gi.value=budFix()?(sc?Math.round(+sc.amt||0):G()):(goalOf(ui.cur)||G());
  if(document.activeElement!==ai)ai.value=AP();
  $('#goalLbl').textContent=budFix()?'כמה מוקדש לחיסכון בחודש, בש״ח':'יעד חיסכון החודש, בש״ח';
  const gh=$('#goalHint');
  if(gh){
    let h='היעד הוא התקציב של «'+(sc?sc.name:'חיסכון והשקעות')+'». ';
    if(budFix())h+='שינוי כאן מעדכן את הסכום של הקטגוריה בעוגה. ';
    else if(sc&&sal)h+=`זה ${+sc.pct||0}% מהמשכורת (${fmt(sal)}). שינוי הסכום מעדכן את האחוז. `;
    else if(sc)h+='אין משכורת החודש, אז הסכום נשמר עד שתיכנס משכורת והאחוז לא משתנה. ';
    h+='התראה קופצת כשקטגוריה מגיעה לאחוז הזה מהתקציב שלה, וכשהיא חורגת.';
    gh.textContent=h;
  }
  const fix=budFix();let sum=0,sumA=0;
  setSeg($('#budMode'),fix?'fix':'pct');
  $('#thAlloc').textContent=fix?'כמה בחודש':'% מהמשכורת';
  $('#thPlan').textContent=fix?'בפועל':'תקציב';
  $('#thLeft').textContent=fix?'נשאר':'בפועל';
  $('#setE').innerHTML=exps().map(c=>{
    const b=budgetOf(ui.cur,c),s=spent(ui.cur,c.id);sum+=+c.pct||0;sumA+=b;
    const mid=fix?`<td data-a="p" data-l="בחודש" class="amt"><input type="number" min="0" step="50" inputmode="numeric" data-k="amt" value="${+c.amt||0}" aria-label="כמה בחודש ל${esc(c.name)}"></td><td data-a="b" data-l="בפועל" class="num">${fmt(s)}</td><td data-a="a" data-l="נשאר" class="num${s>b+.5?' bad':''}">${fmt(b-s)}</td>`
      :`<td data-a="p" data-l="אחוז" class="amt"><input type="number" min="0" max="100" step="1" inputmode="numeric" data-k="pct" value="${+c.pct||0}" aria-label="אחוז מהמשכורת ל${esc(c.name)}"></td><td data-a="b" data-l="תקציב" class="num">${fmt(b)}</td><td data-a="a" data-l="בפועל" class="num">${fmt(s)}</td>`;
    return `<tr data-cid="${esc(c.id)}">
<td data-a="k"><input type="color" data-k="color" value="${col(c)}" aria-label="צבע"></td>
<td data-a="n"><input data-k="name" value="${esc(c.name)}" maxlength="40" aria-label="שם קטגוריה"></td>
<td data-a="t" data-l="סוג">${kindSel(c)}</td>
${mid}
<td data-a="x" class="x"><button data-cdel aria-label="מחק קטגוריה"><svg class="ic"><use href="#i-x"/></svg></button></td></tr>`}).join('');
  const ps=$('#pctSum');
  if(fix){ps.textContent=`הקדשת ${fmt(sumA)} בחודש.${sal?` המשכורת ${fmt(sal)}${sumA<sal-.5?`, ו־${fmt(sal-sumA)} בלי ייעוד`:sumA>sal+.5?`, ${fmt(sumA-sal)} מעבר למשכורת`:''}.`:' הסכום קבוע גם בחודש בלי משכורת.'}`;ps.className='hint'}
  else{ps.textContent=`מוקצה ${sum}% מהמשכורת`+(sum<100?`, ${100-sum}% נשארים חופשיים.`:sum>100?', יותר מ־100%. כדאי להוריד באחת הקטגוריות.':'. כל השקל מתוכנן.');ps.className='hint'+(sum>100?' bad':'')}
  setSeg($('#pieMode'),pieMode);paintPie('bud');
  $('#setI').innerHTML=incs().map(c=>`<tr data-cid="${esc(c.id)}">
<td data-a="k"><input type="color" data-k="color" value="${col(c)}" aria-label="צבע"></td>
<td data-a="n"><input data-k="name" value="${esc(c.name)}" maxlength="40" aria-label="שם קטגוריה"></td>
<td data-a="t" data-l="סוג">${kindSel(c)}</td>
<td data-a="s"><input type="checkbox" data-k="sal"${c.sal?' checked':''} aria-label="נכנסת לחלוקה"><span class="mob">נכנסת לחלוקה</span></td>
<td data-a="x" class="x"><button data-cdel aria-label="מחק קטגוריה"><svg class="ic"><use href="#i-x"/></svg></button></td></tr>`).join('');
  const it=ints();
  $('#setT').innerHTML=it.length?it.map(c=>{const l=inM(ui.cur).filter(t=>t.c===c.id),o=sumBy(l.filter(t=>t.t==='exp'),t=>t.a),i=sumBy(l.filter(t=>t.t==='inc'),t=>t.a);return `<tr data-cid="${esc(c.id)}">
<td data-a="k"><input type="color" data-k="color" value="${col(c)}" aria-label="צבע"></td>
<td data-a="n"><input data-k="name" value="${esc(c.name)}" maxlength="40" aria-label="שם קטגוריה"></td>
<td data-a="t" data-l="סוג">${kindSel(c)}</td>
<td data-a="b" data-l="יצא החודש" class="num">${fmt(o)}</td>
<td data-a="a" data-l="נכנס החודש" class="num">${fmt(i)}</td>
<td data-a="x" class="x"><button data-cdel aria-label="מחק קטגוריה"><svg class="ic"><use href="#i-x"/></svg></button></td></tr>`}).join(''):'<tr><td class="empty" colspan="6">אין עדיין. הוסף כדי שהעברות לחשבון נוסף, לכרטיס נטען או לארנק לא ייספרו כהוצאה.</td></tr>';
  renderRules();
}
const kindSel=c=>`<select class="field ksel" data-k="kind" aria-label="סוג הקטגוריה ${esc(c.name)}">${['exp','sav','inc','int'].map(k=>`<option value="${k}"${catKind(c)===k?' selected':''}>${KINDL[k]}</option>`).join('')}</select>`;
function setKind(c,v){c.int=v==='int';c.sav=v==='sav';if(v==='exp'||v==='sav')c.k='exp';else if(v==='inc')c.k='inc';if(c.int){c.pct=0;c.amt=0;c.sal=false;c.sav=false}if(c.k==='inc')c.sav=false;if(c.k==='exp')c.sal=false}

