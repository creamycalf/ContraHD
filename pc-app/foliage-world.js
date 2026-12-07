/* Approved rigid-crown artwork, composited in the existing background return
 * before native actors. One accepted world patch; overlapping crowns stay fixed. */
(()=>{
 const proto=SceneRenderer088.prototype,init=proto.init,draw=proto.draw;
 proto.init=async function(){await init.call(this);try{this.rigidFoliage=new RigidFoliageSample();await this.rigidFoliage.init();}catch(e){this.rigidFoliage=null;window.foliageWorldError=String(e);}};
 proto.draw=function(...args){
  const background=draw.apply(this,args),ppu=args[1],stage=args[2],s=this.worldStages?.[stage];
  if(!this.rigidFoliage||this.rigidFoliage.spec.runtimeEnabled!==true||stage!==0||!args[5]||args[7]===false||ppu?.nes?.cpu.mem[0x40]&128||background.width!==1024||background.height!==960)return background;
  const origin=this.getOrigin(s,ppu),dx=(1302-origin.x)*4,dy=-origin.y*4;
  if(dx+521<0||dx+253>1024||dy+214<0||dy+53>960)return background;
  const c=this.rigidFoliageOutput??=document.createElement('canvas');if(c.width!==1024||c.height!==960){c.width=1024;c.height=960;}
  const x=c.getContext('2d');x.clearRect(0,0,1024,960);x.drawImage(background,0,0);x.save();x.translate(dx,dy);this.rigidFoliage.drawOverlay(x,args[3]*60);x.restore();
  window.foliageWorldAudit={stage:1,patches:1,origin:{...origin},sourceOrigin:{x:1302,y:0},nativeFrame:args[3]*60,maxTipNativePixels:2,periodSeconds:3,beforeActors:true};return c;
 };
})();
