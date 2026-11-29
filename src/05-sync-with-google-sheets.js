/* ---------- sync with Google Sheets ---------- */
const Sync={busy:false,again:false,timer:null,upBusy:false,
  async call(body,url=SY.url,key=SY.key){
    const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),45000);
    try{
      const r=await fetch(url,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...body,key}),redirect:'follow',signal:ctl.signal});
      const t=await r.text();try{return JSON.parse(t)}catch{throw new Error('notjson')}
    }finally{clearTimeout(to)}
  },
  schedule(ms=1500){if(!SY.on)return;clearTimeout(this.timer);this.timer=setTimeout(()=>this.run(),ms)},
  async run(full=false){
    if(!SY.on)return;if(this.busy){this.again=true;return}
    if(!navigator.onLine){setSync('offline');return}
    this.busy=true;setSync('busy');
    try{
      const ids=[...new Set(SY.dirty)],sentU={};
      const tx=ids.map(id=>{const t=S.tx.find(x=>x.id===id);if(!t)return null;sentU[id]=t.u;return {id:t.id,d:t.d,t:t.t,a:t.a,c:t.c,cn:cat(t.c)?.name||'',n:t.n,note:t.note||'',tags:t.tags||[],x:t.x||{},img:t.img||'',u:t.u,del:t.del?1:0}}).filter(Boolean);
      const iids=[...new Set(SY.idirty)],sentI={};
      const items=iids.map(id=>{const t=S.items.find(x=>x.id===id);if(!t||t.k==='pic')return null;sentI[id]=t.u;return {...t,del:t.del?1:0}}).filter(Boolean);
      const cfgSent=SY.cfgDirty,su=S.su;
      const res=await this.call({action:'sync',dev:ui.dev,me:ui.me,since:full?0:SY.since,full,tx,items,cfg:cfgSent&&!SY.ro?{cats:S.cats,goal:Math.round(goalOf(nowYm))||G(),alertPct:AP(),budMode:budFix()?'fix':'pct',name:S.profile.name,rec:S.rec,rules:S.rules,weekly:S.weekly,ex:S.ex,u:S.su}:null});
      if(!res||!res.ok)throw new Error(res&&res.err||'server');
      SY.dirty=SY.dirty.filter(id=>{const t=S.tx.find(x=>x.id===id);return t&&t.u!==sentU[id]});
      if(cfgSent&&S.su===su)SY.cfgDirty=false;
      SY.sv=+res.v||2;SY.auto=!!res.auto;if(res.ro!==undefined)SY.ro=!!res.ro;document.body.classList.toggle('ro',!!SY.ro);
      if(SY.sv>=3)SY.idirty=SY.idirty.filter(id=>{const t=S.items.find(x=>x.id===id);return t&&t.k!=='pic'&&t.u!==sentI[id]});
      const changed=applyRemote(res,full)|runRec(true);
      S.tx=S.tx.filter(t=>!(t.del&&!SY.dirty.includes(t.id)));
      if(SY.sv>=3)S.items=S.items.filter(t=>!(t.del&&!SY.idirty.includes(t.id)));
      SY.since=+res.now||SY.since;SY.last=Date.now();SY.err='';if(res.sheet)SY.sheet=res.sheet;
      persist();if(changed)render();setSync('ok');
      this.uploadImgs();
    }catch(e){SY.err=errText(e);persist();setSync('err')}
    this.busy=false;
    if(this.again||SY.dirty.length||SY.cfgDirty){this.again=false;if(SY.err==='')this.schedule(400)}
  },
  async uploadImgs(){}

};
function errText(e){
  const m=String(e&&e.message||e);
  if(m==='notjson')return 'הכתובת לא מחזירה נתונים. בדוק שבפריסה נבחר Who has access: Anyone ושהדבקת את כתובת ה־Web app.';
  if(m==='key')return 'קוד ההצטרפות לא מתאים לגיליון הזה.';
  if(m==='code')return 'קוד ההצטרפות לא בתוקף. צריך קוד חדש: הוא חד־פעמי ול־48 שעות.';
  if(m==='pin')return 'הגיליון עוד על סקריפט בלי חתימה. בגיליון: Extensions ← Apps Script, מוחקים את כל הקוד, מדביקים את קוד הטעינה ושומרים. בוחרים authorize ולוחצים Run. אחר כך Deploy ← Manage deployments ← העיפרון ← Version: New version ← Deploy. חוזרים לכאן ולוחצים הצטרף.';
  if(m==='proof')return 'צריך לחבר מהתפריט בגיליון: הכסף שלי ← חיבור לאפליקציה. הכתובת לבד לא מספיקה.';
  if(m==='paired')return 'הגיליון הזה כבר מחובר לחשבון. כדי להצטרף אליו צריך קוד הצטרפות מהמכשיר הראשון.';
  if(m==='busy')return 'הגיליון עסוק כרגע, ננסה שוב בעוד רגע.';
  if(m==='server')return 'שגיאה בסקריפט של הגיליון. נסה לפרוס אותו מחדש.';
  if(/abort/i.test(m))return 'הגיליון לא ענה בזמן. ננסה שוב.';
  return 'אין חיבור לגיליון כרגע. השינויים נשמרים במכשיר ויישלחו אחר כך.';
}
function resolveCat(name,id,kind){
  name=String(name||'').trim();
  let c=S.cats.find(x=>x.id===id&&x.name===name)||S.cats.find(x=>x.name===name&&x.k===kind)||S.cats.find(x=>x.name===name)||(id&&S.cats.find(x=>x.id===id));
  if(!c&&name){c={id:rid(8),k:kind,name:name.slice(0,40),color:PAL[S.cats.length%PAL.length],pct:0,sal:false,sav:false,int:false};S.cats.push(c);S.su=Date.now();if(SY.on&&!SY.ro)SY.cfgDirty=true}
  if(!c)c=S.cats.find(x=>x.k===kind&&/שונות|אחרת/.test(x.name))||S.cats.find(x=>x.k===kind)||S.cats[0];
  return c.id;
}
function applyRemote(res,full){
  let changed=false;
  if(res.cfg&&!SY.cfgDirty&&(+res.cfg.u||0)>(S.su||0)){
    const cs=Array.isArray(res.cfg.cats)?res.cfg.cats.map(normCat).filter(Boolean):[];
    if(cs.some(c=>c.k==='exp'&&!c.int)&&cs.some(c=>c.k==='inc'&&!c.int))S.cats=cs;
    if(res.cfg.goal!==undefined)S.goal=Math.max(0,+res.cfg.goal||0);
    if(res.cfg.alertPct)S.alertPct=clamp(+res.cfg.alertPct,50,100);
    if(res.cfg.budMode==='fix'||res.cfg.budMode==='pct')S.budMode=res.cfg.budMode;
    if(typeof res.cfg.name==='string')S.profile.name=res.cfg.name.slice(0,40);
    if(Array.isArray(res.cfg.rec))S.rec=res.cfg.rec.map(normRec).filter(Boolean);
    if(res.cfg.rules)S.rules=normRules(res.cfg.rules);
    if(res.cfg.weekly)S.weekly=normWeekly(res.cfg.weekly);
    if(res.cfg.ex)S.ex=normEx(res.cfg.ex);
    S.su=+res.cfg.u;changed=true;
  }
  if(res.ib){const ib=normIb(res.ib);if(ib&&JSON.stringify(ib)!==JSON.stringify(S.ib||null)){S.ib=ib;try{localStorage.setItem('kesef-ib',JSON.stringify(ib))}catch{}changed=true}}
  (res.tx||[]).forEach(r=>{
    if(!r||!r.id)return;
    const i=S.tx.findIndex(x=>x.id===r.id),loc=S.tx[i];
    if(loc&&SY.dirty.includes(r.id)&&(loc.u||0)>(r.u||0))return;
    if(r.del||!YMD.test(r.d)){if(i>=0){S.tx.splice(i,1);changed=true}return}
    const kind=r.t==='inc'?'inc':'exp';
    const o={id:String(r.id),d:r.d,t:kind,a:Math.round(Math.abs(+r.a||0)*100)/100,c:resolveCat(r.cn,r.c,kind),n:String(r.n||'').slice(0,200),img:String(r.img||''),u:+r.u||0};
    if(r.note!==undefined){const nt=String(r.note||'').slice(0,500);if(nt)o.note=nt}else if(loc&&loc.note)o.note=loc.note;
    if(r.tags!==undefined){const tg=normTags(r.tags);if(tg.length)o.tags=tg}else if(loc&&loc.tags)o.tags=loc.tags;
    if(r.x!==undefined){const xx=normX(r.x);if(xx)o.x=xx}else if(loc&&loc.x)o.x=loc.x;
    if(loc&&JSON.stringify(loc)===JSON.stringify(o))return;
    if(i>=0)S.tx[i]=o;else S.tx.push(o);changed=true;
  });
  if(full&&Array.isArray(res.ids)){const set=new Set(res.ids.map(String));const n=S.tx.length;S.tx=S.tx.filter(t=>set.has(t.id)||SY.dirty.includes(t.id));if(S.tx.length!==n)changed=true}
  const fresh=[];
  (res.items||[]).forEach(r=>{
    const o=normItem(r);if(!o||o.k==='pic')return;
    const i=S.items.findIndex(x=>x.id===o.id),loc=S.items[i];
    if(loc&&SY.idirty.includes(o.id)&&(loc.u||0)>(o.u||0))return;
    if(o.del){if(i>=0){S.items.splice(i,1);changed=true}return}
    if(loc&&JSON.stringify(loc)===JSON.stringify(o))return;
    if(!loc&&o.k==='msg'&&o.dv!==ui.dev&&o.ts>ui.read)fresh.push(o);
    if(i>=0)S.items[i]=o;else S.items.push(o);changed=true;
  });
  if(full&&Array.isArray(res.itemIds)){const set=new Set(res.itemIds.map(String));const n=S.items.length;S.items=S.items.filter(t=>t.k==='pic'||set.has(t.id)||SY.idirty.includes(t.id));if(S.items.length!==n)changed=true}
  if(fresh.length&&ui.view!=='msgs'){const m=fresh[fresh.length-1];toast(`הודעה חדשה${m.by?' מ'+m.by:''}: ${m.text.slice(0,60)}`)}
  return changed;
}
let syncState='off';
function setSync(st){syncState=SY.on?st:'off';chrome();if(ui.view!=='sync')return;const el=$('#syncStat');if(el&&SY.on&&renderedSv===SY.sv)el.outerHTML=syncStatusHtml();else renderSync()}
let renderedSv=-1;
function agoText(ms){if(!ms)return 'עוד לא';const s=Math.round((Date.now()-ms)/1000);if(s<60)return 'הרגע';const m=Math.round(s/60);if(m<60)return `לפני ${m} דק׳`;const h=Math.round(m/60);if(h<24)return `לפני ${h} שע׳`;return new Date(ms).toLocaleDateString('he-IL')}
const enc=o=>'KSF1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const encInvite=(u,c)=>'KSF2.'+btoa(unescape(encodeURIComponent(JSON.stringify({u,c})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function dec(code){const s=String(code||'').replace(/\s+/g,'');const m=s.match(/KSF([12])\.([A-Za-z0-9_-]+)/);if(!m)return null;try{let b=m[2].replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';const o=JSON.parse(decodeURIComponent(escape(atob(b))));if(!o||!o.u)return null;if(m[1]==='2')return o.c?{u:o.u,c:String(o.c),invite:1}:null;return o.k?o:null}catch{return null}}
const inviteCode=ro=>ro?enc({u:SY.url,k:INV.vkey,r:1}):enc({u:SY.url,k:SY.key});
const INV={vkey:'',mode:'full',qr:false,live:'',liveRo:false,liveExp:0};
const validUrl=u=>/^https:\/\/script\.google(usercontent)?\.com\/.+/.test(u);
function urlProblem(u){
  if(!/^https:\/\/script\.google\.com\//.test(u))return 'זו לא כתובת של Apps Script. היא צריכה להתחיל ב־https://script.google.com';
  if(/\/library\//.test(u))return 'זו כתובת של ספרייה (Library), לא של אפליקציית ווב. חזור ל־Deploy ← New deployment, ובגלגל השיניים בחר Web app במקום Library.';
  if(/\/dev(\?|$)/.test(u))return 'זו כתובת בדיקה שמסתיימת ב־/dev. צריך את ה־Web app URL שמופיע אחרי Deploy, זה שמסתיים ב־/exec.';
  if(!/\/exec(\?.*)?$/.test(u))return 'הכתובת צריכה להסתיים ב־/exec. העתק את כל ה־Web app URL מחלון הפריסה.';
  return '';
}
const CONNECT_HELP='לא הצלחתי להתחבר לגיליון. בדוק שבחלון הפריסה נבחר Web app, ש־Who has access הוא Anyone (ולא Anyone with Google account), ושאישרת את ההרשאות. אם שינית משהו, צריך לפרוס שוב ולהעתיק את הכתובת החדשה.';

/* מפתח החיבור לגוגל (OAuth Web client). ציבורי מטבעו, ועובד רק מכתובות שנשמרו אצלו בגוגל. */
const GCLIENT='446809550402-id5fiql1pdlipru1cqc9fnqjn1nl80n5.apps.googleusercontent.com';
/* drive.file: רק הגיליון שנוצר עכשיו. script.projects ו-script.deployments חובה כדי ליצור ולפרסם את הסקריפט; לגוגל אין הרשאה צרה יותר. */
const GSCOPES=['https://www.googleapis.com/auth/drive.file','https://www.googleapis.com/auth/script.projects','https://www.googleapis.com/auth/script.deployments'].join(' ');
const GCONNECT={
  id(){try{return localStorage.getItem('kesef-gclient')||GCLIENT}catch{return GCLIENT}},
  lib(){if(window.google?.accounts?.oauth2)return Promise.resolve();return new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.onload=()=>res();s.onerror=()=>rej(new Error('lib'));document.head.appendChild(s)})},
  touch(){const ua=navigator.userAgent||'';return /iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1)||matchMedia('(display-mode: standalone)').matches||navigator.standalone},
  redirect(){const back=APP_URL;const u=new URL('https://accounts.google.com/o/oauth2/v2/auth');u.searchParams.set('client_id',this.id());u.searchParams.set('redirect_uri',back);u.searchParams.set('response_type','token');u.searchParams.set('scope',GSCOPES);u.searchParams.set('include_granted_scopes','false');const st=rid(24);try{sessionStorage.setItem('kesef-gstate',st)}catch{}u.searchParams.set('state',st);location.assign(u.href)},
  token(){const id=this.id();if(!id)return Promise.reject(new Error('noclient'));return new Promise((resolve,reject)=>{const tc=google.accounts.oauth2.initTokenClient({client_id:id,scope:GSCOPES,callback:r=>{if(r&&r.access_token)resolve(r.access_token);else reject(new Error(r&&r.error||'auth'))},error_callback:e=>reject(new Error(e&&e.type||'auth'))});tc.requestAccessToken({prompt:'consent'})})},
  async api(tok,url,body,method){let last;for(let i=0;i<3;i++){try{return await this.apiOnce(tok,url,body,method)}catch(e){last=e;if(e.message!=='net'&&e.message!=='scriptnet'&&e.message!=='sheetsnet')throw e;await new Promise(r=>setTimeout(r,500*(i+1)))}}throw last},
  tokOk(t){return typeof t==='string'&&t.length>20&&/^[\x21-\x7E]+$/.test(t)},
  async apiOnce(tok,url,body,method){const u=url+(url.includes('?')?'&':'?')+'t='+Date.now();const opt={method:method||'POST',cache:'no-store',referrerPolicy:'no-referrer',mode:'cors',credentials:'omit',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined};let r;try{r=await fetch(u,opt)}catch(err){try{r=await this.xhr(u,opt)}catch(err2){const e=new Error(/script\.googleapis\.com/.test(url)?'scriptnet':/sheets\.googleapis/.test(url)?'sheetsnet':'net');e.cause=err2||err;throw e}}const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch{}if(!r.ok){const e=new Error((j&&j.error&&(j.error.message||j.error.status))||t.slice(0,180)||('http '+r.status));e.status=r.status;throw e}return j},
  xhr(url,opt){return new Promise((resolve,reject)=>{const x=new XMLHttpRequest();x.open(opt.method,url);x.setRequestHeader('Authorization',opt.headers.Authorization);x.setRequestHeader('Content-Type',opt.headers['Content-Type']);x.onload=()=>resolve({ok:x.status>=200&&x.status<300,status:x.status,text:()=>Promise.resolve(x.responseText)});x.onerror=()=>reject(new Error(x.statusText||'Load failed'));x.send(opt.body||null)})},
  async revoke(tok){if(!tok)return;try{await fetch('https://oauth2.googleapis.com/revoke?token='+encodeURIComponent(tok),{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'}})}catch{}try{sessionStorage.removeItem('kesef-gtok')}catch{}},
  async finish(url){try{await connectNew(url);const tok=sessionStorage.getItem('kesef-gtok');['kesef-gexec','kesef-gssid','kesef-gpid','kesef-gtok','kesef-gsent'].forEach(k=>sessionStorage.removeItem(k));await this.revoke(tok);return}catch(e){const m=String(e&&e.message||e);if(m!=='notjson'&&m!=='server'&&!/Load failed|Failed to fetch|NetworkError/i.test(m))throw e;sessionStorage.setItem('kesef-gexec',url);if(!sessionStorage.getItem('kesef-gsent')){sessionStorage.setItem('kesef-gsent','1');location.assign(url);const err=new Error('allow');err.shown=true;throw err}const er=$('#gErr');if(er)er.innerHTML='הגיליון מוכן. נשאר אישור אחד של גוגל. <a class="btn solid sm" href="'+esc(url)+'">אישור בגוגל</a>';const err=new Error('allow');err.shown=true;throw err}},
  explain(e){const m=String(e&&e.message||e);if(m==='noclient')return 'חסר מפתח חיבור לגוגל. מדביקים אותו פעם אחת תחת «הגדרות מתקדמות».';if(m==='popup_closed'||m==='access_denied')return 'האישור בוטל.';if(m==='popup_failed_to_open')return 'האייפון חסם את החלון. מעבירים לעמוד של גוגל.';if(m==='lib'||m==='net'||m==='sheetsnet'||m==='scriptnet'||/Load failed|Failed to fetch|NetworkError/i.test(m))return 'גוגל לא ענתה. האישור שמור, לוחצים שוב.';if(e.status===401||/invalid authentication|unauthenticated|Invalid Credentials/i.test(m)){try{sessionStorage.removeItem('kesef-gtok')}catch{}return 'האישור פג. לוחצים שוב, וגוגל תיפתח.'}if(/has not been used|is disabled|accessNotConfigured|SERVICE_DISABLED/i.test(m))return 'APIOFF';if(/has not enabled the Apps Script API|usersettings|does not have permission|PERMISSION_DENIED/i.test(m))return 'USEROFF';if(m==='allow')return '';if(m==='noexec')return 'הגיליון נוצר, אבל גוגל לא החזירה כתובת חיבור.';if(m==='url')return 'כתובת החיבור לא תקינה. לוחצים שוב על הכפתור.';return 'לא הצלחתי לסיים: '+m.slice(0,180)},
  async continueWith(tok,btn){const er=$('#gErr');if(er)er.textContent='';if(btn){btn.disabled=true;btn.textContent='יוצר את הגיליון…'}
    try{
      const pend=sessionStorage.getItem('kesef-gexec');
      if(pend){if(btn)btn.textContent='מתחבר…';await this.finish(pend);toast('הגיליון מחובר');location.hash='#sync';renderSync();return}
      let sid=sessionStorage.getItem('kesef-gssid');
      if(!sid){const ss=await this.api(tok,'https://sheets.googleapis.com/v4/spreadsheets',{properties:{title:'הכסף שלי',timeZone:'Asia/Jerusalem'}});sid=ss.spreadsheetId;sessionStorage.setItem('kesef-gssid',sid)}
      if(btn)btn.textContent='מתקין את החיבור…';
      let pid=sessionStorage.getItem('kesef-gpid');
      if(!pid){const proj=await this.api(tok,'https://script.googleapis.com/v1/projects',{title:'הכסף שלי',parentId:sid});pid=proj.scriptId;sessionStorage.setItem('kesef-gpid',pid)}
      const code=await (await fetch('apps-script.gs',{cache:'no-store'})).text();
      const manifest={"timeZone":"Asia/Jerusalem","runtimeVersion":"V8","exceptionLogging":"STACKDRIVER","oauthScopes":["https://www.googleapis.com/auth/spreadsheets.currentonly","https://www.googleapis.com/auth/script.container.ui","https://www.googleapis.com/auth/script.scriptapp","https://www.googleapis.com/auth/script.external_request"],"urlFetchWhitelist":["https://raw.githubusercontent.com/enoshc/kesef/","https://*.push.apple.com/","https://fcm.googleapis.com/","https://*.push.services.mozilla.com/","https://*.notify.windows.com/","https://ndcdyn.interactivebrokers.com/AccountManagement/","https://boi.org.il/PublicApi/"],"webapp":{"executeAs":"USER_DEPLOYING","access":"ANYONE_ANONYMOUS"}};
      await this.api(tok,'https://script.googleapis.com/v1/projects/'+pid+'/content',{files:[{name:'appsscript',type:'JSON',source:JSON.stringify(manifest)},{name:'Code',type:'SERVER_JS',source:code}]},'PUT');
      const ver=await this.api(tok,'https://script.googleapis.com/v1/projects/'+pid+'/versions',{description:'kesef'});
      const dep=await this.api(tok,'https://script.googleapis.com/v1/projects/'+pid+'/deployments',{versionNumber:ver.versionNumber,manifestFileName:'appsscript',description:'הכסף שלי'});
      const url=(dep.entryPoints||[]).map(p=>p.webApp&&p.webApp.url).find(Boolean);if(!url)throw new Error('noexec');
      if(btn)btn.textContent='נשאר לאשר לגוגל…';await this.finish(url);
      toast('הגיליון נוצר ומחובר');location.hash='#sync';renderSync();
    }catch(e){if(e&&e.shown){if(btn){btn.disabled=false;btn.textContent='אישור גוגל ויצירת הגיליון'}return}if(er){const x=this.explain(e);if(x==='APIOFF')er.innerHTML='השירותים בגוגל עדיין כבויים. לוחצים על הקישור, ואז על הכפתור הכחול Enable. <a href="https://console.cloud.google.com/flows/enableapi?apiid=sheets.googleapis.com,script.googleapis.com&project=static-shine-516113-p8" target="_blank" rel="noopener">הפעלת החיבור לגוגל</a>';else if(x==='USEROFF')er.innerHTML='החשבון כבר מחובר. גוגל עוצרת כאן ומבקשת מתג אחד: בעמוד שנפתח מפעילים את Google Apps Script API, ממתינים דקה, ולוחצים שוב על הכפתור. <a href="https://script.google.com/home/usersettings" target="_blank" rel="noopener">המתג</a>';else if(x)er.textContent=x}if(btn){btn.disabled=false;btn.textContent='אישור גוגל ויצירת הגיליון'}}},
  run(btn){const er=$('#gErr');if(er)er.textContent='';
    const saved=sessionStorage.getItem('kesef-gtok');
    if((saved&&this.tokOk(saved))||sessionStorage.getItem('kesef-gexec')){this.continueWith(this.tokOk(saved)?saved:'',btn);return}
    try{sessionStorage.removeItem('kesef-gtok')}catch{}
    if(this.touch()||!window.google?.accounts?.oauth2){this.redirect();return}
    btn.disabled=true;btn.textContent='ממתין לאישור גוגל…';
    this.token().then(tok=>this.continueWith(tok,btn)).catch(e=>{if(String(e&&e.message)==='popup_failed_to_open'){this.redirect();return}if(er)er.textContent=this.explain(e);btn.disabled=false;btn.textContent='אישור גוגל ויצירת הגיליון'})}
};
GCONNECT.lib().catch(()=>{});

async function connectNew(url,proof){
  url=url.trim();if(!validUrl(url))throw new Error('url');
  const key=rid(24);const res=await Sync.call({action:'pair',proof:proof||''},url,key);
  if(!res||!res.ok)throw new Error(res&&res.err||'server');
  await startSync(url,key,true,res.sheet,res.v);
}
async function connectJoin(code,merge){
  const o=dec(code);if(!o)throw new Error('code');
  if(o.invite){
    const res=await Sync.call({action:'redeem',code:o.c},o.u,'');
    if(!res||!res.ok||!res.key)throw new Error(res&&res.err||'code');
    await startSync(o.u,res.key,merge&&!res.ro,res.sheet,res.v,!!res.ro);
    return;
  }
  const res=await Sync.call({action:'ping'},o.u,o.k);
  if(!res||!res.ok)throw new Error(res&&res.err||'server');
  const ro=!!(res.ro||o.r);
  await startSync(o.u,o.k,merge&&!ro,res.sheet,res.v,ro);
}
async function startSync(url,key,merge,sheet,v,ro=false){
  if(sample){S=blank();sample=false}
  SY={on:true,url,key,since:0,dirty:[],idirty:[],cfgDirty:false,last:0,err:'',sheet:sheet||'',sv:+v||2,ro:!!ro,auto:false};
  if(merge){S.tx=S.tx.filter(t=>!t.del);S.tx.forEach(t=>{t.u=t.u||Date.now();SY.dirty.push(t.id)});S.items=S.items.filter(t=>!t.del);S.items.forEach(t=>{t.u=t.u||Date.now();if(t.k!=='pic')SY.idirty.push(t.id)});S.su=Date.now();SY.cfgDirty=true}
  else{S.tx=[];S.items=[];S.su=0}
  if(merge){const used=[...new Set(TX().map(t=>t.img).concat(ITEMS('pic').map(p=>p.img)).filter(Boolean))];
    for(const k of used){try{const x=await IDB.get('i:'+k);if(x&&x.up){x.up=false;await IDB.put('i:'+k,x)}}catch{}}}
  hist=[];persistNow();saveSyncInfo();render();Sync.run(true);
}

