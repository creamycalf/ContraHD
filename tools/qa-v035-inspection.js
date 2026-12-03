window.deepInspection={frames:0,fallbacks:[],bounds:[],layers:{},waterLegacyPixels:0};
{
 const seen=new Set(),original=renderer.buildWholeState.bind(renderer);
 renderer.buildWholeState=function(ppu,s,boss,origin){
  original(ppu,s,boss,origin);const out=window.deepInspection,base=ppu.f_bgPatternTable?256:0,hashes=ppu.ptTile.slice(base,base+256).map(t=>this.hash(t.pix));out.frames++;
  for(let y=24;y<232;y+=8)for(let x=8;x<248;x+=8){const i=(y*256+x)*4,j=y*320+x+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j],cat=this.worldMeta[i+2],key=hashes[id]+'/'+pal,pattern=ppu.ptTile[base+id].pix;
   if(![3,4,6].includes(cat)&&this.worldMeta[i])continue;
   const owner=ppu.pixrendered[y*256+x]&255,hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
   if(this.meta[i+3]===255||!pattern.some(Boolean))continue;
   const src=this.sourceAt(s,origin.x+x,origin.y+y,boss,this.worldMeta[i+1]),r=src&&this.sourceRecords[src.map.recs[src.index]],group=s.stage+'/'+cat+'/'+(r?.config)+'/'+r?.id;
   out.layers[group]=(out.layers[group]||0)+1;
   if(!this.meta[i]&&!seen.has('fallback/'+s.stage+'/'+key)){seen.add('fallback/'+s.stage+'/'+key);out.fallbacks.push({stage:s.stage,boss,frame:ppu.nes.cpu.mem[0x1a],screen:ppu.nes.cpu.mem[0x64],origin,x,y,id,pal,key,cat,config:r?.config,record:r?.id});}
  }
 };
 const draw=actors.drawCampaignFrame.bind(actors);
 actors.drawCampaignFrame=function(ctx,nes,p,s){
  if(s.parts?.length===p.parts.length&&!s.recoil&&p.x>=8&&p.y>=8&&p.x+p.w<=248&&p.bottom<=232&&Math.max(Math.abs(s.x-p.x),Math.abs(s.y-p.y),Math.abs(s.w-p.w),Math.abs(s.h-p.h))>1){const k='bounds/'+nes.cpu.mem[0x30]+'/'+s.index+'/'+s.flip+'/'+s.flipY;if(!seen.has(k)){seen.add(k);window.deepInspection.bounds.push({stage:nes.cpu.mem[0x30]+1,index:s.index,source:s.source,code:s.code,flip:s.flip,flipY:s.flipY,native:[p.x,p.y,p.w,p.h],art:[s.x,s.y,s.w,s.h]});}}
  return draw(ctx,nes,p,s);
 };
}
