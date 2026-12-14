/* Ending phases remain owned by Japan ROM. Credits are explicitly customized
 * for the user; this is a fan-project team card, not the original game staff. */
class EndingPresentation048 {
 constructor(){this.pending=null;this.ready=false;this.last={};}
 load(){
  if(this.pending)return;this.pending=(async()=>{
   this.data=await fetch('../art/v048-ending/production.json').then(r=>r.json());
   this.image=await FastAssets047.image('../art/v048-ending/'+this.data.image);
   this.patches=await FastAssets047.image('../art/v048-ending/ending-local-patches-original.png');
   this.anchors=new Map(this.data.anchors.map(a=>[a.id+'/'+a.pal+'/'+a.hash,a]));this.ready=true;
  })().catch(e=>{this.error=String(e);});
 }
 art(ctx,name,x,y,w,h){const b=this.data.regions[name];ctx.drawImage(this.image,...b,x,y,w,h);}
 helicopterOrigin(nes){
  const p=nes.ppu,base=p.f_bgPatternTable?256:0,hashes=Array.from({length:256},(_,i)=>renderer.hash(p.ptTile[base+i].pix)),votes=new Map();
  const phase=p.bgUVContext[32*320+32],dx=phase&7,dy=phase>>3;
  for(let y=-dy;y<240;y+=8)for(let x=-dx;x<256;x+=8){
   const xx=Math.max(0,x),yy=Math.max(0,y),j=yy*320+xx+32,id=p.bgTileContext[j],a=this.anchors.get(id+'/'+p.bgAttrContext[j]+'/'+hashes[id]);if(!a)continue;
   const bx=x-a.offsetX,by=y-a.offsetY,key=bx+'/'+by,v=votes.get(key)||{x:bx,y:by,n:0};v.n++;votes.set(key,v);
  }
  return [...votes.values()].sort((a,b)=>b.n-a.n)[0];
 }
 nativeFigures(ctx,nes,buffer,origin){
  // Only the original pilot/flag/light entities sample the edited frame.
  // Unrelated generated pixels never replace the scene or vehicle painting.
  for(let id=10;id<=17;id++){
   const e=ContraJP.getEntity(nes.ppu,id);if(!e)continue;
   const sx=(e.x-origin.x+20)*4/1024*this.patches.width,sy=(e.y-origin.y+96)*4/960*this.patches.height;
   ctx.save();actors.clipRaster(ctx,nes.ppu,e);ctx.drawImage(this.patches,sx,sy,e.w*4/1024*this.patches.width,e.h*4/960*this.patches.height,e.x*4,e.y*4,e.w*4,e.h*4);ctx.restore();
  }
 }
 distantHelicopter(ctx,nes,buffer,e){
  const pts=[];
  for(let y=Math.max(0,e.y);y<Math.min(240,e.y+e.h);y++)for(let x=Math.max(0,e.x);x<Math.min(256,e.x+e.w);x++){
   const c=buffer[y*256+x],r=c&255,g=c>>8&255,b=c>>16&255;
   if(b>r+24&&b>g+16)pts.push([x-e.x,y-e.y]);
  }
  let angle=-Math.PI/4;
  if(pts.length>=4){const mx=pts.reduce((s,p)=>s+p[0],0)/pts.length,my=pts.reduce((s,p)=>s+p[1],0)/pts.length;let xx=0,yy=0,xy=0;for(const p of pts){const x=p[0]-mx,y=p[1]-my;xx+=x*x;yy+=y*y;xy+=x*y;}angle=.5*Math.atan2(2*xy,xx-yy);}
  const b=this.data.regions.helicopter,aspect=b[2]/b[3],c=Math.abs(Math.cos(angle)),s=Math.abs(Math.sin(angle)),h=Math.min(e.w/(aspect*c+s),e.h/(aspect*s+c))*4,w=h*aspect;
  ctx.save();ctx.translate((e.x+e.w/2)*4,(e.y+e.h/2)*4);ctx.rotate(angle);ctx.scale(-1,1);this.art(ctx,'helicopter',-w/2,-h/2,w,h);ctx.restore();
  return angle;
 }
 credits(ctx,nes){
  const line=nes.cpu.mem[0x42],cards=[
   [['制作人','魔杰【大的魔杰座】'],['游戏策划人','魔杰【大的魔杰座】']],
   [['创意与美术指导','魔杰【大的魔杰座】、AI'],['场景与角色设计','魔杰【大的魔杰座】、AI']],
   [['程序开发','魔杰【大的魔杰座】、AI'],['动作与画面整合','魔杰【大的魔杰座】、AI']],
   [['音乐改编与音效','魔杰【大的魔杰座】、AI'],['测试与性能优化','魔杰【大的魔杰座】、AI']],
   [['并肩协作','魔杰【大的魔杰座】、AI'],['特别感谢','每一位一起长大的玩家']]
  ],index=Math.min(cards.length-1,Math.floor(line/16));
  const g=ctx.createLinearGradient(0,0,1024,960);g.addColorStop(0,'#07141b');g.addColorStop(.6,'#03080d');g.addColorStop(1,'#101c21');ctx.fillStyle=g;ctx.fillRect(0,0,1024,960);
  ctx.textAlign='center';ctx.fillStyle='#ccab73';ctx.font='22px "Microsoft YaHei",sans-serif';ctx.fillText('RED FALCON  /  MISSION COMPLETE',512,166);
  ctx.fillStyle='#f0eadf';ctx.font='bold 62px "Microsoft YaHei",sans-serif';ctx.fillText('任务完成',512,264);
  ctx.strokeStyle='#42616b';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(240,315);ctx.lineTo(784,315);ctx.stroke();
  cards[index].forEach(([role,name],i)=>{const y=430+i*184;ctx.fillStyle='#97afb8';ctx.font='28px "Microsoft YaHei",sans-serif';ctx.fillText(role,512,y);ctx.fillStyle='#f3d9ad';ctx.font='bold '+(name.length>12?30:43)+'px "Microsoft YaHei",sans-serif';ctx.fillText(name,512,y+66);});
  ctx.fillStyle='#82989e';ctx.font='23px "Microsoft YaHei",sans-serif';ctx.fillText('和 AI 并肩，把童年的想法一点点变成现实',512,844);
  ctx.font='18px "Microsoft YaHei",sans-serif';ctx.fillStyle='#53656e';ctx.fillText('爱好者高清改编团队  ·  原作：KONAMI',512,895);
  this.last={phase:'credits',card:index,nativeLine:line,roles:cards[index]};
 }
 draw(ctx,nes,buffer){
  const m=nes.cpu.mem;if(m[0x18]!==6)return false;this.load();
  const phase=m[0x19];if(phase>=5){ctx.save();this.credits(ctx,nes);ctx.restore();return true;}
  if(phase===0&&this.previousFrameCore===nes){ctx.save();ctx.fillStyle='#000';ctx.fillRect(0,0,1024,960);ctx.globalAlpha=Math.min(1,Math.max(...nes.ppu.imgPalette.map(c=>Math.max(c&255,c>>8&255,c>>16&255)))/255);ctx.drawImage(this.previousFrame,0,0);ctx.restore();return true;}
  if(!this.ready||phase===0)return false;
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.fillStyle='#01050b';ctx.fillRect(0,0,1024,960);
  if(phase<=2){
   this.art(ctx,'scenery',32,112,960,592);
   const origin=this.helicopterOrigin(nes);
   if(origin?.n>=3){
    // Position/scroll come from matching native CHR + palette, never wall time.
    this.art(ctx,'helicopter',origin.x*4,origin.y*4,216*4,64*4);
    this.nativeFigures(ctx,nes,buffer,origin);
    // Slide the adjacent windowed panel into the opening on takeoff.
    const close=Math.max(0,Math.min(1,(96-origin.y)/14));
    if(close){
     const b=this.data.regions.helicopter;
     ctx.save();ctx.translate(origin.x*4,origin.y*4);ctx.scale(864/611,256/241);
     ctx.beginPath();ctx.rect(189,101,89,101);ctx.clip();
     ctx.drawImage(this.helicopterBody065||this.image,...(this.helicopterBody065?[278,101,81,101]:[b[0]+278,b[1]+101,81,101]),278-close*89,101,89,101);
     ctx.restore();
    }
   }
   this.last={phase:'evacuation',origin,nativePosition:true,nativeFigureFrames:true};
  }else{
   const sky=ctx.createLinearGradient(0,192,0,576);sky.addColorStop(0,'#030911');sky.addColorStop(1,'#132334');ctx.fillStyle=sky;ctx.fillRect(32,0,960,576);
   const sea=ctx.createLinearGradient(0,576,0,704);sea.addColorStop(0,'#164250');sea.addColorStop(1,'#071c29');ctx.fillStyle=sea;ctx.fillRect(32,576,960,384);
   const intact=!!ContraJP.getEntity(nes.ppu,19);this.art(ctx,intact?'island':'ruins',66*4,126*4,120*4,22*4);
   const helicopter=ContraJP.getEntity(nes.ppu,20);
   const angle=helicopter?this.distantHelicopter(ctx,nes,buffer,helicopter):null;
   let explosions=0;
   for(let id=10;id<=17;id++){
    const e=ContraJP.getEntity(nes.ppu,id);if(!e)continue;explosions++;
    const cx=(e.x+e.w/2)*4,cy=(e.y+e.h/2)*4,r=Math.max(e.w,e.h)*2;
    const glow=ctx.createRadialGradient(cx,cy,1,cx,cy,r);glow.addColorStop(0,'#ffffec');glow.addColorStop(.18,'#fff7b0');glow.addColorStop(.48,'#ff9b24');glow.addColorStop(.77,'#c22b11b0');glow.addColorStop(1,'#4d0a0300');ctx.fillStyle=glow;ctx.fillRect(cx-r,cy-r,r*2,r*2);
   }
   this.last={phase:'island',intact,helicopter:helicopter&&{x:helicopter.x,y:helicopter.y,w:helicopter.w,h:helicopter.h,angle},explosions,nativePosition:true};
  }
  ctx.restore();return true;
 }
}
const ending048=new EndingPresentation048(),originalCinematic048=CompleteCampaignPresentation.prototype.drawCinematic;
CompleteCampaignPresentation.prototype.drawCinematic=function(ctx,nes,buffer){
 if(ending048.draw(ctx,nes,buffer)){this.last={cinematic:true,endingHD:true,...ending048.last};return true;}
 return originalCinematic048.call(this,ctx,nes,buffer);
};
// Four matched pairs from real development replays. Decode before the first cue.
const album116=[
 ['1-00900','丛林','从像素到夜景','虽然只是一个小的FC游戏，'],
 ['3-03540','瀑布','机械关节','虽然只是原版重制，'],
 ['7-04920','机库','门与透视','但是原来想也不敢想的事，也通过AI实现了，'],
 ['5-00840','雪原','雪山与林海','由衷的感谢AI帮我解决很多问题']
].map(([id,name,detail,line])=>{
 const pair=['png','jpg'].map(ext=>{const i=new Image();i.src='../art/ending-v122/'+id+'.'+ext;i.decode().catch(()=>{});return i});
 return {id,name,detail,line,pair};
});
function thanks116(ctx,elapsed,duration){
 const fit=document.body.dataset.display==='stretch'?Math.max(1,screen.parentElement.clientWidth/screen.parentElement.clientHeight*960/1024):1;
 const w=1024*fit,unit=Math.min(w/1024,1.68),limit=Math.min(76,duration),span=(limit-9)/4;
 const t=Math.max(0,elapsed),i=Math.min(3,Math.floor(t/span)),local=t-i*span;
 const card=album116[i],lines=album116.map(a=>a.line),message=lines.join('');
 const end=t>=4*span,clamp=x=>Math.max(0,Math.min(1,x));
 // Keep the internal comma audible as a reading pause in the long third line.
 const beat=local-1.6,split=card.line.indexOf('，')+1;
 const seconds=split&&split<card.line.length&&beat>split*.35?Math.max(split*.35,beat-3):beat;
 const typed=end?card.line.length:Math.min(card.line.length,Math.floor(Math.max(0,seconds)/.35+1e-5));
 const count=lines.slice(0,i).join('').length+typed;
 ctx.save();ctx.translate(512,0);ctx.scale(1/fit,1);ctx.imageSmoothingEnabled=true;
 const bg=ctx.createLinearGradient(0,0,0,960);bg.addColorStop(0,'#12232b');bg.addColorStop(.62,'#061116');bg.addColorStop(1,'#03070a');
 ctx.fillStyle=bg;ctx.fillRect(-w/2,0,w,960);
 const label=(text,x,y,size,color,align='center')=>{
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;
  ctx.font=size+'px "Microsoft YaHei",sans-serif';ctx.fillText(text,x,y);
 };
 const ink='#f8efdc',brass='#e7b374';
 if(!end){
  const opacity=Math.min(clamp(local/.7),clamp((span-local)/.75));
  ctx.globalAlpha=opacity;
  const width=440*unit,height=width*505/960,half=width+14*unit,top=427-height/2;
  label('制作手记    /    0'+(i+1),-half,top-70,24,brass,'left');
  label(card.name+'    ·    '+card.detail,half,top-70,26,ink,'right');
  for(let j=0;j<2;j++){
   const x=j?14*unit:-half,img=card.pair[j];
   ctx.fillStyle='#071119';ctx.fillRect(x,top,width,height);
   if(img.naturalWidth===256){
    ctx.imageSmoothingEnabled=false;ctx.drawImage(img,0,12,256,224,x,top,width,height);ctx.imageSmoothingEnabled=true;
   }else if(img.naturalWidth)ctx.drawImage(img,0,26,960,505,x,top,width,height);
   ctx.strokeStyle='#78949f60';ctx.lineWidth=1;ctx.strokeRect(x,top,width,height);
   label(j?'高清版':'原版',x+width/2,top+height+36,22,j?brass:'#b3c7ca');
  }
  const size=Math.round(32+9*(unit-1)),y=top+height+136;
  ctx.font=size+'px "Microsoft YaHei",sans-serif';
  const x=-ctx.measureText(card.line).width/2,shown=card.line.slice(0,typed);
  label(shown,x,y,size,ink,'left');
  if(typed<card.line.length){
   ctx.globalAlpha=opacity*(.6+.4*Math.cos(local*6.28));ctx.fillStyle=brass;
   ctx.fillRect(x+ctx.measureText(shown).width+5,y-size*.47,3,size);
  }
 }else{
  ctx.globalAlpha=clamp((t-4*span)/.85)*clamp((limit+.6-t)/1.2);
  label('写在最后',0,242,26,brass);
  ctx.fillStyle=brass;ctx.fillRect(-24,285,48,2);
  lines.forEach((line,n)=>label(line,0,377+77*n,Math.round(33+9*(unit-1)),ink));
 }
 ctx.restore();
 window.endingThanksAudit108={message,nativePhase:5,lines:4,visibleCharacters:count,totalCharacters:message.length,musicElapsed:t,musicDuration:duration,complete:count===message.length,nativeClockUnchanged:true,card:end?'end':card.id,photos:card.pair.map(p=>p.naturalWidth)};
}
