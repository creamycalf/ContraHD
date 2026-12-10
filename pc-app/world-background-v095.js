/* A source-derived outer silhouette keeps the complete HD gate and its enclosed
 * recesses. Only the old exterior backdrop is removed; native states stay live. */
function prepareStage6Gate106(renderer,colors){
 if(renderer.stage6GateMask106)return;
 const stage=renderer.worldStages[5],atlas=renderer.stageAtlases[5],left=3264,top=48,w=64,h=160,ink=new Uint8Array(w*h);
 for(let y=0;y<h;y+=8)for(let x=0;x<w;x+=8){
  const src=renderer.sourceAt(stage,left+x,top+y,false);if(!src)continue;
  const r=renderer.sourceRecords[src.map.recs[src.index]],k=(((src.yy-16)%32)>>3)*4+((src.xx%32)>>3),pal=src.map.pals[src.index],slot=atlas.tiles.get(r.hashes[k]+'/'+pal),pixels=colors?.get(slot)?.colors,bg=r.colors[pal];if(!pixels)continue;
  for(let py=0;py<8;py++)for(let px=0;px<8;px++){const i=(py*8+px)*4;let d=0;for(let c=0;c<3;c++)d+=Math.abs(pixels[i+c]-((bg>>(c*8))&255));ink[(y+py)*w+x+px]=d>12?1:0;}
 }
 const outside=new Uint8Array(w*h),queue=[],add=i=>{if(i>=0&&i<w*h&&!ink[i]&&!outside[i]){outside[i]=1;queue.push(i);}};
 for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
 for(let n=0;n<queue.length;n++){const i=queue[n],x=i%w;if(x)add(i-1);if(x<w-1)add(i+1);add(i-w);add(i+w);}
 const mask=new Uint8Array(w*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!outside[y*w+x])for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const a=x+dx,b=y+dy;if(a>=0&&a<w&&b>=0&&b<h)mask[b*w+a]=1;}
 renderer.stage6GateMask106={left,top,w,h,mask,at(x,y){x=Math.floor(x)-left;y=Math.floor(y)-top;return x>=0&&x<w&&y>=0&&y<h?mask[y*w+x]:0;}};
}
/* Source-selected HD nametable cells in the extra viewport. The native writer
 * is the only state clock; this class is a read-only renderer. */
class WorldBackground095 {
 constructor(){this.cache=new Map();this.atlasCache=new WeakMap();this.stage=-1;}
 prime(renderer){
  for(const atlas of renderer.stageAtlases){
   const art=atlas.tileArt.getContext('2d').getImageData(0,0,atlas.tileArt.width,atlas.tileArt.height).data,colors=atlas.tileColors.getContext('2d').getImageData(0,0,atlas.tileColors.width,atlas.tileColors.height).data,cache=new Map();
   for(const slot of new Set(atlas.tiles.values())){const a=new Uint8ClampedArray(4096),c=new Uint8ClampedArray(256);for(let y=0;y<32;y++){const i=((Math.floor(slot/32)*32+y)*atlas.tileArt.width+slot%32*32)*4;a.set(art.subarray(i,i+128),y*128);}for(let y=0;y<8;y++){const i=((Math.floor(slot/32)*8+y)*atlas.tileColors.width+slot%32*8)*4;c.set(colors.subarray(i,i+32),y*32);}cache.set(slot,{art:a,colors:c});}
   this.atlasCache.set(atlas,cache);
  }
  prepareStage6Gate106(renderer,this.atlasCache.get(renderer.stageAtlases[5]));this.primed=true;
 }
 group(renderer,core,stage,bx,by,hashes){
  const model=core.worldTiles095,s=renderer.worldStages[stage],atlas=renderer.stageAtlases[stage],ppu=core.ppu,base=ppu.f_bgPatternTable?256:0,cells=[];
  let signature='whole-gate-silhouette106:';
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){
   const wx=bx+x*8,wy=by+y*8,src=renderer.sourceAt(s,wx,wy,false);if(!src){cells.push(null);continue;}
   const r=renderer.sourceRecords[src.map.recs[src.index]],policy=renderer.liveLayerConfigs.get(r.config),id=model.tiles.get(model.key(stage,wx/8,wy/8))??src.map.ids[src.index],pal=(model.palettes.get(model.key(stage,Math.floor(wx/16),Math.floor(wy/16)))??src.map.pals[src.index]/4)*4,key=hashes[base+id]+'/'+pal;
   const truck=stage===4?renderer.liveTruck066:null,truckWorldX=truck?(renderer.wholeStats.origin.x+truck.x):0,wholeVehicle=!!truck&&wx+8>truckWorldX&&wx<truckWorldX+96&&wy+8>truck.y&&wy<truck.y+68;
   const bg=policy?.backgroundValues[pal],foreground=!wholeVehicle&&!!policy&&!policy.surfaceKeys.has(key)&&(policy.ids.has(r.id)||policy.partKeys.has(key))&&ppu.ptTile[base+id].pix.some(v=>v&&!bg?.includes(v));
   const same=id===src.map.ids[src.index]&&pal===src.map.pals[src.index],cell={x,y,wx,wy,id,pal,key,foreground,same,source:r,continuous:!!policy?.continuousIds.has(r.id)};cells.push(cell);signature+='|'+id+':'+pal+':'+hashes[base+id]+':'+Number(foreground);
   if(foreground||cell.continuous){const tint=this.tints;signature+=':'+ppu.imgPalette.slice(pal,pal+4).join(',')+':'+(tint?[tint.global,tint.fade[pal/4],...tint.palette[pal/4]].join(','):'');}
  }
  const cacheKey=stage+':'+bx+':'+by,cached=this.cache.get(cacheKey);if(cached?.signature===signature)return cached;
  if(!cells.some(c=>c?.foreground)){const result={canvas:null,spareCanvas:cached?.canvas||cached?.spareCanvas,signature,missing:[]};this.cache.set(cacheKey,result);return result;}
  const canvas=cached?.canvas||cached?.spareCanvas||document.createElement('canvas');if(canvas.width!==128)canvas.width=128;if(canvas.height!==128)canvas.height=128;const cx=canvas.getContext('2d',{willReadFrequently:true}),im=cx.createImageData(128,128),nativeMask=new Uint8Array(1024),missing=[];cx.clearRect(0,0,128,128);
  if(cells.some(c=>c?.foreground&&c.continuous)){
   const pack=s.packing,row=Math.max(0,Math.min(pack.rows-1,Math.floor(bx/pack.core))),reference=s.reference_dimensions,image=s.originalImage,sx=(bx-row*pack.core+pack.overlap)*image.width/reference[0],sy=(row*240+by)*image.height/reference[1];cx.drawImage(image,sx,sy,32*image.width/reference[0],32*image.height/reference[1],0,0,128,128);
   const pixels=cx.getImageData(0,0,128,128),tints=this.tints;
   for(let y=0;y<128;y++)for(let x=0;x<128;x++){const cell=cells[(y>>5)*4+(x>>5)],at=(y*128+x)*4;if(!cell?.continuous||!cell.same&&!cell.foreground||(stage===5&&bx+x/4>=3264&&renderer.stage6GateMask106&&!renderer.stage6GateMask106.at(bx+x/4,by+y/4))){pixels.data[at+3]=0;continue;}if(tints){const pal=cell.pal/4,fade=Math.min(tints.global,tints.fade[pal]);for(let ch=0;ch<3;ch++)pixels.data[at+ch]=Math.min(255,pixels.data[at+ch]*tints.palette[pal][ch]*fade);}}
   cx.putImageData(pixels,0,0);const result={canvas,signature,missing};this.cache.set(cacheKey,result);return result;
  }
  let artCache=this.atlasCache.get(atlas);if(!artCache){artCache=new Map();this.atlasCache.set(atlas,artCache);}
  for(const cell of cells){if(!cell?.foreground)continue;const slot=atlas.tiles.get(cell.key),pattern=ppu.ptTile[base+cell.id];
   if(slot===undefined){missing.push(cell.key);continue;}
   let paint=artCache.get(slot);if(!paint){paint={art:atlas.tileArt.getContext('2d').getImageData(slot%32*32,Math.floor(slot/32)*32,32,32).data,colors:atlas.tileColors.getContext('2d').getImageData(slot%32*8,Math.floor(slot/32)*8,8,8).data};artCache.set(slot,paint);}
   for(let py=0;py<32;py++)for(let px=0;px<32;px++){
    const nx=px>>2,ny=py>>2,patternValue=pattern.pix[ny*8+nx],color=ppu.imgPalette[cell.pal+patternValue],ref=(ny*8+nx)*4,source=(py*32+px)*4,out=((cell.y*32+py)*128+cell.x*32+px)*4;
    let delta=0;for(let ch=0;ch<3;ch++)delta+=(((color>>(ch*8))&255)-paint.colors[ref+ch])**2;
    let max=0;for(let ch=0;ch<3;ch++){let value=paint.art[source+ch];if(delta>162.5625)value=Math.max(0,Math.min(255,((color>>(ch*8))&255)+(value-paint.colors[ref+ch])*.7));if((color&0xffffff)===0&&Math.max(paint.colors[ref],paint.colors[ref+1],paint.colors[ref+2])>5)value=0;im.data[out+ch]=value;max=Math.max(max,value);}
    const t=Math.max(0,Math.min(1,(max-4.59)/(16.575-4.59)));im.data[out+3]=Math.round(t*t*(3-2*t)*255);nativeMask[(cell.y*8+ny)*32+cell.x*8+nx]=patternValue?1:0;
   }
  }
  // Preserve enclosed native recesses, while leaving the outer clean painting
  // visible. The painted edge keeps its soft alpha rather than an 8px cutout.
  const outside=new Uint8Array(1024),queue=[];const add=i=>{if(i>=0&&i<1024&&!nativeMask[i]&&!outside[i]){outside[i]=1;queue.push(i);}};for(let i=0;i<32;i++){add(i);add(992+i);add(i*32);add(i*32+31);}for(let p=0;p<queue.length;p++){const i=queue[p],x=i&31;if(x)add(i-1);if(x<31)add(i+1);add(i-32);add(i+32);}
  for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(!nativeMask[y*32+x]&&!outside[y*32+x])for(let dy=0;dy<4;dy++)for(let dx=0;dx<4;dx++)im.data[((y*4+dy)*128+x*4+dx)*4+3]=255;
  cx.putImageData(im,0,0);const result={canvas,signature,missing};this.cache.set(cacheKey,result);return result;
 }
 draw(ctx,renderer,core,view,origin){
  const stage=core.cpu.mem[0x30],model=core.worldTiles095;if(this.stage!==stage){this.cache.clear();this.stage=stage;}
  const gl=renderer.gl,program=renderer.wholeProgram,uniform=name=>gl.getUniform(program,gl.getUniformLocation(program,name));this.tints=renderer.sceneTintState095||{global:uniform('globalFade'),fade:uniform('paletteFade'),palette:[0,1,2,3].map(i=>uniform('layerTint'+i))};this.tintSignature=JSON.stringify(this.tints);
  const groups=new Set(),hashes=actors.tileHashes(core.ppu),audit={groups:0,missing:[]};
  for(let x=Math.floor(view.x/32)*32;x<view.x+view.width;x+=32)for(let y=16;y<240;y+=32)groups.add(Math.floor(x/32)+':'+Math.floor((y-16)/32));
  const left=Math.max(0,Math.min(ctx.canvas.width,(origin.x-view.x+8)*4)),right=Math.max(0,Math.min(ctx.canvas.width,(origin.x+248-view.x)*4));ctx.save();ctx.beginPath();ctx.rect(0,0,left,960);ctx.rect(right,0,ctx.canvas.width-right,960);ctx.clip();
  for(const key of groups){const [gx,gy]=key.split(':').map(Number),bx=gx*32,by=gy*32+16;if(bx>=origin.x+8&&bx+32<=origin.x+248)continue;const group=this.group(renderer,core,stage,bx,by,hashes);audit.missing.push(...group.missing);if(group.canvas){ctx.drawImage(group.canvas,(bx-view.x)*4,(by-view.y)*4);audit.groups++;}}
  ctx.restore();return audit;
 }
}
