/* Development entry integration, including versioned campaign snapshots. */
(()=>{
 const previousCreate=createCore,previousRestore=ContraJP.restoreState;
 createCore=function(...args){
  const result=previousCreate(...args),core=nes;
  core.liveProjectiles092=new LiveProjectiles092(core,()=>{
   const m=core.cpu.mem,s=renderer.worldStages?.[m[0x30]];
   if(m[0x18]!==5||m[0x2c]!==4||!s)return null;
   const horizontal=s.kind==='horizontal',origin=horizontal?{x:m[0x64]*256+m[0x65],y:0}:renderer.getOrigin(s,core.ppu);
   const aspect=(screen.parentElement.clientWidth||innerWidth)/(screen.parentElement.clientHeight||innerHeight);
   const wide=horizontal&&document.body.dataset.display==='wide';
   const view=wide?renderer.wideWorld.viewport(m[0x30],origin,aspect):{...origin,width:256,height:240};
   return {origin,view,originalRange:wide&&!!window.campaign059?.profile?.settings?.originalRange,terrain:(x,y)=>renderer.wideWorld.terrain(m[0x30],x,y)??0};
  });return result;
 };
 ContraJP.restoreState=function(core,state){
  const live=core.liveProjectiles092;
  // Validate the extension before applying either half of a save.
  if(live){const saved=live.snapshot();live.restore(state.wideProjectiles092);live.restore(saved);}
  const result=previousRestore(core,state);if(live)live.restore(state.wideProjectiles092);return result;
 };
 function drawWorldShots(){
  const core=nes,live=core?.liveProjectiles092,out=$('wide-screen');
  if(!live||!out||out.hidden||!gameplayPresentationActive()||wideAudit083.branch!=='horizontal-scene')return;
  if(core.worldDisplay096&&core.worldDisplay096.displayed.stage!==level)return;
  const x=out.getContext('2d'),s=renderer.worldStages[level],origin=renderer.getOrigin(s,core.ppu);
  const view=renderer.wideWorld.viewport(level,origin,out.width/960),hashes=actors.tileHashes(core.ppu);
  const audit={drawn:0,rangeDrawn:[],missing:[],active:live.slots.size,stats:{...live.stats},fullWorldSimulation:false};
  // The native overlay already contains the part inside its window. Complete
  // edge-crossing poses only in the extra viewport, without double blending.
  const left=Math.max(0,Math.min(out.width,(origin.x-view.x)*4)),right=Math.max(0,Math.min(out.width,(origin.x+256-view.x)*4));
  x.save();const edge=window.worldEdgePoses106?.(core,'projectiles');audit.completeEdges=[];
  const displayed=core.worldDisplay096?.displayed,shots=displayed?.stage===level?displayed.projectiles:live.slots.values(),selected=displayed?.stage===level?new Set(displayed.selected):live.displaySlots;
  for(const p of shots){
   const complete=edge?.get(p.slot);
   if(!p.sprite||!selected.has(p.slot)||!complete&&!p.detached&&p.x>origin.x+32&&p.x<origin.x+224)continue;
   const r=complete?.record||actors.campaign.find(r=>r.code===p.sprite&&r.parts.every(part=>{const base=(part.tile&1)*256+(part.tile&254);return hashes[base]===part.hashes[0]&&hashes[base+1]===part.hashes[1];}));
   if(!r){audit.missing.push({slot:p.slot,code:p.sprite});continue;}
   const paletteMap=new Map(r.parts.map(part=>[part.attr&3,p.attr&4?p.attr&3:part.attr&3])),art=actors.paletteArt({...r,paletteMap},core.ppu);
   const [bx,by,w,h]=r.bounds,flip=p.attr&64,flipY=p.attr&128;
   const wx=p.x+(flip?-bx-w:bx),wy=p.y+(flipY?2-by-h:by);
   x.save();if(!complete){x.beginPath();x.rect(0,0,left,out.height);x.rect(right,0,out.width-right,out.height);x.clip();}else audit.completeEdges.push({slot:p.slot,code:p.sprite,bounds:[wx,wy,w,h]});x.globalAlpha*=live.context()?.originalRange?(p.rangeOpacity??1):1;x.translate((wx-view.x+(flip?w:0))*4,(wy-view.y+(flipY?h:0))*4);x.scale(flip?-1:1,flipY?-1:1);x.imageSmoothingEnabled=true;x.drawImage(art.image,art.sx,art.sy,art.sw,art.sh,0,0,w*4,h*4);x.restore();audit.drawn++;if(p.rangeOpacity<1)audit.rangeDrawn.push({slot:p.slot,opacity:p.rangeOpacity,x:p.x,y:p.y});
  }
  x.restore();window.liveWorldAudit092=audit;
 }
 window.drawWorldShots092=drawWorldShots;const previousPaint=paint;paint=function(){const result=previousPaint();if(!window.worldComposite096)drawWorldShots();return result;};
})();
