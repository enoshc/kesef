/* ---------- photos in the background ---------- */
const BG={t:null,i:-1,layer:0,el:null,
  apply(){
    const pics=ITEMS('pic'),mode=ui.bg.mode,on=pics.length>0&&mode!=='off';
    document.body.classList.toggle('bg-app',on&&mode==='app');
    $('#hero').classList.toggle('photo',on);
    const target=!on||document.visibilityState!=='visible'?null:mode==='app'?$('#bgfx'):(ui.view==='home'?$('#herobg'):null);
    if(target===this.el&&this.t)return;
    this.stop();this.el=target;if(!target)return;
    if(this.i<0)this.i=Math.floor(Math.random()*pics.length);
    this.next();this.t=setInterval(()=>this.next(),ui.bg.int*1000);
  },
  stop(){clearInterval(this.t);this.t=null;if(this.el)$$('.bgl',this.el).forEach(l=>{l.classList.remove('on');l.style.backgroundImage=''});this.el=null},
  async next(){
    const pics=ITEMS('pic'),el=this.el;if(!pics.length||!el)return;
    const p=pics[this.i++%pics.length];const u=await imgURL(p.img);if(!u||this.el!==el)return;
    const ls=$$('.bgl',el),a=ls[this.layer],b=ls[1-this.layer];this.layer=1-this.layer;
    a.style.backgroundImage=`url("${u}")`;a.classList.remove('on');void a.offsetWidth;a.classList.add('on');b.classList.remove('on');
  }
};
$('#bgMode').addEventListener('change',e=>{ui.bg.mode=e.target.value;persist();BG.stop();BG.apply();toast(ui.bg.mode==='off'?'התמונות לא יוצגו ברקע':ui.bg.mode==='app'?'התמונות יתחלפו ברקע של כל האפליקציה':'התמונות יתחלפו בראש המסך הראשי')});
$('#bgInt').addEventListener('change',e=>{ui.bg.int=clamp(+e.target.value||10,3,300);persist();BG.stop();BG.apply()});
document.addEventListener('visibilitychange',()=>BG.apply());

