/* Withdrawn experiment, not included in preview.html: performance failed.
 * This outer wrapper also bypasses inherited GL uniform updates on cache hits.
 * Cache static room metadata only; displayed sprite protection stays live.
 * No emulator writes, no independent clock, at most one entry per base stage. */
(()=>{
 const previous=SceneRenderer088.prototype.buildWholeState;
 SceneRenderer088.prototype.buildWholeState=function(ppu,s,boss,origin){
  if(![2,4].includes(s.stage)||window.disableRoomStateCache)return previous.call(this,ppu,s,boss,origin);
  const hashes=actors.tileHashes(ppu),base=ppu.f_bgPatternTable?256:0,key=[s.stage,Number(boss),origin.x,origin.y,ppu.f_bgPatternTable,Number(this.depthEnabled),Number(this.detailEnabled),...ppu.imgPalette];
  for(let y=0;y<240;y+=8)for(let x=0;x<256;x+=8){const j=y*320+x+32,id=ppu.bgTileContext[j];key.push(id,ppu.bgAttrContext[j],ppu.bgUVContext[j],hashes[base+id]);}
  const signature=key.join(','),entries=this.roomStateEntries??=new Map();let entry=entries.get(s.stage);
  const hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();
  if(!entry||entry.signature!==signature){
   const original=ppu.hdEntitySet,allOwners=new Set([...(ppu.entityOwners||[]),undefined,-1]);
   try{ppu.hdEntitySet=()=>allOwners;previous.call(this,ppu,s,boss,origin);}finally{ppu.hdEntitySet=original;}
   entry={signature,world:this.worldMeta.slice(),meta:this.meta.slice()};entries.set(s.stage,entry);this.roomStateCacheMisses=(this.roomStateCacheMisses||0)+1;
  }else{this.worldMeta.set(entry.world);this.meta.set(entry.meta);this.roomStateCacheHits=(this.roomStateCacheHits||0)+1;}
  const protectedOwners=new Uint8Array(256);for(let owner=0;owner<65;owner++)protectedOwners[owner]=!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner)?1:0;
  for(let i=0;i<256*240;i++)if(protectedOwners[ppu.pixrendered[i]&255])this.worldMeta[i*4]=0;
  window.roomStateCacheAudit={stage:s.stage,hits:this.roomStateCacheHits||0,misses:this.roomStateCacheMisses||0,entries:entries.size,liveSpriteProtection:true};
 };
})();
