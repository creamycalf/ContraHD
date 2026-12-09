/* A visual core/outline follows displayed native player-shot ownership only. */
(()=>{
 const previous=paint;
 paint=function(){const result=previous();if(!nes||!showHD||!gameplayPresentationActive())return result;const mode=document.body.dataset.display,out=mode==='stretch'?$('stretch-screen'):mode==='wide'?$('wide-screen'):screen;if(!out||out.hidden)return result;const x=out.getContext('2d'),w=out.width,stage=renderer.worldStages[level],origin=renderer.getOrigin(stage,nes.ppu),wide=mode==='wide'&&stage.kind==='horizontal'&&w>1024,view=wide?renderer.wideWorld.viewport(level,origin,w/960):null,k=mode==='stretch'?window.sceneStretchAudit?.k||1:1;
 const marks=[];for(let entity=2;entity<10;entity++){const p=ContraJP.getEntity(nes.ppu,entity);if(p&&p.w<=24&&p.h<=24)marks.push({x:(p.x+p.w/2)*4,y:(p.y+p.h/2)*4});}
 if(wide)for(const p of nes.worldDisplay096?.displayed?.projectiles||[]){if(!p.sprite||!nes.worldDisplay096.displayed.selected.includes(p.slot)||p.x>=origin.x&&p.x<origin.x+256)continue;marks.push({world:true,x:(p.x-view.x)*4,y:p.y*4});}
 x.save();for(const p of marks){const px=p.world?p.x:wide?p.x+(origin.x-view.x)*4:mode==='stretch'?w/2+(p.x-512)*k:p.x,py=p.y;x.beginPath();x.arc(px,py,7,0,Math.PI*2);x.fillStyle='#ffcf45';x.shadowColor='#ffe28a';x.shadowBlur=6;x.fill();x.shadowBlur=0;x.lineWidth=2.5;x.strokeStyle='#2b1605';x.stroke();x.beginPath();x.arc(px,py,3.2,0,Math.PI*2);x.fillStyle='#fffde8';x.fill();}x.restore();window.projectileVisibilityAudit={count:marks.length,visualRadius:1.75,nativePhysicsWrites:0};return result;};
})();
