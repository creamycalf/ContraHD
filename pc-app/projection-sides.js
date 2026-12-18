/* Impassable scenery extends native stages; controller/physics geometry is untouched. */
(()=>{
 const sources={1:'stage2-bulkhead',2:'stage3-canyon-native',3:'stage4-bulkhead'},images=new Map();
 window.projectionSceneryReady106=Promise.all(Object.entries(sources).map(async([stage,name])=>{
  const im=new Image();im.decoding='async';im.src='../art/v106-development/generated/'+name+'.png';
  await im.decode();images.set(+stage,im);
 })).catch(error=>{window.projectionSceneryError106=String(error);});
 // Native stage 3 stops the player center at x=25 and x=230.
 // Fade only the background beyond the boots, before actors and projectiles.
 window.waterfallEdges146=(ctx,left,width)=>{
  if(level!==2||!showHD||!materials||!(renderer.wholeStats?.origin?.y>0))return;
  const span=width*25/256;
  ctx.save();
  for(const dir of [1,-1]){
   const edge=dir===1?left:left+width;
   const g=ctx.createLinearGradient(edge,0,edge+dir*span,0);
   g.addColorStop(0,'rgba(2,10,15,.98)');
   g.addColorStop(.52,'rgba(2,10,15,.91)');
   g.addColorStop(.78,'rgba(2,10,15,.55)');
   g.addColorStop(1,'rgba(2,10,15,0)');
   ctx.fillStyle=g;ctx.fillRect(edge,0,dir*span,960);
  }
  ctx.restore();
 };
 window.drawProjectionSides=(ctx,width,height,stage)=>{
  const enabled=window.campaign059?.profile?.settings?.projectionSides??!!window.CONTRA_WIDE_LAYOUT_DEFAULT,side=(width-1024)/2,im=images.get(stage);
  const audit=window.projectionSidesAudit={stage:stage+1,enabled,drawn:false,nativeRect:{x:Math.max(0,side),y:0,width:Math.min(width,1024),height},source:sources[stage],geometryWrites:0};
  if(!enabled||!im||side<=0)return;
  const worldHeight=stage===2?2160:240,origin=stage===2?renderer.getOrigin(renderer.worldStages[2],nes.ppu).y:0,sy=origin/worldHeight*im.height,sh=240/worldHeight*im.height,sw=152/560*im.width;
  const extent=152*4;
  ctx.save();ctx.beginPath();ctx.rect(0,0,side,height);ctx.rect(width-side,0,side,height);ctx.clip();
  // Only the generated gutters are consumed. The central native picture stays exact.
  ctx.drawImage(im,0,sy,sw,sh,side-extent,0,extent,height);
  ctx.drawImage(im,im.width-sw,sy,sw,sh,width-side,0,extent,height);
  if(side>extent){
   const extra=side-extent;
   ctx.drawImage(im,0,sy,1,sh,0,0,extra,height);ctx.drawImage(im,im.width-1,sy,1,sh,width-extra,0,extra,height);
   for(const right of [false,true]){const x=right?width-extra:0,g=ctx.createLinearGradient(x,0,x+extra,0);g.addColorStop(right?0:1,'rgba(0,0,0,0)');g.addColorStop(right?1:0,'rgba(0,0,0,.95)');ctx.fillStyle=g;ctx.fillRect(x,0,extra,height);}
  }
  if(stage===2&&origin>0){ctx.fillStyle='rgba(2,10,15,.58)';ctx.fillRect(0,0,width,height);}
  const fade=renderer.sceneTintState095?.global??1;if(fade<1){ctx.fillStyle=`rgba(0,0,0,${1-fade})`;ctx.fillRect(0,0,width,height);}
  ctx.restore();Object.assign(audit,{drawn:true,originY:origin,worldHeight,coverage:'21:9; outer fade beyond'});
 };
 campaignReady059.then(()=>{
  const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='projection-sides';input.checked=campaign059.profile.settings.projectionSides??!!window.CONTRA_WIDE_LAYOUT_DEFAULT;
  label.append(input,document.createTextNode(' 基地舱壁与瀑布峡谷'));$('settings-menu').querySelector('.settings').append(label);
  input.onchange=()=>{campaign059.profile.settings.projectionSides=input.checked;campaign059.persist(false);paint();};
 });
})();
