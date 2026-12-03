/* Source frame/position/row visibility still drive every explosion. Complete
 * a visible HD fire shape instead of exposing NES sprite-capacity tile holes.
 * No particles, independent timer, extra frames or native state writes. */
class SoftCombatActors extends AuditedCampaignActors {
 constructor(){super();this.softCombatEnabled=true;this.softCombatStats={frames:0,partialMasks:0};}
 reset(){super.reset();this.priorityRevision=-1;this.hdPriorityParts=new Set();}
 isBlast(s){return !!s&&/combat-/.test(String(s.source))&&[53,54,55,56,57,58,157,158,159,121,122,123].includes(s.code);}
 clipRaster(ctx,ppu,p,s){
  if(!this.softCombatEnabled||!this.isBlast(s))return super.clipRaster(ctx,ppu,p,s);
  // The HD terrain fills the actual canvas, so a separate 8px TV-safe crop
  // would cut fire cards off *inside* the displayed scene. Retain the PPU's
  // left clipping flag, source sprite visibility and actual canvas boundary.
  const left=ppu.f_spClipping?0:8;ctx.beginPath();if(ppu.f_spVisibility===1)ctx.rect(left*4,0,(256-left)*4,960);ctx.clip();
  const ids=new Set(p.parts.map(s=>[s.y-1,s.tile,s.attr,s.x].join('/'))),ram=ppu.scanlineSecondaryOAM;
  const opaque=(s,x,y)=>{const h=ppu.f_spriteSize?16:8,xx=s.attr&64?7-(x-s.x):x-s.x,yy=s.attr&128?h-1-(y-s.y):y-s.y;if(xx<0||xx>=8||yy<0||yy>=h)return false;const base=h===16?(s.tile&1)*256+(s.tile&254)+(yy>>3):s.tile+(ppu.f_spPatternTable?256:0);return !!ppu.ptTile[base].pix[(yy&7)*8+xx];};
  ctx.beginPath();
  for(let y=Math.max(0,p.y);y<Math.min(240,p.bottom);y++){
   const selected=[];let first=99;
   for(let i=0;i<ppu.scanlineSpriteCount[y];i++){const o=y*32+i*4,s={y:ram[o]+1,tile:ram[o+1],attr:ram[o+2],x:ram[o+3]},own=ids.has([ram[o],s.tile,s.attr,s.x].join('/'));selected.push({...s,own});if(own)first=Math.min(first,i);}
   const own=selected.filter(s=>s.own);if(!own.length)continue;
   const earlier=selected.slice(0,first),behind=own.every(s=>s.attr&32);let start=-1;
   for(let x=Math.max(0,p.x);x<=Math.min(256,p.x+p.w);x++){
    let show=x<Math.min(256,p.x+p.w);
    if(show&&behind&&ppu.f_bgVisibility===1){const j=y*320+x+32,id=ppu.bgTileContext[j];if(ppu.ptTile[(ppu.f_bgPatternTable?256:0)+id].pix[ppu.bgUVContext[j]])show=false;}
    if(show&&earlier.some(part=>!part.own&&!this.ignorePriorityMask(ppu,part,s)&&opaque(part,x,y)))show=false;
    if(show&&start<0)start=x;if(!show&&start>=0){ctx.rect(start*4,y*4,(x-start)*4,4);start=-1;}
   }
  }ctx.clip();
 }
 ignorePriorityMask(ppu,part,frame){
  if(!this.softCombatEnabled||!this.isBlast(frame))return false;
  // HD actors are composited in their source OAM order afterwards. Punching
  // their *old pixel silhouettes* out of another HD blast leaves square holes
  // where the smooth replacement has a different translucent edge.
  if(this.priorityRevision!==ppu.presentationRevision){
   this.priorityRevision=ppu.presentationRevision;this.hdPriorityParts=new Set();
   for(const entity of ppu.hdEntitySet?.()||[]){const p=ContraJP.getEntity(ppu,entity);if(p)for(const s of p.parts)this.hdPriorityParts.add([s.y,s.tile,s.attr,s.x].join('/'));}
  }
  return this.hdPriorityParts.has([part.y,part.tile,part.attr,part.x].join('/'));
 }
 drawCampaignFrame(ctx,nes,p,s){
  if(!this.softCombatEnabled||!this.isBlast(s))return super.drawCampaignFrame(ctx,nes,p,s);
  // Build the same authoritative clipping raster in local native coordinates.
  const left=Math.max(0,Math.floor(p.x)),top=Math.max(0,Math.floor(p.y)),right=Math.min(256,Math.ceil(p.x+p.w)),bottom=Math.min(240,Math.ceil(p.bottom));
  if(right<=left||bottom<=top)return;
  const w=right-left,h=bottom-top;
  const mask=document.createElement('canvas');mask.width=w*4;mask.height=h*4;const mx=mask.getContext('2d',{willReadFrequently:true});
  mx.save();mx.translate(-left*4,-top*4);this.clipRaster(mx,nes.ppu,p,s);mx.fillStyle='#fff';mx.fillRect(left*4,top*4,w*4,h*4);mx.restore();
  const pixels=mx.getImageData(0,0,w*4,h*4),a=pixels.data,d=new Float32Array(w*h);let missing=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const on=a[((y*4+2)*w*4+x*4+2)*4+3]>0;d[y*w+x]=on?8:0;if(!on)missing++;}
  // Outside the original bounding rectangle is transparent, too. Feathering
  // is inward only: it cannot enlarge an impact or restore dropped sprites.
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!d[i])continue;d[i]=Math.min(d[i],x?d[i-1]+1:1,y?d[i-w]+1:1);}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(!d[i])continue;d[i]=Math.min(d[i],x<w-1?d[i+1]+1:1,y<h-1?d[i+w]+1:1);}
  const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  for(let y=0;y<h*4;y++)for(let x=0;x<w*4;x++){
   const i=(y*w*4+x)*4;if(!a[i+3])continue;
   const dist=d[(y>>2)*w+(x>>2)],radial=Math.hypot((x+.5)/(w*2)-1,(y+.5)/(h*2)-1);
   // An inward oval falloff prevents a tight atlas crop from becoming an
   // opaque rectangular fire card. Never draw outside the native rectangle.
   a[i+3]=Math.round(a[i+3]*smooth((dist-.2)/3)*smooth((1-radial)/.24));
  }
  mx.putImageData(pixels,0,0);
  const layer=document.createElement('canvas');layer.width=w*4;layer.height=h*4;const lx=layer.getContext('2d');
  lx.translate(-left*4,-top*4);super.drawCampaignFrame(lx,nes,p,s);lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='destination-in';lx.drawImage(mask,0,0);
  ctx.drawImage(layer,left*4,top*4);this.softCombatStats.frames++;if(missing)this.softCombatStats.partialMasks++;
 }
}
