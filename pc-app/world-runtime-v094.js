/* Main-loop consumers of ROM-driven early actors and their child objects. */
(()=>{
 const create=createCore,restore=ContraJP.restoreState;
 createCore=function(...args){
  const result=create(...args),core=nes,base=core.liveProjectiles092.context;
  const context=()=>{const env=base();return env?{...env,worldWidth:renderer.wideWorld.stages[core.cpu.mem[0x30]].width}:null;};
  core.worldActors094=new WorldActors094(core,context);core.worldSpawn094=new WorldSpawn094(core,core.worldActors094,context);return result;
 };
 ContraJP.restoreState=function(core,state){
  const actors=core.worldActors094,spawn=core.worldSpawn094;
  if(actors){const a=actors.snapshot();actors.restore(state.wideActors094);actors.restore(a);const b=spawn.snapshot();spawn.restore(state.wideSpawn094);spawn.restore(b);}
  const result=restore(core,state);if(actors){actors.restore(state.wideActors094);spawn.restore(state.wideSpawn094);}return result;
 };
 // A pose crossing the native window belongs to one world draw. Combining
 // a partial native OAM pose with an outside-only world pose cuts its body.
 let edgeCache;const emptyEdges={actors:new Map(),enemy:new Map(),projectiles:new Map(),entities:new Set()};
 function edgePlan(core){
  if(document.body.dataset.display!=='wide'||!showHD||!actors.ready||!core?.worldActors094)return emptyEdges;
  const env=core.worldActors094.context(),display=core.worldDisplay096?.displayed;
  if(!env||env.view.width<=256||display?.stage!==core.cpu.mem[0x30])return emptyEdges;
  const revision=core.ppu.presentationRevision,origin=env.origin.x;
  if(edgeCache?.core===core&&edgeCache.revision===revision&&edgeCache.origin===origin&&edgeCache.density===window.actorDensityAudit)return edgeCache.plan;
  const plan={actors:new Map(),enemy:new Map(),projectiles:new Map(),entities:new Set()},hashes=actors.tileHashes(core.ppu),selected=new Set(display.selected);
  for(const kind of ['actors','enemy','projectiles'])for(const p of display[kind]){
   if(!p.sprite||kind==='actors'&&p.sprite<=1||kind==='projectiles'&&!selected.has(p.slot))continue;
   const record=actors.campaign.find(r=>r.code===p.sprite&&r.parts.every(s=>{const b=(s.tile&1)*256+(s.tile&254);return hashes[b]===s.hashes[0]&&hashes[b+1]===s.hashes[1];}));
   if(!record)continue;
   const [bx,,w]=record.bounds,x=p.x+(p.attr&64?-bx-w:bx);
   if(x<origin+8&&x+w>origin-8||x<origin+264&&x+w>origin+248){plan[kind].set(p.slot,{p,record});plan.entities.add(kind==='projectiles'?Math.floor(p.slot/2)+2:p.slot+10);}
  }
  edgeCache={core,revision,origin,density:window.actorDensityAudit,plan};return plan;
 }
 window.worldEdgePoses106=(core,kind)=>edgePlan(core)[kind];
 const hidden=actors.hiddenEntities,frameDraw=actors.drawCampaignFrame;
 actors.hiddenEntities=function(core,hd){const result=hidden.call(this,core,hd);if(!hd)return result;const plan=edgePlan(core);if(!plan.entities.size)return result;return new Set([...result,...plan.entities]);};
 actors.drawCampaignFrame=function(ctx,core,p,s){const entity=core.ppu.entityOwners?.[p.parts?.[0]?.oam];if(edgePlan(core).entities.has(entity))return;return frameDraw.call(this,ctx,core,p,s);};
 function draw(){
  const actorsWorld=nes?.worldActors094,out=$('wide-screen');if(!actorsWorld||!out||out.hidden||!gameplayPresentationActive()||window.wideAudit083?.branch!=='horizontal-scene')return;
  if(nes.worldDisplay096&&nes.worldDisplay096.displayed.stage!==level)return;
  const ctx=out.getContext('2d'),origin=renderer.getOrigin(renderer.worldStages[level],nes.ppu),view=renderer.wideWorld.viewport(level,origin,out.width/960),hashes=actors.tileHashes(nes.ppu);
  const left=Math.max(0,Math.min(out.width,(origin.x-view.x)*4)),right=Math.max(0,Math.min(out.width,(origin.x+256-view.x)*4));
  const audit={drawn:0,missing:[],active:actorsWorld.slots.size,spawn:{...nes.worldSpawn094.stats},actors:{...actorsWorld.stats},fullWorldSimulation:false};
  ctx.save();const edge=edgePlan(nes).actors;audit.completeEdges=[];
  const displayed=nes.worldDisplay096?.displayed,items=displayed?.stage===level?displayed.actors:actorsWorld.slots.values();
  for(const p of items){
   const complete=edge.get(p.slot);
   if(p.sprite<=1||!complete&&!p.detached&&p.x>origin.x+32&&p.x<origin.x+224)continue;
   const record=complete?.record||actors.campaign.find(r=>r.code===p.sprite&&r.parts.every(s=>{const b=(s.tile&1)*256+(s.tile&254);return hashes[b]===s.hashes[0]&&hashes[b+1]===s.hashes[1];}));
   if(!record){audit.missing.push({slot:p.slot,type:p.type,code:p.sprite});continue;}
   const paletteMap=new Map(record.parts.map(s=>[s.attr&3,p.attr&4?p.attr&3:s.attr&3])),art=actors.paletteArt({...record,paletteMap},nes.ppu),[bx,by,w,h]=record.bounds,flip=!!(p.attr&64),flipY=!!(p.attr&128),recoil=p.attr&8?1:0;
   const wx=p.x+(flip?-bx-w:bx),wy=p.y+(flipY?2-by-h:by);if(wx+w<=view.x||wx>=view.x+view.width||!complete&&wx>=origin.x&&wx+w<=origin.x+256)continue;
   ctx.save();if(!complete){ctx.beginPath();ctx.rect(0,0,left,960);ctx.rect(right,0,out.width-right,960);ctx.clip();}else audit.completeEdges.push({slot:p.slot,code:p.sprite,bounds:[wx,wy,w,h]});
   const piece=(sx,sy,sw,sh,x,y,pw,ph)=>{ctx.save();ctx.translate((x-view.x+(flip?pw:0))*4,(y-view.y+(flipY?ph:0))*4);ctx.scale(flip?-1:1,flipY?-1:1);ctx.imageSmoothingEnabled=true;ctx.drawImage(art.image,sx,sy,sw,sh,0,0,pw*4,ph*4);ctx.restore();};
   if(recoil&&record.parts.some(s=>!s.recoil)){
    for(const s of [...record.parts].reverse()){const l=Math.max(bx,s.x),t=Math.max(by,s.y),r=Math.min(bx+w,s.x+8),b=Math.min(by+h,s.y+16);if(r<=l||b<=t)continue;piece(art.sx+(l-bx)*art.sw/w,art.sy+(t-by)*art.sh/h,(r-l)*art.sw/w,(b-t)*art.sh/h,p.x+(flip?-r:l),p.y+(flipY?2-b:t)+(s.recoil?recoil:0),r-l,b-t);}
   }else piece(art.sx,art.sy,art.sw,art.sh,wx,wy+recoil,w,h);
   ctx.restore();audit.drawn++;
  }
  ctx.restore();window.worldAudit094=audit;
 }
 window.drawWorldActors094=draw;const previous=paint;paint=function(){const result=previous();if(!window.worldComposite096)draw();return result;};
})();
