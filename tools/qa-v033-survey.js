window.v033Survey={changed:{},seen:0};
{
 const original=renderer.buildWholeState.bind(renderer);
 renderer.buildWholeState=function(ppu,s,boss,origin){
  original(ppu,s,boss,origin);const base=ppu.f_bgPatternTable?256:0,hashes=ppu.ptTile.slice(base,base+256).map(t=>this.hash(t.pix));
  for(let y=24;y<232;y+=8)for(let x=8;x<248;x+=8){const view=this.worldMeta[(y*256+x)*4+1],src=this.sourceAt(s,origin.x+x,origin.y+y,boss,view);if(!src)continue;
   const r=this.sourceRecords[src.map.recs[src.index]],j=y*320+x+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j],k=((src.yy-(src.map.height===240?16:0))%32>>3)*4+(src.xx%32>>3);
   if(!r||id===src.map.ids[src.index]&&pal===src.map.pals[src.index]&&hashes[id]===r.hashes[k])continue;
   const key=s.stage+'/'+r.config+'/'+r.id,entry=window.v033Survey.changed[key]||{stage:s.stage,config:r.config,id:r.id,mutations:{},samples:0};entry.samples++;
   const dest=id+'/'+pal+'/'+hashes[id],v=entry.mutations[dest]||{id,pal,hash:hashes[id],count:0,atlas:this.stageAtlases[s.stage-1].tiles.has(hashes[id]+'/'+pal)};v.count++;entry.mutations[dest]=v;window.v033Survey.changed[key]=entry;window.v033Survey.seen++;
  }
 };
}
