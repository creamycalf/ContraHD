/* The ROM's displayed OAM frame is the only animation clock. Never hide an
 * actor until an individually reviewed exact-pose HD replacement exists. */
class ActorPresenter {
 constructor(){this.ready=false;this.frames=new Map();this.enemyFrames=new Map();this.reset()}
 async init(){const sheets=await fetch('../art/v010-complete/reference/actor-sheets.json').then(r=>r.json());await Promise.all(sheets.map(s=>this.sheet(s,s.kind==='player'?this.frames:this.enemyFrames)));this.ready=true}
 async sheet(sheet,target){
  const image=new Image();image.src=`../art/${sheet.image}`;await image.decode();
  for(const record of sheet.records){const i=record.cell,x0=Math.round(i%4*image.width/4),x1=Math.round((i%4+1)*image.width/4),y0=Math.round(Math.floor(i/4)*image.height/4),y1=Math.round((Math.floor(i/4)+1)*image.height/4);const c=document.createElement('canvas');c.width=x1-x0;c.height=y1-y0;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(image,x0,y0,c.width,c.height,0,0,c.width,c.height);const a=cx.getImageData(0,0,c.width,c.height).data;let l=c.width,r=-1,t=c.height,b=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>180){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}if(r<l||l===0&&r===c.width-1&&t===0&&b===c.height-1)throw Error('人物画稿透明边缘不合格');target.set(record.key,{image,sx:x0+l,sy:y0+t,sw:r-l+1,sh:b-t+1,index:record.index,source:sheet.image,sourceFrame:record.source});}
 }
 reset(){this.lastDraw={};this.enemiesDrawn=[];this.turretsDrawn=[];this.hiddenCache=new WeakMap()}
 advance(){}
 resolve(nes,p){if(!this.ready||!p||nes.cpu.mem[0x40]!==0||nes.cpu.mem[0x30]!==0)return null;const key=ContraJP.shapeKey(nes.ppu,p),direct=this.frames.get(key);if(direct)return {...direct,flip:false,key};const mirrored=this.frames.get(ContraJP.shapeKey(nes.ppu,p,true));return mirrored?{...mirrored,flip:true,key}:null}
 resolveEnemy(nes,p,slot){const m=nes.cpu.mem;if(!this.ready||!p||m[0x40]!==0||m[0x30]!==0||![5,6].includes(m[0x528+slot])||m[0x528+slot]===6&&m[0x5a8+slot]>=2)return null;const key=ContraJP.shapeKey(nes.ppu,p),direct=this.enemyFrames.get(key);if(direct)return {...direct,flip:false,key};const s=this.enemyFrames.get(ContraJP.shapeKey(nes.ppu,p,true));return s?{...s,flip:true,key}:null}
 hiddenEntities(nes,hd){const hidden=new Set(),m=nes.cpu.mem;if(!hd||m[0x40]!==0||m[0x30]!==0)return hidden;const key=[nes.ppu.presentationRevision,m[0x90],m[0xb2],...nes.ppu.sprPalette,...m.slice(0x528,0x538),...m.slice(0x5a8,0x5b8)].join('/'),cached=this.hiddenCache.get(nes.ppu);if(cached?.key===key)return cached.hidden;if(this.resolve(nes,ContraJP.getPlayer(nes.ppu)))hidden.add(0);for(let slot=0;slot<16;slot++)if([5,6].includes(m[0x528+slot])&&this.resolveEnemy(nes,ContraJP.getEntity(nes.ppu,slot+10),slot))hidden.add(slot+10);this.hiddenCache.set(nes.ppu,{key,hidden});return hidden}
 clipRaster(ctx,ppu,p,completePlatform=false){
  ctx.beginPath();ctx.rect((ppu.clipToTvSize||!ppu.f_spClipping?8:0)*4,(ppu.clipToTvSize?8:0)*4,(ppu.clipToTvSize?240:256)*4,(ppu.clipToTvSize?224:240)*4);ctx.clip();
  // A moving platform is one solid surface. The native OAM still supplies its
  // frame, bounds, clipping and visibility; capacity flicker must not punch
  // rectangular holes in the HD surface. Other actors retain raster selection.
  if(completePlatform){ctx.beginPath();if(ppu.f_spVisibility===1)for(let y=Math.max(0,p.y);y<Math.min(240,p.bottom);y++)if(p.parts.some(s=>y>=s.y&&y<s.y+(ppu.f_spriteSize?16:8)))ctx.rect(p.x*4,y*4,p.w*4,4);ctx.clip();return;}
  // Keep the original 8-sprites-per-scanline selection and sprite visibility.
  // A complete HD figure must not reappear where the hardware dropped a part.
  const parts=new Set(p.parts.map(s=>(s.y-1)|s.tile<<8|s.attr<<16|s.x<<24)),ram=ppu.scanlineSecondaryOAM;ctx.beginPath();
  if(ppu.f_spVisibility===1)for(let y=Math.max(0,p.y);y<Math.min(240,p.bottom);y++){const selected=[];for(let i=0;i<ppu.scanlineSpriteCount[y];i++){const o=y*32+i*4;if(parts.has(ram[o]|ram[o+1]<<8|ram[o+2]<<16|ram[o+3]<<24))selected.push(ram[o+3]);}const expected=p.parts.filter(s=>y>=s.y&&y<s.y+(ppu.f_spriteSize?16:8)).length;if(expected&&selected.length===expected)ctx.rect(p.x*4,y*4,p.w*4,4);else for(const x of selected)ctx.rect(x*4,y*4,32,4)}ctx.clip();
 }
 player(ctx,nes){
  const p=ContraJP.getPlayer(nes.ppu),s=this.resolve(nes,p);
  this.lastDraw=p?{visible:true,label:s?'source-pose-hd':'original-frame',index:s?.index,source:s?.source,flip:s?.flip,x:p.x,y:p.y,w:p.w,h:p.h,parts:p.parts.map(s=>({...s}))}:{visible:false,label:'original-hidden'};
  if(s){ctx.save();this.clipRaster(ctx,nes.ppu,p);ctx.imageSmoothingEnabled=true;ctx.translate((s.flip?p.x+p.w:p.x)*4,p.y*4);if(s.flip)ctx.scale(-1,1);ctx.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,0,0,p.w*4,p.h*4);ctx.restore()}
 }
 enemies(ctx,nes){this.enemiesDrawn=[];for(let slot=0;slot<16;slot++){const p=ContraJP.getEntity(nes.ppu,slot+10);if(!p)continue;const s=this.resolveEnemy(nes,p,slot);if(s){ctx.save();this.clipRaster(ctx,nes.ppu,p);ctx.imageSmoothingEnabled=true;ctx.translate((s.flip?p.x+p.w:p.x)*4,p.y*4);if(s.flip)ctx.scale(-1,1);ctx.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,0,0,p.w*4,p.h*4);ctx.restore()}this.enemiesDrawn.push({slot,label:s?'source-pose-hd':'original-frame',index:s?.index,flip:s?.flip,x:p.x,y:p.y,w:p.w,h:p.h,parts:p.parts.map(s=>({...s}))})}}
 turrets(){this.turretsDrawn=[]}
}
