/* Actual runtime integration for the live enemy projectile path. */
(()=>{
 const create=createCore,restore=ContraJP.restoreState;
 createCore=function(...args){const result=create(...args);nes.liveEnemies093=new LiveEnemies093(nes,nes.liveProjectiles092.context);return result;};
 ContraJP.restoreState=function(core,state){const live=core.liveEnemies093;if(live){const current=live.snapshot();live.restore(state.wideEnemies093);live.restore(current);}const result=restore(core,state);if(live)live.restore(state.wideEnemies093);return result;};
 function draw(){
  const live=nes?.liveEnemies093,out=$('wide-screen');if(!live||!out||out.hidden||!gameplayPresentationActive()||window.wideAudit083?.branch!=='horizontal-scene')return;
  if(nes.worldDisplay096&&nes.worldDisplay096.displayed.stage!==level)return;
  const ctx=out.getContext('2d'),origin=renderer.getOrigin(renderer.worldStages[level],nes.ppu),view=renderer.wideWorld.viewport(level,origin,out.width/960),hashes=actors.tileHashes(nes.ppu);
  const left=Math.max(0,Math.min(out.width,(origin.x-view.x)*4)),right=Math.max(0,Math.min(out.width,(origin.x+256-view.x)*4)),audit={active:live.slots.size,drawn:0,missing:[],stats:{...live.stats},fullWorldSimulation:false};
  ctx.save();const edge=window.worldEdgePoses106?.(nes,'enemy');audit.completeEdges=[];
  const displayed=nes.worldDisplay096?.displayed,items=displayed?.stage===level?displayed.enemy:live.slots.values();
  for(const p of items){
   const complete=edge?.get(p.slot);
   if(!p.sprite||!complete&&!p.detached&&p.x>origin.x+32&&p.x<origin.x+224)continue;
   const record=complete?.record||actors.campaign.find(r=>r.code===p.sprite&&r.parts.every(s=>{const b=(s.tile&1)*256+(s.tile&254);return hashes[b]===s.hashes[0]&&hashes[b+1]===s.hashes[1];}));
   if(!record){audit.missing.push({slot:p.slot,code:p.sprite});continue;}
   const paletteMap=new Map(record.parts.map(s=>[s.attr&3,p.attr&4?p.attr&3:s.attr&3])),art=actors.paletteArt({...record,paletteMap},nes.ppu),[bx,by,w,h]=record.bounds,flip=p.attr&64,flipY=p.attr&128;
   const wx=p.x+(flip?-bx-w:bx),wy=p.y+(flipY?2-by-h:by);
   if(wx+w<=view.x||wx>=view.x+view.width||wy+h<=view.y||wy>=view.y+view.height||!complete&&wx>=origin.x&&wx+w<=origin.x+256)continue;
   ctx.save();if(!complete){ctx.beginPath();ctx.rect(0,0,left,960);ctx.rect(right,0,out.width-right,960);ctx.clip();}else audit.completeEdges.push({slot:p.slot,code:p.sprite,bounds:[wx,wy,w,h]});ctx.translate((p.x+(flip?-bx:bx)-view.x)*4,(p.y+(flipY?2-by:by)-view.y)*4);ctx.scale(flip?-1:1,flipY?-1:1);ctx.imageSmoothingEnabled=true;ctx.drawImage(art.image,art.sx,art.sy,art.sw,art.sh,0,0,w*4,h*4);ctx.restore();audit.drawn++;
  }
  ctx.restore();window.liveEnemyAudit093=audit;
 }
 window.drawWorldEnemies093=draw;const previous=paint;paint=function(){const result=previous();if(!window.worldComposite096)draw();return result;};
})();
