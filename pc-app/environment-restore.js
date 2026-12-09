/* Current-painting foliage/water and native-CHR base barriers. Presentation only. */
(()=>{
 const proto=SceneRenderer088.prototype,decorate=proto.decorateWholeFragment;
 proto.decorateWholeFragment=function(source){
  source=decorate.call(this,source);
  const fixed='vec2 livingAt(vec2 at,vec2 low,vec2 high,float original){return at;}';
  if(!source.includes(fixed))throw Error('Environment foliage hook unavailable');
  return source;
 };
 const build=proto.buildWholeState;
 proto.buildWholeState=function(ppu,s,boss,origin){
  build.call(this,ppu,s,boss,origin);
  this.restoredEnvironmentStats={stage:s.stage,foliage:false,waterPixels:0};
 };
 const draw=proto.draw;
 proto.draw=function(...args){
  const background=draw.apply(this,args),ppu=args[1],s=this.worldStages?.[args[2]];
  this.baseGridStretch106=null;this.baseGridStats={stage:(args[2]||0)+1,segments:0,nativeCHR:true};
  if(!s||![2,4].includes(s.stage)||this.wholeStats?.boss||(document.body.dataset.display!=='stretch'&&(background.width!==1024||background.height!==960))||!args[7])return background;
  const base=ppu.f_bgPatternTable?256:0,paths=[];
  for(let y=120;y<176;y+=8)for(let x=32;x<224;x+=8){
   const j=y*320+x+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j];
   if(id<252||id>255||pal!==4)continue;
   const tile=ppu.ptTile[base+id],points=[];
   for(let dx=0;dx<8;dx++){let yy=0,n=0;for(let dy=0;dy<8;dy++){const v=tile.pix[dy*8+dx],color=ppu.imgPalette[pal+v],peak=Math.max(color&255,color>>8&255,color>>16&255);if(v&&peak>150){yy+=dy+.5;n++;}}if(n)points.push([x+dx+.5,y+yy/n]);}
   if(points.length>1)paths.push(points);
  }
  this.baseGridStats.segments=paths.length;if(!paths.length)return background;
  const c=this.baseGridCanvas??=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d');if(document.body.dataset.display!=='stretch')x.drawImage(background,0,0);else this.baseGridStretch106=c;x.save();x.scale(4,4);x.lineJoin=x.lineCap='round';
  const stroke=(color,width,blur)=>{x.strokeStyle=color;x.lineWidth=width;x.shadowColor=color;x.shadowBlur=blur;x.beginPath();for(const path of paths){x.moveTo(...path[0]);for(const p of path.slice(1))x.lineTo(...p);}x.stroke();};
  stroke(s.stage===2?'#58caff':'#ff8d6d',1.4,8);stroke('#edffff',.55,0);x.restore();return c;
 };
})();
