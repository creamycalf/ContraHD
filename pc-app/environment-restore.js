/* Current-painting foliage/water and native-CHR base barriers. Presentation only. */
(()=>{
 const proto=SceneRenderer088.prototype,decorate=proto.decorateWholeFragment;
 proto.decorateWholeFragment=function(source){
  source=decorate.call(this,source);
  const fixed='vec2 livingAt(vec2 at,vec2 low,vec2 high,float original){return at;}';
  if(!source.includes(fixed))throw Error('Environment foliage hook unavailable');
  source=source.replace(fixed,`vec2 livingAt(vec2 at,vec2 low,vec2 high,float original){
   if(environmentMotion<.5||original>.5||sceneStage!=1.)return at;
   vec2 world=origin+uv*vec2(256.,240.);
   float crown=environmentMask().b;
   vec3 c=trialPainting(at).rgb;
   float leaf=smoothstep(.015,.10,c.g-max(c.r*.90,c.b))*crown;
   vec2 wind=vec2(sin(time*1.7+world.x*.012),sin(time*1.3+world.x*.012)*.20)*2.2;
   vec2 moved=clamp(at+wind*leaf/referenceSize,(low+.15)/referenceSize,(high-.15)/referenceSize);
   vec3 d=trialPainting(moved).rgb;
   // Both samples must remain within leaves: no sky/trunk/rock pixels dragged
   // through a canopy and no cropped crown card or hard internal cut.
   leaf*=smoothstep(.015,.10,d.g-max(d.r*.90,d.b));
   return mix(at,moved,leaf);
  }`);
  source=source.replace('float wet=m.r*blue;', 'float wet=m.r*(sceneStage==3.?1.:blue);');
  source=source.replace('film=mix(film,art,.35);','film=mix(film,art,sceneStage==3.?.78:.35);');
  return source;
 };
 const build=proto.buildWholeState;
 proto.buildWholeState=function(ppu,s,boss,origin){
  build.call(this,ppu,s,boss,origin);
  this.restoredEnvironmentStats={stage:s.stage,foliage:s.stage===1,waterPixels:0};
  if(s.stage===1&&!boss){const a=this.environmentData,tops=this.sourceSurface?.tops;for(let y=0;y<240;y++)for(let x=0;x<256;x++)a[(y*256+x)*4+2]=Math.round(Math.max(0,Math.min(1,((tops?.[x]??240)-y-18)/10))*Math.max(0,Math.min(1,(y-2)/6))*255);}
  if(s.stage!==3||boss||origin.y<240||!this.environmentActive)return;
  this.waterPaintingCache??=new WeakMap();let analysis=this.waterPaintingCache.get(s.image);
  if(!analysis){const c=document.createElement('canvas');[c.width,c.height]=s.reference_dimensions;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(s.image,0,0,c.width,c.height);analysis={width:c.width,height:c.height,pixels:x.getImageData(0,0,c.width,c.height).data};this.waterPaintingCache.set(s.image,analysis);}
  const pack=s.packing,a=this.environmentData,m=this.worldMeta,codes=this.sourceSurface?.codes;
  for(let y=0;y<240;y++)for(let x=0;x<256;x++){
   // The shader expands each240-row native page to its256-row painted page.
   // Mask coordinates must use that same conversion, including the16-row gap.
   const i=y*256+x,o=i*4,nativeY=origin.y+y,wy=Math.floor(nativeY/240)*256+nativeY%240,col=Math.max(0,Math.min(pack.columns-1,Math.floor(wy/pack.core))),sx=col*256+x,sy=wy-col*pack.core+pack.overlap;
   const j=(Math.max(0,Math.min(analysis.height-1,Math.floor(sy)))*analysis.width+sx)*4,p=analysis.pixels,r=p[j],g=p[j+1],b=p[j+2];
   const wet=Math.max(0,Math.min(1,(b-r-4)/18))*Math.max(0,Math.min(1,(b-g*.85-3)/12));
   let protectedEdge=m[o]!==255||m[o+2]>=3;
   for(let dy=-2;dy<=2&&!protectedEdge;dy++)for(let dx=-2;dx<=2;dx++){const xx=x+dx,yy=y+dy;if(xx>=0&&xx<256&&yy>=0&&yy<240&&[1,3].includes(codes?.[yy*256+xx])){protectedEdge=true;break;}}
   a[o]=protectedEdge?0:Math.round(wet*255);a[o+1]=0;if(a[o])this.restoredEnvironmentStats.waterPixels++;
  }
  this.atmosphereStats.waterPixels=this.restoredEnvironmentStats.waterPixels;
 };
 const draw=proto.draw;
 proto.draw=function(...args){
  const background=draw.apply(this,args),ppu=args[1],s=this.worldStages?.[args[2]];
  this.baseGridStats={stage:(args[2]||0)+1,segments:0,nativeCHR:true};
  if(!s||![2,4].includes(s.stage)||this.wholeStats?.boss||background.width!==1024||background.height!==960||!args[7])return background;
  const base=ppu.f_bgPatternTable?256:0,paths=[];
  for(let y=120;y<176;y+=8)for(let x=32;x<224;x+=8){
   const j=y*320+x+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j];
   if(id<252||id>255||pal!==4)continue;
   const tile=ppu.ptTile[base+id],points=[];
   for(let dx=0;dx<8;dx++){let yy=0,n=0;for(let dy=0;dy<8;dy++){const v=tile.pix[dy*8+dx],color=ppu.imgPalette[pal+v],peak=Math.max(color&255,color>>8&255,color>>16&255);if(v&&peak>150){yy+=dy+.5;n++;}}if(n)points.push([x+dx+.5,y+yy/n]);}
   if(points.length>1)paths.push(points);
  }
  this.baseGridStats.segments=paths.length;if(!paths.length)return background;
  const c=this.baseGridCanvas??=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d');x.drawImage(background,0,0);x.save();x.scale(4,4);x.lineJoin=x.lineCap='round';
  const stroke=(color,width,blur)=>{x.strokeStyle=color;x.lineWidth=width;x.shadowColor=color;x.shadowBlur=blur;x.beginPath();for(const path of paths){x.moveTo(...path[0]);for(const p of path.slice(1))x.lineTo(...p);}x.stroke();};
  stroke(s.stage===2?'#58caff':'#ff8d6d',1.4,8);stroke('#edffff',.55,0);x.restore();return c;
 };
})();
