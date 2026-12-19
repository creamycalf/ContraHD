// The player is drawn at sprite scale, but projectile centres are
// projected with the map. Move body and highlight together near the tip.
function poseTip132(nes){
  const m=nes.cpu.mem,aim=Math.min(9,m[0xc2]),air=Boolean(m[0xa0]),water=Boolean(m[0xb2]&&!(m[0xb2]&128));
  const ground=[[5,-27],[13,-16],[16,-5],[13,6],[16,9],[-16,9],[-13,6],[-16,-5],[-13,-16],[-5,-27]];
  const airborne=[[0,-16],[15,-15],[16,0],[15,15],[0,16],[0,16],[-15,15],[-16,0],[-15,-15],[0,-16]];
  const [dx,dy]=(air?airborne:ground)[aim];
  return {x:m[0x334]+dx,y:m[0x31a]+dy,angle:[-Math.PI/2,-Math.PI/4,0,Math.PI/4,air?Math.PI/2:0,air?Math.PI/2:Math.PI,Math.PI*.75,Math.PI,Math.PI*1.25,-Math.PI/2][aim]};
 }
function launchShift132(core,shot){
 const zero={x:0,y:0};
 if(document.body.dataset.display!=='stretch'||shot.w>24||shot.h>24||shot.w===7&&shot.h===7)return zero;
 const m=core.cpu.mem,pose=ContraJP.getPlayer(core.ppu);
 if(!pose||m[0x90]!==1)return zero;
 const x=shot.x+shot.w/2,y=shot.y+shot.h/2,base=m[0x40]&0x81;
 const tip=poseTip132(core),dir=Math.cos(tip.angle),up=Math.sin(tip.angle);
 const k=Math.min(2.1875,Math.max(1,nativeForeground088.width/1024));
 // The body is projected from the ROM foot position (scene-stretch.js).
 const body=pose.x+pose.w/2,foot=Math.abs(m[0x334]-body)<=16?m[0x334]:body,cx=foot+(body-foot)/k,cy=pose.y-(window.contactAudit111?.lift||0);
 let tx=cx+Math.sign(dir)*(pose.w/2-1)/k,ty=cy+pose.h*(pose.h<=16?.52:.30);
 if(base){
  if(Math.abs(x-body)>8||y<cy-6||y>cy+9)return zero;
  tx=cx+(pose.w>20?1.5:0)/k;ty=cy+1;
 }else{
  const d=Math.hypot(x-tip.x,y-tip.y);
  if(d>16)return zero;
  if(m[0xa0]||m[0xa4]){tx=foot+(tip.x-foot)/k;ty=tip.y}
  else if(up<-.3){ty=cy+1; if(Math.abs(dir)<.2)tx=foot+(tip.x-foot)/k}
  else if(up>.3)ty=cy+pose.h*.68;
  const t=Math.max(0,Math.min(1,(16-d)/12));
  return {x:(tx-tip.x-.5)*k*t,y:(ty-tip.y-.5)*t};
 }
 return {x:(tx-x)*k,y:ty-y};
}
/* A visual core/outline follows displayed native player-shot ownership only. */
(()=>{
 const previous=paint;
 paint=function(){const result=previous();if(!nes||!showHD||!gameplayPresentationActive())return result;const mode=document.body.dataset.display,out=mode==='stretch'?$('stretch-screen'):mode==='wide'?$('wide-screen'):screen;if(!out||out.hidden)return result;const x=out.getContext('2d'),w=mode==='stretch'?window.sceneStretchAudit?.width||out.width:out.width,stage=renderer.worldStages[level],origin=renderer.getOrigin(stage,nes.ppu),wide=mode==='wide'&&stage.kind==='horizontal'&&w>1024,view=wide?renderer.wideWorld.viewport(level,origin,w/960):null,k=mode==='stretch'?window.sceneStretchAudit?.k||1:1;
 const display=nes.worldDisplay096?.displayed,current=display?.stage===level,shots=current?display.projectiles:[],selected=new Set(current?display.selected:[]),range=!!nes.liveProjectiles092?.context()?.originalRange,edges=wide?window.worldEdgePoses106?.(nes,'projectiles'):null;
 const marks=[];for(let entity=2;entity<10;entity++){
  const p=ContraJP.getEntity(nes.ppu,entity),shot=shots.find(s=>Math.floor(s.slot/2)+2===entity&&selected.has(s.slot));
  if(!p||shot&&edges?.has(shot.slot))continue;
  const shift=launchShift132(nes,p);
  marks.push({x:(p.x+p.w/2)*4,y:(p.y+p.h/2+shift.y)*4,dx:shift.x*4,w:p.w,h:p.h,opacity:range?(shot?.rangeOpacity??1):1});
 }
 if(wide)for(const p of shots){
  if(!p.sprite||!selected.has(p.slot)||!edges?.has(p.slot)&&p.x>=origin.x&&p.x<origin.x+256)continue;
  const r=edges?.get(p.slot)?.record||actors.campaign.find(r=>r.code===p.sprite&&r.parts.every(s=>{const b=(s.tile&1)*256+(s.tile&254),hashes=actors.tileHashes(nes.ppu);return hashes[b]===s.hashes[0]&&hashes[b+1]===s.hashes[1];}));
  const [bx,by,bw,bh]=r?.bounds||[0,0,4,4],wx=p.x+(p.attr&64?-bx-bw:bx),wy=p.y+(p.attr&128?2-by-bh:by);
  marks.push({world:true,x:(wx+bw/2-view.x)*4,y:(wy+bh/2)*4,w:bw,h:bh,opacity:range?(p.rangeOpacity??1):1});
 }
 x.save();for(const p of marks){const px=p.world?p.x:wide?p.x+(origin.x-view.x)*4:mode==='stretch'?w/2+(p.x-512)*k+(p.dx||0):p.x+(mode==='wide'?(w-1024)/2:0),py=p.y;
  x.globalAlpha=p.opacity;x.strokeStyle='#2b1605';x.fillStyle='#ffcf45';x.shadowColor='#ffe28a';x.shadowBlur=10;
  if(p.w>24||p.h>24){const dx=Math.max(0,p.w-p.h)*2,dy=Math.max(0,p.h-p.w)*2;x.lineCap='round';x.beginPath();x.moveTo(px-dx,py-dy);x.lineTo(px+dx,py+dy);x.lineWidth=8;x.stroke();x.shadowBlur=0;x.strokeStyle='#fffde8';x.lineWidth=3.5;x.stroke();}
  else{x.beginPath();x.arc(px,py,10,0,Math.PI*2);x.fill();x.shadowBlur=0;x.lineWidth=3;x.stroke();x.beginPath();x.arc(px,py,4.8,0,Math.PI*2);x.fillStyle='#fffde8';x.fill();}
 }x.restore();window.projectileVisibilityAudit={count:marks.length,beams:marks.filter(p=>p.w>24||p.h>24).length,opacities:marks.map(p=>p.opacity),visualRadius:2.5,bodyDiameterAt720:15,nativePhysicsWrites:0};return result;};
})();
