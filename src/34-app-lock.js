/* ---------- app lock: Face ID / Touch ID + code, per device ---------- */
const LOCK={k:'kesef-lock',c:null,locked:false,hid:0,
  load(){try{this.c=JSON.parse(localStorage.getItem(this.k)||'null')}catch{this.c=null}if(this.c&&!this.c.g){if(!(+this.c.d))this.c.d=5;this.c.g=1;this.save()}},
  save(){try{if(this.c)localStorage.setItem(this.k,JSON.stringify(this.c));else localStorage.removeItem(this.k)}catch{}},
  on(){return !!(this.c&&(this.c.v>=2||this.c.h))},
  async hash(pin,salt){return b64u(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+':'+pin)))},
  async kdf(pin,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);return b64u(await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:310000,hash:'SHA-256'},k,256))},
  async aesFrom(pin,salt){const raw=await crypto.subtle.deriveBits({name:'PBKDF2',salt:new TextEncoder().encode(salt),iterations:310000,hash:'SHA-256'},await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']),256);return crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])},
  async decrypt(key,box){const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:fromB64u(box.iv)},key,fromB64u(box.ct));return JSON.parse(new TextDecoder().decode(pt))},
  async writeVault(){if(!this.aes)return;const iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},this.aes,new TextEncoder().encode(JSON.stringify({S,SY,ui:uiSnap()})));const box={v:1,s:this.c&&this.c.s||'',iv:b64u(iv),ct:b64u(new Uint8Array(ct))};localStorage.setItem('kesef-vault-v1',JSON.stringify(box));this.box=box;localStorage.removeItem(LS);localStorage.removeItem(LSY);localStorage.removeItem(LSU);storageOk=true;chrome()},
  async check(pin){const c=this.c||{};const box=this.box;if(window.__kesefSealed&&box&&box.iv){try{const key=await this.aesFrom(pin,box.s||c.s);this.opened=await this.decrypt(key,box);this.aes=key;return true}catch{return false}}if(c.v===2){if(await this.kdf(pin,c.s)!==c.h)return false;this.aes=await this.aesFrom(pin,c.s);this.needMigrate=true;return true}if(c.h){if(await this.hash(pin,c.s)!==c.h)return false;this.aes=await this.aesFrom(pin,c.s);this.needMigrate=true;return true}return false},
  wait(){const u=+this.c?.until||0;return Math.max(0,Math.ceil((u-Date.now())/1000))},
  async bioOk(){try{return !!(window.PublicKeyCredential&&window.isSecureContext&&await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable())}catch{return false}},
  async enroll(){const c=await navigator.credentials.create({publicKey:{rp:{name:'הכסף שלי'},user:{id:crypto.getRandomValues(new Uint8Array(16)),name:'kesef-'+ui.dev,displayName:S.profile.name||'הכסף שלי'},challenge:crypto.getRandomValues(new Uint8Array(32)),pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'discouraged'},timeout:60000,attestation:'none'}});if(!c)throw new Error('cancel');return b64u(c.rawId)},
  async bio(){const a=await navigator.credentials.get({publicKey:{challenge:crypto.getRandomValues(new Uint8Array(32)),allowCredentials:[{type:'public-key',id:fromB64u(this.c.cred)}],userVerification:'required',timeout:60000}});return !!a},
  n:0,
  show(){if(/KesefIOS|KesefAndroid/.test(navigator.userAgent))return;if((!this.on()&&!window.__kesefSealed)||this.locked)return;this.locked=true;$('#lock').hidden=false;document.body.classList.add('locked');$('#lockErr').textContent='';$('#lockPin').value='';$('#lockT').textContent=(S.profile.name||'הכסף שלי')+' נעול';$('#lockFace').textContent=this.name();$('#lockBio').hidden=true;if(window.__kesefSealed||!this.c?.cred){$('#lock').classList.remove('is-face');if(window.__kesefSealed)$('#lockErr').textContent='אחרי סגירה צריך את הקוד, גם אם הזיהוי הביומטרי פעיל.';return}this.tryBio()},
  name(){const ua=navigator.userAgent||'';const ipad=/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;if(/iPhone|iPad|iPod/.test(ua)||ipad)return 'Face ID';if(/Android/i.test(ua))return 'טביעת אצבע';return 'זיהוי'},
  tryBio(){if(!this.locked||!this.c?.cred||this.busy)return;const n=++this.n;this.busy=true;$('#lock').classList.add('is-face');$('#lockBio').hidden=true;$('#lockErr').textContent='';$('#lockFace').textContent=this.name();const t0=performance.now();
    const fail=()=>{this.busy=false;if(this.n!==n||!this.locked)return;if(performance.now()-t0<800){$('#lock').classList.add('is-face');return}$('#lock').classList.remove('is-face');$('#lockErr').textContent='הזיהוי לא הצליח. אפשר להקליד את הקוד.';$('#lockPin').focus()};
    this.bio().then(ok=>{this.busy=false;if(this.n!==n||!this.locked)return;if(ok)this.hide();else fail()}).catch(()=>fail())},
  hide(){this.n++;this.locked=false;$('#lock').hidden=true;$('#lock').classList.remove('is-face');document.body.classList.remove('locked')}
};
LOCK.load();
$('#lockF').addEventListener('submit',async e=>{e.preventDefault();const v=$('#lockPin').value.trim();if(!v)return;
  const w=LOCK.wait();if(w){$('#lockErr').textContent=`יותר מדי ניסיונות. אפשר לנסות שוב בעוד ${w} שניות`;$('#lockPin').value='';return}
  if(await LOCK.check(v)){if(LOCK.opened){applySnapshot(LOCK.opened);LOCK.opened=null;window.__kesefSealed=false}if(LOCK.needMigrate||LOCK.aes){if(!LOCK.c.v||LOCK.c.v<3){LOCK.c.v=3;delete LOCK.c.h}await LOCK.writeVault();LOCK.needMigrate=false}LOCK.hide();LOCK.c.bad=0;LOCK.c.until=0;LOCK.save();if(typeof bootApp==='function')bootApp()}
  else{const b=LOCK.c.bad=(LOCK.c.bad||0)+1;if(b>=5)LOCK.c.until=Date.now()+Math.min(900,30*2**(b-5))*1000;LOCK.save();const w2=LOCK.wait();$('#lockErr').textContent=w2?`קוד שגוי. אפשר לנסות שוב בעוד ${w2} שניות`:'קוד שגוי';$('#lockPin').value='';$('#lockPin').focus()}});
$('#lock').addEventListener('click',e=>{if(!$('#lock').classList.contains('is-face')||e.target.closest('a,button,input,form'))return;LOCK.tryBio()});
$('#lockForgot').addEventListener('click',async()=>{if(!(await ask('לאפס את המכשיר?',`הנעילה תבוטל וכל הנתונים יימחקו מהמכשיר הזה.${SY.on?' בגיליון המשותף לא יימחק כלום, ואפשר להצטרף שוב עם קוד הצטרפות.':' בלי גיבוי הם לא יחזרו.'}`,'מחק ואפס',true)))return;try{localStorage.clear();sessionStorage.clear()}catch{}try{indexedDB.deleteDatabase('kesef')}catch{}location.reload()});
document.addEventListener('visibilitychange',()=>{if(!LOCK.on())return;if(document.visibilityState!=='visible'){LOCK.hid=Date.now();if(!(+LOCK.c.d))LOCK.show()}else if(!LOCK.locked&&Date.now()-LOCK.hid>(+LOCK.c.d||0)*60000)LOCK.show()});
function renderLockCard(){const el=$('#lockCard');if(!el)return;const paint=bio=>{const on=LOCK.on(),d=LOCK.c?+(LOCK.c.d||0):5,nm=LOCK.name();
  const delay=`<label class="lbl" for="lkD" style="display:block;margin-top:10px">לנעול</label><select class="field" id="lkD">${[[0,'מיד כשיוצאים מהאפליקציה'],[1,'אחרי דקה'],[5,'אחרי 5 דקות'],[15,'אחרי רבע שעה'],[60,'אחרי שעה'],[240,'אחרי 4 שעות']].map(([v,l])=>`<option value="${v}"${v===d?' selected':''}>${l}</option>`).join('')}</select>`;
  el.innerHTML=`<p class="hint">מי שמחזיק את הטלפון לא יראה את הנתונים בלי ${bio?nm+' או ':''}קוד. ההגדרה רק למכשיר הזה. כשהנעילה פעילה, הנתונים במכשיר מוצפנים עם הקוד ולא נשמרים בגלוי.</p>
${on?`<p class="okt" style="margin:0">הנעילה פעילה${LOCK.c.cred?', עם '+nm:''}</p>${delay}<div class="btnrow"><button class="btn sm" data-act="lk-now">נעל עכשיו</button><button class="btn danger sm" data-act="lk-off">כבה נעילה</button></div>`
:`<div class="row2"><label>קוד (6 עד 8 ספרות)<input class="field" id="lkP1" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label><label>שוב, לאימות<input class="field" id="lkP2" type="password" inputmode="numeric" maxlength="8" autocomplete="new-password"></label></div>
${bio?`<label class="chk"><input type="checkbox" id="lkBio" checked>לפתוח גם עם ${nm}</label>`:'<p class="hint" style="margin:8px 0 0">במכשיר או בדפדפן הזה אין זיהוי ביומטרי לאתרים, אז הנעילה תהיה עם קוד.</p>'}${delay}
<p class="err" id="lkErr"></p><div class="btnrow"><button class="btn solid sm" data-act="lk-on">הפעל נעילה</button></div>`}`;
  if(typeof wakeDetails==='function')wakeDetails(el)};
  paint(!!LOCK._bio);
  if(!LOCK._bioAsked){LOCK._bioAsked=true;LOCK.bioOk().then(v=>{LOCK._bio=!!v;if($('#lockCard'))paint(!!v)}).catch(()=>{})}
}
Object.assign(ACT,{
  'lk-on':async b=>{const p1=$('#lkP1').value.trim(),p2=$('#lkP2').value.trim(),er=$('#lkErr');er.textContent='';
    if(!/^\d{6,8}$/.test(p1)){er.textContent='הקוד צריך להיות 6 עד 8 ספרות.';return}if(p1!==p2){er.textContent='הקודים לא זהים.';return}
    b.disabled=true;const s=rid(16),c={s,v:3,g:1,d:+$('#lkD').value||0};
    if($('#lkBio')?.checked){try{c.cred=await LOCK.enroll()}catch(e){toast('הזיהוי הביומטרי לא הופעל, הנעילה תעבוד עם קוד')}}
    LOCK.c=c;LOCK.aes=await LOCK.aesFrom(p1,s);LOCK.save();await LOCK.writeVault();renderLockCard();toast('הנעילה הופעלה. בפעם הבאה שתפתח את האפליקציה היא תבקש את הקוד')},
  'lk-off':async()=>{if(!(await ask('לכבות את הנעילה?','האפליקציה תיפתח בלי זיהוי במכשיר הזה, והנתונים יישמרו שוב בלי הצפנה.','כבה')))return;LOCK.show();const done=()=>{LOCK.aes=null;LOCK.c=null;LOCK.box=null;window.__kesefSealed=false;try{localStorage.removeItem('kesef-vault-v1')}catch{}LOCK.save();persistPlain();renderLockCard();toast('הנעילה כבויה')};
    const iv=setInterval(()=>{if(!LOCK.locked){clearInterval(iv);done()}},300)},
  'lk-now':()=>LOCK.show()
});
document.addEventListener('change',e=>{if(e.target.id==='lkD'&&LOCK.c){LOCK.c.d=+e.target.value||0;LOCK.save()}});

