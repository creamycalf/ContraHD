/* Every atlas cell is chosen by original nametable tiles, quadrant attributes
 * and live CHR. No collision geometry or source map data is rewritten. */
class CampaignMaterialRenderer extends MaterialRenderer {
 async init(){
  await super.init();if(!this.gl)return;this.ready=false;
  const gl=this.gl,base='../art/v011-campaign/',[pages,records,animatedPages,animatedRecords]=await Promise.all(['background-pages','background-records','animated-tile-pages','animated-tile-records'].map(name=>fetch(base+'reference/'+name+'.json').then(r=>r.json())));
  this.stageAtlases=Array.from({length:8},()=>{const art=document.createElement('canvas'),colors=document.createElement('canvas');art.width=art.height=2048;colors.width=colors.height=512;return {art,colors,recipes:new Map(),keys:new Map(),count:0}});
  const locations=new Map();for(const page of pages)for(const r of page.records)locations.set(r.key,{page,r});
  // Retain the existing reviewed first-stage cells at their original resolution.
  for(const list of this.recipes.values())for(const r of list){const s=this.stageAtlases[0],slot=s.count++;s.art.getContext('2d').drawImage(this.atlas,r.slot%8*256,Math.floor(r.slot/8)*256,256,256,slot%16*128,Math.floor(slot/16)*128,128,128);const record={...r,slot,hashes:r.tiles.map(id=>this.patterns[id]),legacy:true};const l=s.recipes.get(r.tiles[0])||[];l.push(record);s.recipes.set(r.tiles[0],l);s.keys.set('v010/'+r.id,slot)}
  for(const list of this.stageAtlases[0].recipes.values())for(const r of list){const source=records.find(s=>s.config===0&&s.id===r.id);if(source)this.sourceCell(this.stageAtlases[0],r.slot,source)}
  const images=new Map();
  for(const page of pages){const im=await this.load(base+page.name+'.png');images.set(page.name,im)}
  for(const r of records){if(r.config===0)continue;const s=this.stageAtlases[r.stage-1],key=r.reuse||r.key,location=locations.get(key);if(!location)throw Error('缺少背景资源 '+key);let slot=s.keys.get(key);
   if(slot===undefined){slot=s.count++;if(slot>=255)throw Error('关卡画集超过255格');s.keys.set(key,slot);const {page,r:source}=location,im=images.get(page.name),pad=page.padding,cell=source.cell;s.art.getContext('2d').drawImage(im,(cell%8+pad)*im.width/8,(Math.floor(cell/8)+pad)*im.height/8,(1-pad*2)*im.width/8,(1-pad*2)*im.height/8,slot%16*128,Math.floor(slot/16)*128,128,128);this.sourceCell(s,slot,source);}
   const record={...r,slot,hashes:r.patterns.map(p=>this.hash(p)),kind:1,page:location.page.name};const list=s.recipes.get(r.tiles[0])||[];list.push(record);s.recipes.set(r.tiles[0],list);
  }
  for(const s of this.stageAtlases)this.tileCells(s);
  const animatedLocations=new Map();for(const page of animatedPages){const image=await this.load(base+page.name+'.png');for(const r of page.records)animatedLocations.set(r.key,{page,r,image})}
  for(const r of animatedRecords){const s=this.stageAtlases[r.stage-1],key=r.hash+'/'+r.palette;if(s.tiles.has(key))continue;const location=animatedLocations.get(r.reuse||r.key);if(!location)throw Error('缺少动态画稿');const slot=s.tiles.size;if(slot>=1024)throw Error('动态局部画集超过1024格');s.tiles.set(key,slot);const {image,page,r:source}=location,pad=page.padding,cell=source.cell;s.tileArt.getContext('2d').drawImage(image,(cell%8+pad)*image.width/8,(Math.floor(cell/8)+pad)*image.height/8,(1-pad*2)*image.width/8,(1-pad*2)*image.height/8,slot%32*32,Math.floor(slot/32)*32,32,32);
   const cx=s.tileColors.getContext('2d'),data=cx.createImageData(8,8);for(let i=0;i<64;i++){const c=r.colors[r.palette+r.pattern[i]];data.data[i*4]=c&255;data.data[i*4+1]=c>>8&255;data.data[i*4+2]=c>>16&255;data.data[i*4+3]=255}cx.putImageData(data,slot%32*8,Math.floor(slot/32)*8);
  }
  this.sourceTexture=this.extraTexture(4,'sourceColors',false);this.tileTexture=this.extraTexture(5,'tileAtlas',true);this.tileColorTexture=this.extraTexture(6,'tileColors',false);gl.uniform1f(gl.getUniformLocation(this.program,'campaign'),1);gl.uniform2f(gl.getUniformLocation(this.program,'atlasGrid'),16,16);this.activeStage=-1;this.ready=true;
 }
 extraTexture(unit,name,smooth){const gl=this.gl,t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,smooth?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(this.program,name),unit);return t}
 tileCells(s){
  s.tileArt=document.createElement('canvas');s.tileArt.width=s.tileArt.height=1024;s.tileColors=document.createElement('canvas');s.tileColors.width=s.tileColors.height=256;s.tiles=new Map();const ax=s.tileArt.getContext('2d'),cx=s.tileColors.getContext('2d');
  for(const list of s.recipes.values())for(const r of list)for(let row=0;row<4;row++)for(let col=0;col<4;col++){const k=row*4+col,pal=((r.palette>>(((row>=2?2:0)+(col>=2?1:0))*2))&3)*4,key=r.hashes[k]+'/'+pal;if(s.tiles.has(key))continue;const slot=s.tiles.size;if(slot>=1024)throw Error('关卡局部画集超过1024格');s.tiles.set(key,slot);ax.drawImage(s.art,r.slot%16*128+col*32,Math.floor(r.slot/16)*128+row*32,32,32,slot%32*32,Math.floor(slot/32)*32,32,32);cx.drawImage(s.colors,r.slot%16*32+col*8,Math.floor(r.slot/16)*32+row*8,8,8,slot%32*8,Math.floor(slot/32)*8,8,8)}
 }
 hash(values){let h=2166136261;for(const v of values)h=Math.imul(h^v,16777619)>>>0;return h}
 sourceCell(stage,slot,r){const cx=stage.colors.getContext('2d'),data=cx.createImageData(32,32);for(let y=0;y<32;y++)for(let x=0;x<32;x++){const col=x>>3,row=y>>3,pal=(r.palette>>(((row>=2?2:0)+(col>=2?1:0))*2)&3)*4,v=r.patterns[row*4+col][(y%8)*8+x%8],c=r.colors[pal+v],o=(y*32+x)*4;data.data[o]=c&255;data.data[o+1]=c>>8&255;data.data[o+2]=c>>16&255;data.data[o+3]=255}cx.putImageData(data,slot%16*32,Math.floor(slot/16)*32)}
 metadata(ppu,stage){
  // Whole-scene art replaces registered static cells. Its base framebuffer only
  // needs native 8px live fragments, never the older 32px repaint search.
  if(this.wholeFBO){
   this.meta.fill(0);this.blocksDrawn=[];
   const s=this.stageAtlases[stage],tile=ppu.bgTileContext,attr=ppu.bgAttrContext,uv=ppu.bgUVContext;
   if(!s||!tile)return;
   const base=ppu.f_bgPatternTable?256:0,lut=this.liveTileLut106||(this.liveTileLut106=new Int16Array(1024));
   const previous=this.liveTileHashes106||(this.liveTileHashes106=new Uint32Array(256)),changed=this.liveTileStage106!==stage||this.liveTileCount106!==s.tiles.size;
   const frameHashes=actors.tileHashes(ppu);
   for(let id=0;id<256;id++){
    const hash=frameHashes[base+id];if(!changed&&previous[id]===hash)continue;previous[id]=hash;
    for(let pal=0;pal<4;pal++)lut[id+pal*256]=s.tiles.get(hash+'/'+pal*4)??-1;
   }
   this.liveTileStage106=stage;this.liveTileCount106=s.tiles.size;
   const words=new Uint32Array(this.meta.buffer,this.meta.byteOffset,256*240);
   let count=0;
   for(let y=0;y<240;y++)for(let x=0;x<256;x++){
    const at=y*256+x,j=y*320+x+32;
    if((ppu.pixrendered[at]&255)<65){words[at]=255<<24;continue;}
    const slot=lut[tile[j]+attr[j]*64];if(slot<0)continue;
    // Water motion is disabled here: only a reviewed file mask may animate it.
    const flags=13+Math.floor(slot/255)*8;
    words[at]=(slot%255+1)|((uv[j]&7)<<8)|((uv[j]>>3)<<16)|(flags<<24);count++;
   }
   this.hdPixels=count;return;
  }
  this.meta.fill(0);this.blocksDrawn=[];const s=this.stageAtlases[stage],tile=ppu.bgTileContext,attr=ppu.bgAttrContext,uv=ppu.bgUVContext;if(!s||!tile)return;
  const base=ppu.f_bgPatternTable?256:0,hashes=Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix)),lut=Array.from({length:1024},(_,i)=>s.tiles.get(hashes[i&255]+'/'+(i>>8)*4));
  // Native 8px tiles also cover damage edits, scroll-edge fragments and boss
  // parts drawn directly into nametables instead of the 32px level map.
  for(let y=0;y<240;y++)for(let x=0;x<256;x++){const j=y*320+x+32,slot=lut[tile[j]+attr[j]/4*256];if(slot===undefined)continue;const i=(y*256+x)*4;this.meta[i]=slot%255+1;this.meta[i+1]=uv[j]&7;this.meta[i+2]=uv[j]>>3;this.meta[i+3]=13+Math.floor(slot/255)*8+(stage===0&&attr[j]===12?1:0)}
  for(let y=0;y<=208;y++)for(let x=-31;x<256;x++){const origin=y*320+x+32;if(uv[origin]!==0)continue;const candidates=s.recipes.get(tile[origin]);if(!candidates)continue;
   for(const r of candidates){let matches=true;for(let row=0;row<4&&matches;row++)for(let col=0;col<4;col++){const k=row*4+col,j=(y+row*8)*320+x+32+col*8,id=r.tiles[k],pal=(r.palette>>(((row>=2?2:0)+(col>=2?1:0))*2))&3;if(tile[j]!==id||attr[j]!==pal*4||(r.hashVariants?!r.hashVariants[k].includes(hashes[id]):hashes[id]!==r.hashes[k])){matches=false;break}}
    if(!matches)continue;this.foliageSourceVariant?.(ppu,r,s,hashes);this.blocksDrawn.push({id:r.id,config:r.config,page:r.page,x,y,slot:r.slot});for(let v=0;v<32;v++)for(let u=Math.max(0,-x);u<Math.min(32,256-x);u++){const i=((y+v)*256+x+u)*4;this.meta[i]=r.slot+1;this.meta[i+1]=u;this.meta[i+2]=v;this.meta[i+3]=r.kind}break;
   }
  }
  let hdPixels=0;for(let i=0;i<256*240;i++)if((ppu.pixrendered[i]&255)<65)this.meta[i*4+3]=255;else {if(this.meta[i*4])hdPixels++}this.hdPixels=hdPixels;
 }
 draw(raw,ppu,stage,...args){if(this.ready&&this.activeStage!==stage){const gl=this.gl,s=this.stageAtlases[stage];if(s){for(const [unit,texture,canvas]of [[2,this.textures[2],s.art],[4,this.sourceTexture,s.colors],[5,this.tileTexture,s.tileArt],[6,this.tileColorTexture,s.tileColors]]){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas)}this.activeStage=stage}}return super.draw(raw,ppu,stage,...args)}
}
