/* Isolated one-screen review candidate. Not loaded by the game entry.
 * Caller supplies the native frame; no wall clock and no core mutations. */
window.RigidFoliageSample=class {
 async init(){
  this.spec=await fetch('../art/environment-sample/manifest.json').then(r=>r.json());
  const load=async url=>{const im=new Image();im.src=url;await im.decode();return im;};
  [this.static,this.backing,this.mask]=await Promise.all([this.spec.static,this.spec.backing,this.spec.allowedMask].map(load));
  this.crowns=await Promise.all(this.spec.crowns.map(async r=>({...r,image:await load(r.image)})));
  // Convert the explicit grayscale allowance to alpha once.
  const mask=document.createElement('canvas');mask.width=1024;mask.height=960;const m=mask.getContext('2d');m.drawImage(this.mask,0,0);const data=m.getImageData(0,0,1024,960);for(let i=0;i<data.data.length;i+=4)data.data[i+3]=data.data[i];m.putImageData(data,0,0);this.mask=mask;
  this.work=document.createElement('canvas');this.work.width=1024;this.work.height=960;
 }
 draw(ctx,nativeFrame,enabled=true){
  ctx.drawImage(this.static,0,0);if(!enabled)return;
  this.drawOverlay(ctx,nativeFrame);
 }
 drawOverlay(ctx,nativeFrame){
  const x=this.work.getContext('2d');x.clearRect(0,0,1024,960);x.drawImage(this.backing,0,0);
  for(const r of this.crowns){
   const [px,py]=r.pivot,[l,t,rr,bb]=r.rect;
   const radius=Math.max(...[[l,t],[rr,t],[l,bb],[rr,bb]].map(([a,b])=>Math.hypot(a-px,b-py)));
   const angle=2*Math.asin(r.maxTipNativePixels*this.spec.nativeScale/(2*radius))*Math.sin(nativeFrame/60*2*Math.PI/r.period+r.phase);
   x.save();x.translate(px,py);x.rotate(angle);x.drawImage(r.image,l-px,t-py);x.restore();
  }
  x.globalCompositeOperation='destination-in';x.drawImage(this.mask,0,0);x.globalCompositeOperation='source-over';ctx.drawImage(this.work,0,0);
 }
};
