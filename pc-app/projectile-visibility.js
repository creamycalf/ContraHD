/* A visual core/outline follows displayed native player-shot ownership only. */
(()=>{
 const previous=paint;
 paint=function(){const result=previous();if(!nes||!showHD||!gameplayPresentationActive())return result;const mode=document.body.dataset.display,out=mode==='stretch'?$('stretch-screen'):mode==='wide'?$('wide-screen'):screen;if(!out||out.hidden)return result;const x=out.getContext('2d'),w=out.width,stage=renderer.worldStages[level],origin=renderer.getOrigin(stage,nes.ppu),wide=mode==='wide'&&stage.kind==='horizontal'&&w>1024,view=wide?renderer.wideWorld.viewport(level,origin,w/960):null,k=mode==='stretch'?window.sceneStretchAudit?.k||1:1;
 const display=nes.worldDisplay096?.displayed,current=display?.stage===level,shots=current?display.projectiles:[],selected=new Set(current?display.selected:[]),range=!!nes.liveProjectiles092?.context()?.originalRange,edges=wide?window.worldEdgePoses106?.(nes,'projectiles'):null;
 const marks=[];for(let entity=2;entity<10;entity++){
  const p=ContraJP.getEntity(nes.ppu,entity),shot=shots.find(s=>Math.floor(s.slot/2)+2===entity&&selected.has(s.slot));
  if(!p||shot&&edges?.has(shot.slot))continue;
  marks.push({x:(p.x+p.w/2)*4,y:(p.y+p.h/2)*4,w:p.w,h:p.h,opacity:range?(shot?.rangeOpacity??1):1});
 }
 if(wide)for(const p of shots){
  if(!p.sprite||!selected.has(p.slot)||!edges?.has(p.slot)&&p.x>=origin.x&&p.x<origin.x+256)continue;
  const r=edges?.get(p.slot)?.record||actors.campaign.find(r=>r.code===p.sprite&&r.parts.every(s=>{const b=(s.tile&1)*256+(s.tile&254),hashes=actors.tileHashes(nes.ppu);return hashes[b]===s.hashes[0]&&hashes[b+1]===s.hashes[1];}));
  const [bx,by,bw,bh]=r?.bounds||[0,0,4,4],wx=p.x+(p.attr&64?-bx-bw:bx),wy=p.y+(p.attr&128?2-by-bh:by);
  marks.push({world:true,x:(wx+bw/2-view.x)*4,y:(wy+bh/2)*4,w:bw,h:bh,opacity:range?(p.rangeOpacity??1):1});
 }
 x.save();for(const p of marks){const px=p.world?p.x:wide?p.x+(origin.x-view.x)*4:mode==='stretch'?w/2+(p.x-512)*k:p.x,py=p.y;
  x.globalAlpha=p.opacity;x.strokeStyle='#2b1605';x.fillStyle='#ffcf45';x.shadowColor='#ffe28a';x.shadowBlur=10;
  if(p.w>24||p.h>24){const dx=Math.max(0,p.w-p.h)*2,dy=Math.max(0,p.h-p.w)*2;x.lineCap='round';x.beginPath();x.moveTo(px-dx,py-dy);x.lineTo(px+dx,py+dy);x.lineWidth=8;x.stroke();x.shadowBlur=0;x.strokeStyle='#fffde8';x.lineWidth=3.5;x.stroke();}
  else{x.beginPath();x.arc(px,py,10,0,Math.PI*2);x.fill();x.shadowBlur=0;x.lineWidth=3;x.stroke();x.beginPath();x.arc(px,py,4.8,0,Math.PI*2);x.fillStyle='#fffde8';x.fill();}
 }x.restore();window.projectileVisibilityAudit={count:marks.length,beams:marks.filter(p=>p.w>24||p.h>24).length,opacities:marks.map(p=>p.opacity),visualRadius:2.5,bodyDiameterAt720:15,nativePhysicsWrites:0};return result;};
})();
