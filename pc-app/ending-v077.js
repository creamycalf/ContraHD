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
   }
   this.last={phase:'evacuation',origin,nativePosition:true,nativeFigureFrames:true};
  }else{
   const sky=ctx.createLinearGradient(0,192,0,576);sky.addColorStop(0,'#030911');sky.addColorStop(1,'#132334');ctx.fillStyle=sky;ctx.fillRect(32,192,960,384);
   const sea=ctx.createLinearGradient(0,576,0,704);sea.addColorStop(0,'#164250');sea.addColorStop(1,'#071c29');ctx.fillStyle=sea;ctx.fillRect(32,576,960,128);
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
