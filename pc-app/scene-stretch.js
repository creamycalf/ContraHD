/* Presentation-only projection: background scales, actor shapes do not. */
(()=>{
 const active=()=>document.body.dataset.display==='stretch'&&nes&&gameplayPresentationActive()&&showHD&&materials;
 let cachedProjection=null,lastStyle=null;
 const projection=()=>{if(cachedProjection)return cachedProjection;const box=screen.parentElement,k=Math.max(1,Math.min(960*box.clientWidth/box.clientHeight/1024,(21/9)*960/1024));return {k,w:Math.round(960*box.clientWidth/box.clientHeight)};};
 const canvas=document.createElement('canvas');canvas.id='stretch-screen';screen.after(canvas);Object.assign(canvas.style,{position:'absolute',inset:'0',width:'100%',height:'100%',objectFit:'contain',pointerEvents:'none',zIndex:'2'});canvas.hidden=true;
 let mapping=false,frameAnchored=0;
 function wrap(object,name){const prior=object[name];if(!prior)return;object[name]=function(context,...args){if(!active())return prior.call(this,context,...args);const before=mapping,draw=context.drawImage;mapping=true;context.drawImage=function(image,...a){if(frameAnchored)return draw.call(this,image,...a);const {k,w}=projection(),m=this.getTransform();let dx,dy,dw,dh;if(a.length===8)[,,,,dx,dy,dw,dh]=a;else if(a.length===4)[dx,dy,dw,dh]=a;else{[dx,dy]=a;dw=image.width;dh=image.height;}const cx=m.a*(dx+dw/2)+m.c*(dy+dh/2)+m.e;this.save();this.setTransform(m.a,m.b,m.c,m.d,m.e+(w-1024)/2+(k-1)*(cx-512),m.f);try{return draw.call(this,image,...a);}finally{this.restore();}};try{return prior.call(this,context,...args);}finally{mapping=before;context.drawImage=draw;}};}
 // One translation per complete source frame, including recoil pieces.
 // Mapping each drawImage center independently separates arms/legs/weapon parts.
 // Each chain uses one offset. Keep the original spacing and orientation of its joints.
 const socket111=(p,s)=>level===2&&renderer.wholeStats?.origin?.y===0&&/^combat-1\/[56]$/.test(s.index)?(p.x+p.w/2<128?72:184):0;
 // Sweep a tapered, ribbed surface through the live joint centres.
 const replaced114=new Set();
 function tendon114(ctx,path){
  const end=path.length-1;
  for(let i=0;i<end;i++){
   const a=path[Math.max(0,i-1)],b=path[i],c=path[i+1],d=path[Math.min(end,i+2)];
   for(let j=0;j<18;j++){
    const t=j/18,point=[],dir=[];
    for(let n=0;n<2;n++){
     const v=(c[n]-a[n])*.5,w=(d[n]-b[n])*.5,h=c[n]-b[n];
     const q=3*h-2*v-w,r=v+w-2*h;
     point.push(b[n]+t*(v+t*(q+t*r)));dir.push(v+t*(2*q+3*r*t));
    }
    const angle=Math.atan2(dir[1],dir[0]),phase=(i+t)/end;
    const radius=(7.9-2.9*phase)*(1+.105*Math.sin(j*Math.PI/3));
    ctx.save();ctx.translate(...point);ctx.rotate(angle);
    const light=Math.cos(angle)-.45*Math.sin(angle);
    if(light<0)ctx.scale(1,-1);
    const g=ctx.createLinearGradient(0,-radius,0,radius);
    const colors=['#090c0b','#635740','#dbcb95','#786e52','#393930','#242a25','#0a0d0b','#51442e','#070907'];
    colors.forEach((v,n)=>g.addColorStop(n/8,v));
    ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,3.4,radius,0,0,Math.PI*2);ctx.fill();
    if(j%6===0){
     ctx.beginPath();ctx.ellipse(0,0,3.4,radius,0,-1.57,1.57);
     ctx.strokeStyle='#050706dc';ctx.lineWidth=1.65;ctx.stroke();
    }
    ctx.restore();
   }
  }
  const [x,y]=path[end],g=ctx.createRadialGradient(x-1,y-2,.1,x,y,8);
  ['#ffcd77','#9d230c','#320e04','#171410','#ae9861','#15150f'].forEach((v,i)=>g.addColorStop(i/5,v));
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(x,y,8,0,Math.PI*2);ctx.fill();
 }
 const actorFrame=actors.drawCampaignFrame;
 actors.drawCampaignFrame=function(context,core,p,s){
  if(replaced114.size&&socket111(p,s)&&replaced114.has([p.x+p.w/2,p.y+p.h/2].join()))return;
  if(!active())return actorFrame.call(this,context,core,p,s);
  const {k,w}=projection(),center=(socket111(p,s)||((s.x??p.x)+(s.w??p.w)/2))*4,prior=mapping;
  context.save();context.translate((w-1024)/2+(k-1)*(center-512),0);mapping=true;frameAnchored++;
  try{return actorFrame.call(this,context,core,p,s);}finally{frameAnchored--;mapping=prior;context.restore();}
 };
 const enemies111=actors.enemies;
 actors.enemies=function(ctx,core,...args){
  replaced114.clear();
  if((active()||document.body.dataset.display==='original')&&level===2&&renderer.wholeStats?.origin?.y===0){
   const {k,w}=active()?projection():{k:1,w:1024},arms=[[],[]];
   for(let slot=0;slot<16;slot++){
    const p=ContraJP.getEntity(core.ppu,slot+10);if(!p)continue;
    const s=this.resolveEnemy(core,p,slot),socket=s&&socket111(p,s);if(!socket)continue;
    arms[Number(socket>128)].push([p.x+p.w/2,p.y+p.h/2]);
   }
   window.armAudit111=arms;
   for(const [side,chain] of arms.entries()){
    if(!chain.length)continue;
    const pivot=side?184:72,points=chain.slice();
    ctx.save();ctx.translate((w-1024)/2+(k-1)*(pivot-128)*4,0);ctx.scale(4,4);
    const path=[[side?181:74,74]];
    let x=pivot,y=87;
    while(points.length){
     const distance=([u,v])=>Math.hypot(x-u,y-v);
     points.sort((a,b)=>distance(a)-distance(b));
     if(distance(points[0])>19)break;
     [x,y]=points.shift();path.push([x,y]);
    }
    if(path.length>2&&!points.length){
     tendon114(ctx,path);
     for(const xy of chain)replaced114.add(xy.join());
    }
    ctx.restore();
   }
  }
  try{return enemies111.call(this,ctx,core,...args)}finally{replaced114.clear()}
 };
 for(const name of ['player','enemies','turrets'])wrap(actors,name);
 wrap(particles,'paint');
 const clip=actors.clipRaster;actors.clipRaster=function(...args){if(window.nativeActorPadding106||active()&&mapping)return;return clip.apply(this,args);};
 // Background mechanisms stretch with the scene. HUD remains ordinary size.
 const hud=presentation.drawHUD;presentation.drawHUD=function(context,...args){if(!active())return hud.call(this,context,...args);context.save();context.translate((projection().w-1024)/2,0);try{return hud.call(this,context,...args);}finally{context.restore();}};
 const priorPaint=paint;paint=function(){cachedProjection=null;const is=active();if(is)cachedProjection=projection();if(is){const f=window.nativeForeground088??=document.createElement('canvas');const {w}=projection();if(f.width!==w){f.width=w;f.height=960;}}const result=priorPaint();if(canvas.hidden===active())canvas.hidden=!active();if(canvas.hidden&&lastStyle!==null){Object.assign(renderer.canvas.style,{left:'0',right:'auto',width:'100%',objectFit:'contain'});lastStyle=null;}if(canvas.hidden)return result;const {k,w}=projection();if(canvas.width!==w){canvas.width=w;canvas.height=960;}const x=canvas.getContext('2d');x.clearRect(0,0,w,960);const width=1024*k,left=(w-width)/2;const backdrop=renderer.canvas;if(backdrop.hidden)backdrop.hidden=false;const styleKey=w+':'+k;if(lastStyle!==styleKey){Object.assign(backdrop.style,{left:(left/w*100)+'%',right:'auto',width:(width/w*100)+'%',height:'100%',objectFit:'fill'});lastStyle=styleKey;}x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';if(left>1){x.fillStyle='#030913';x.fillRect(0,0,left+1,960);x.fillRect(w-left-1,0,left+1,960);const feather=Math.min(128,width/8);for(const right of [false,true]){const a=right?w-left-feather:left,g=x.createLinearGradient(a,0,a+feather,0);g.addColorStop(right?0:1,'#03091300');g.addColorStop(right?1:0,'#030913');x.fillStyle=g;x.fillRect(a,0,feather,960);}}if(renderer.baseGridStretch106)x.drawImage(renderer.baseGridStretch106,left,0,width,960);
  if(level===0)drawLeaves111(x,left,width);
  if(level===7&&renderer.jawOverlay106)x.drawImage(renderer.jawOverlay106,left,0,width,960);
  if(renderer.mechanismOverlay066)drawMechanismStretch106(x,renderer.mechanismOverlay066,renderer.mechanismGroups106,k,w,renderer.mechanismNativePadding106||0);
 x.drawImage(nativeForeground088,0,0);window.sceneStretchAudit={stage:level+1,k,width:w,actorShapeScale:1,backgroundScale:k,logicWrites:0,raster:renderer.stretchRaster106,maxAspect:21/9,sideFade:left>1,sidePixels:left};return result;};
 campaignReady059.then(()=>{const select=$('display-fit');select.innerHTML='<option value="stretch">场景拉伸</option><option value="wide">真宽屏</option><option value="original">原比例</option>';const value=campaign059.profile.settings.sceneDisplayMode||'stretch';select.value=value;document.body.dataset.display=value;select.onchange=()=>{document.body.dataset.display=select.value;campaign059.profile.settings.sceneDisplayMode=select.value;campaign059.persist(false);setWidescreenAspect(campaign059.profile.settings.widescreenAspect||'auto',false);paint();};});
})();
