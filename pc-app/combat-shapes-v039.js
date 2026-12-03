/* Preserve ring topology and full source-frame center at screen edges.
 * Positions, frames, native visibility rows and gameplay remain source-driven. */
class ShapeAwareCombatActors extends SoftCombatActors {
 constructor(){super();this.shapeAwareEnabled=true;this.effectShapeStats={rings:0,edgeFrames:0};}
 drawCampaignFrame(ctx,nes,p,s){
  if(!this.shapeAwareEnabled||!this.softCombatEnabled||!this.isBlast(s))return super.drawCampaignFrame(ctx,nes,p,s);
  // Build the same authoritative clipping raster in local native coordinates.
  const left=Math.max(0,Math.floor(p.x)),top=Math.max(0,Math.floor(p.y)),right=Math.min(256,Math.ceil(p.x+p.w)),bottom=Math.min(240,Math.ceil(p.bottom));
  if(right<=left||bottom<=top)return;
  const w=right-left,h=bottom-top;
  const ring=s.code===57||s.code===58;
  if(ring)this.effectShapeStats.rings++;
  if(left!==p.x||right!==p.x+p.w||top!==p.y||bottom!==p.bottom)this.effectShapeStats.edgeFrames++;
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
   const dist=d[(y>>2)*w+(x>>2)];
   // Compute the falloff in the full matched source frame, not the visible
   // intersection with the screen. Offscreen fire must not recenter/squash.
   const nx=(left+(x+.5)/4-s.x)/s.w*2-1,ny=(top+(y+.5)/4-s.y)/s.h*2-1;
   const radial=Math.hypot(nx,ny);
   // An inward oval falloff prevents a tight atlas crop from becoming an
   // opaque rectangular fire card. Never draw outside the native rectangle.
   // Dissipating ring frames already have transparent centers and soft
   // outer arcs. The fire-ball oval mask used in v038 erased those arcs.
   const boundary=ring?smooth(dist/.85):smooth((dist-.2)/3);
   a[i+3]=Math.round(a[i+3]*boundary*(ring?1:smooth((1-radial)/.24)));
  }
  mx.putImageData(pixels,0,0);
  const layer=document.createElement('canvas');layer.width=w*4;layer.height=h*4;const lx=layer.getContext('2d');
  lx.translate(-left*4,-top*4);AuditedCampaignActors.prototype.drawCampaignFrame.call(this,lx,nes,p,s);lx.setTransform(1,0,0,1,0,0);lx.globalCompositeOperation='destination-in';lx.drawImage(mask,0,0);
  ctx.drawImage(layer,left*4,top*4);this.softCombatStats.frames++;if(missing)this.softCombatStats.partialMasks++;
 }
}
