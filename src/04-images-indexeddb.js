/* ---------- images (IndexedDB) ---------- */
const IDB={p:null,
  open(){return this.p||(this.p=new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('noidb'));const r=indexedDB.open('kesef',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))},
  async run(mode,fn){const db=await this.open();return new Promise((res,rej)=>{const t=db.transaction('kv',mode);const q=fn(t.objectStore('kv'));t.oncomplete=()=>res(q&&q.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error)})},
  get(k){return this.run('readonly',s=>s.get(k))},put(k,v){return this.run('readwrite',s=>s.put(v,k))},del(k){return this.run('readwrite',s=>s.delete(k))}
};
const URLS=new Map(),PEND=new Map();
function bufToB64(buf){const b=new Uint8Array(buf);let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s)}
function b64ToBuf(b64){const s=atob(b64);const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return a.buffer}
async function imgURL(k){
  if(!k)return null;if(URLS.has(k))return URLS.get(k);if(PEND.has(k))return PEND.get(k);
  const p=(async()=>{
    let v=null;try{v=await IDB.get('i:'+k)}catch{}
    if(!v&&SY.on&&navigator.onLine){try{const r=await Sync.call({action:'getimg',id:k});if(r.ok&&r.b64){v={buf:b64ToBuf(r.b64),type:r.mime||'image/jpeg',up:true};IDB.put('i:'+k,v).catch(()=>{})}}catch{}}
    if(!v)return null;const u=URL.createObjectURL(new Blob([v.buf],{type:v.type||'image/jpeg'}));URLS.set(k,u);return u;
  })();
  PEND.set(k,p);const u=await p;PEND.delete(k);return u;
}
function hydrate(root){$$('img[data-img]',root).forEach(async im=>{const u=await imgURL(im.dataset.img);if(u&&im.isConnected)im.src=u})}
async function compress(file,max=1400){
  const url=URL.createObjectURL(file);
  try{
    const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>rej(new Error('img'));i.src=url});
    const sc=Math.min(1,max/Math.max(img.naturalWidth,img.naturalHeight));const w=Math.max(1,Math.round(img.naturalWidth*sc)),h=Math.max(1,Math.round(img.naturalHeight*sc));
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.drawImage(img,0,0,w,h);
    const blob=await new Promise(r=>cv.toBlob(r,'image/jpeg',.74));if(!blob)throw new Error('img');
    return {buf:await blob.arrayBuffer(),type:'image/jpeg'};
  }finally{URL.revokeObjectURL(url)}
}

