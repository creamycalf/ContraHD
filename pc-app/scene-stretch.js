/* Presentation-only projection: background scales, actor shapes do not. */
(()=>{
 const active=()=>document.body.dataset.display==='stretch'&&nes&&gameplayPresentationActive()&&showHD&&materials;
 let cachedProjection=null,lastStyle=null;
 const projection=()=>{if(cachedProjection)return cachedProjection;const box=screen.parentElement,k=Math.max(1,Math.min(960*box.clientWidth/box.clientHeight/1024,(21/9)*960/1024));return {k,w:Math.round(960*box.clientWidth/box.clientHeight)};};
 const canvas=document.createElement('canvas');canvas.id='stretch-screen';screen.after(canvas);Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'contain',pointerEvents:'none',zIndex:'2'});canvas.hidden=true;
 let mapping=false,frameAnchored=0;
 // A raised gun widens the pose box, so its middle is up to 5.5 native pixels
 // ahead of the feet. Project the player from the ROM position that decides
 // landings; otherwise he slides off ledges and jumps sideways when turning.
 let drawingPlayer149=false;
 const playerCenter149=(middle,image)=>{
  if(!drawingPlayer149)return middle;
  const m=nes.cpu.mem,one=m[0x334]*4,two=m[0x335]*4;
  if(image&&(image===actors.barrierPlayer143||image===actors.barrierGlow143))return one;
  if(m[0x22]===1&&Math.abs(two-middle)<Math.abs(one-middle))return Math.abs(two-middle)<=96?two:middle;
  return Math.abs(one-middle)<=96?one:middle;
 };
 function wrap(object,name){const prior=object[name];if(!prior)return;object[name]=function(context,...args){if(!active())return prior.call(this,context,...args);const before=mapping,draw=context.drawImage;mapping=true;context.drawImage=function(image,...a){if(frameAnchored)return draw.call(this,image,...a);const {k,w}=projection(),m=this.getTransform();let dx,dy,dw,dh;if(a.length===8)[,,,,dx,dy,dw,dh]=a;else if(a.length===4)[dx,dy,dw,dh]=a;else{[dx,dy]=a;dw=image.width;dh=image.height;}const cx=playerCenter149(m.a*(dx+dw/2)+m.c*(dy+dh/2)+m.e,image);this.save();this.setTransform(m.a,m.b,m.c,m.d,m.e+(w-1024)/2+(k-1)*(cx-512),m.f);try{return draw.call(this,image,...a);}finally{this.restore();}};try{return prior.call(this,context,...args);}finally{mapping=before;context.drawImage=draw;}};}
 // One translation per complete source frame, including recoil pieces.
 // Mapping each drawImage center independently separates arms/legs/weapon parts.
 // Each chain uses one offset. Keep the original spacing and orientation of its joints.
 const socket111=(p,s)=>level===2&&renderer.wholeStats?.origin?.y===0&&/^combat-1\/[56]$/.test(s.index)?(p.x+p.w/2<128?72:184):0;
 // Cache each source palette separately so native flash frames stay distinct.
 const palette123=actors.paletteArt,bronze123=new WeakMap();
 actors.paletteArt=function(s,ppu){
  const a=palette123.call(this,s,ppu);
  if(level!==2||renderer.wholeStats?.origin?.y!==0||!/^combat-1\/[56]$/.test(s.index))return a;
  let cache=bronze123.get(a.image);
  if(!cache)bronze123.set(a.image,cache=new Map());
  const key=[a.sx,a.sy,a.sw,a.sh].join();
  if(!cache.has(key)){
   const c=document.createElement('canvas');c.width=a.sw;c.height=a.sh;
   const g=c.getContext('2d');
   g.filter='saturate(23%) brightness(78%) contrast(116%)';
   g.drawImage(a.image,a.sx,a.sy,a.sw,a.sh,0,0,c.width,c.height);
   cache.set(key,{image:c,sx:0,sy:0,sw:c.width,sh:c.height});
  }
  return cache.get(key);
 };
 // Enemies the player can stand on are ground: their ride width is measured in
 // native pixels, so the picture must widen with the map like the fixed ledges.
 const rideable149={2:[16],6:[20,21]};
 const platform149=(core,p)=>{
  const kinds=rideable149[level];if(!kinds)return false;
  const m=core.cpu.mem,cx=p.x+p.w/2,cy=p.y+p.h/2;
  for(let i=0;i<16;i++)if(m[0x4b8+i]&&kinds.includes(m[0x528+i])&&Math.abs(m[0x33e+i]-cx)<=8&&Math.abs(m[0x324+i]-cy)<=16)return true;
  return false;
 };
 const actorFrame=actors.drawCampaignFrame;
 actors.drawCampaignFrame=function(context,core,p,s){
  const pivot=socket111(p,s);
  if(pivot&&window.armAudit111)window.armAudit111[Number(pivot>128)].push([p.x+p.w/2,p.y+p.h/2]);
  // The barrier composes the body on a native-width layer first; only the
  // finished layer is projected (see wrap), never the parts inside it.
  const stretch=active()&&context.canvas!==actors.barrierPlayer143;
  if(!stretch&&!pivot)return actorFrame.call(this,context,core,p,s);
  const {k,w}=stretch?projection():{k:1,w:1024},middle=((s.x??p.x)+(s.w??p.w)/2)*4,center=pivot?pivot*4:playerCenter149(middle),prior=mapping;
  context.save();// Translate the complete chain to the painted socket without stretching the links.
  const offset=pivot?(pivot===72?1:-2)*k*4:0;
  context.translate((w-1024)/2+(k-1)*(center-512)+offset,0);mapping=true;
  if(stretch&&p.w>=24&&platform149(core,p)){context.translate(center,0);context.scale(k,1);context.translate(-center,0);}
 frameAnchored++;
  try{
   // Seat a matching fixed collar in the socket, one link above the first moving joint.
   if(pivot&&p.x+p.w/2===pivot&&p.y+p.h/2===87){
    context.save();context.translate(0,-14*4);
    try{actorFrame.call(this,context,core,p,s)}finally{context.restore()}
   }
   return actorFrame.call(this,context,core,p,s);
  }finally{frameAnchored--;mapping=prior;context.restore();}
 };
 const enemies111=actors.enemies;
 actors.enemies=function(ctx,core,...args){
  if(level===2&&renderer.wholeStats?.origin?.y===0)window.armAudit111=[[],[]];
  return enemies111.call(this,ctx,core,...args);
 };
 for(const name of ['player','enemies','turrets'])wrap(actors,name);
 const player149=actors.player;
 actors.player=function(...args){drawingPlayer149=true;try{return player149.apply(this,args)}finally{drawingPlayer149=false}};
 wrap(particles,'paint');
 const clip=actors.clipRaster;actors.clipRaster=function(...args){if(window.nativeActorPadding106||active()&&mapping)return;return clip.apply(this,args);};
 // Background mechanisms stretch with the scene. HUD remains ordinary size.
 const hud=presentation.drawHUD;presentation.drawHUD=function(context,...args){if(!active())return hud.call(this,context,...args);context.save();context.translate((projection().w-1024)/2,0);try{return hud.call(this,context,...args);}finally{context.restore();}};
 const priorPaint=paint;paint=function(){cachedProjection=null;const is=active();if(is)cachedProjection=projection();if(is){const f=window.nativeForeground088??=document.createElement('canvas');const {w}=projection();if(f.width!==w){f.width=w;f.height=960;}}const result=priorPaint();if(canvas.hidden===active())canvas.hidden=!active();if(canvas.hidden&&lastStyle!==null){Object.assign(renderer.canvas.style,{left:'0',right:'auto',width:'100%',objectFit:'contain'});lastStyle=null;}if(canvas.hidden)return result;const {k,w}=projection();const h=Math.min(960,window.mobileHeight130||960),rw=Math.round(w*h/960);if(canvas.width!==rw||canvas.height!==h){canvas.width=rw;canvas.height=h;}const x=canvas.getContext('2d');x.setTransform(rw/w,0,0,h/960,0,0);x.clearRect(0,0,w,960);const width=1024*k,left=(w-width)/2;const backdrop=renderer.canvas;if(backdrop.hidden)backdrop.hidden=false;const styleKey=w+':'+k;if(lastStyle!==styleKey){Object.assign(backdrop.style,{left:(left/w*100)+'%',right:'auto',width:(width/w*100)+'%',height:'100%',objectFit:'fill'});lastStyle=styleKey;}x.imageSmoothingEnabled=true;x.imageSmoothingQuality=window.mobileHeight130?'low':'high';if(left>1){x.fillStyle='#030913';x.fillRect(0,0,left+1,960);x.fillRect(w-left-1,0,left+1,960);const feather=Math.min(128,width/8);for(const right of [false,true]){const a=right?w-left-feather:left,g=x.createLinearGradient(a,0,a+feather,0);g.addColorStop(right?0:1,'#03091300');g.addColorStop(right?1:0,'#030913');x.fillStyle=g;x.fillRect(a,0,feather,960);}}if(renderer.baseGridStretch106)x.drawImage(renderer.baseGridStretch106,left,0,width,960);
  if(level===0)drawLeaves111(x,left,width);
  if(level===7&&renderer.jawOverlay106)x.drawImage(renderer.jawOverlay106,left,0,width,960);
  if(renderer.mechanismOverlay066)drawMechanismStretch106(x,renderer.mechanismOverlay066,renderer.mechanismGroups106,k,w,renderer.mechanismNativePadding106||0);

 x.drawImage(nativeForeground088,0,0);window.sceneStretchAudit={stage:level+1,k,width:w,actorShapeScale:1,backgroundScale:k,logicWrites:0,raster:renderer.stretchRaster106,maxAspect:21/9,sideFade:left>1,sidePixels:left};return result;};
 campaignReady059.then(()=>{const select=$('display-fit');select.innerHTML='<option value="stretch">场景拉伸</option><option value="wide">真宽屏</option><option value="original">原比例</option>';const value=campaign059.profile.settings.sceneDisplayMode||'stretch';select.value=value;document.body.dataset.display=value;select.onchange=()=>{document.body.dataset.display=select.value;campaign059.profile.settings.sceneDisplayMode=select.value;campaign059.persist(false);setWidescreenAspect(campaign059.profile.settings.widescreenAspect||'auto',false);paint();};});
})();
