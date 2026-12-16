/* Stage-one-only repaint. Original tile identities, positions, palettes and
 * destruction states remain the authority; no collision or map RAM writes. */
class StageOneMaterialRenderer extends CampaignMaterialRenderer {
 async init(){
  await super.init();if(!this.gl)return;this.ready=false;
  const pages=await fetch('../art/v010-complete/reference/block-pages.json').then(r=>r.json()),selected=new Set(['terrain','forest','terrain-extra','mountains']),s=this.stageAtlases[0];
  const updated=new Set();
  for(const page of pages){if(!selected.has(page.name))continue;const image=await this.load('../art/v013-stage1/'+page.name+'.png');
   for(const source of page.records)for(const list of s.recipes.values())for(const r of list){
    if(!r.legacy||r.id!==source.id)continue;
    const pad=page.padding,cell=source.cell;
    s.art.getContext('2d').drawImage(image,(cell%4+pad)*image.width/4,(Math.floor(cell/4)+pad)*image.height/4,(1-2*pad)*image.width/4,(1-2*pad)*image.height/4,r.slot%16*128,Math.floor(r.slot/16)*128,128,128);
    updated.add(r.slot);
   }
  }
  // Rebuild the static 8px fragments from the new contiguous block art while
  // retaining separately produced native animated CHR variants in their slots.
  const seen=new Set(),cx=s.tileArt.getContext('2d');
  for(const list of s.recipes.values())for(const r of list)for(let row=0;row<4;row++)for(let col=0;col<4;col++){
   const k=row*4+col,pal=(r.palette>>(((row>=2?2:0)+(col>=2?1:0))*2)&3)*4,key=r.hashes[k]+'/'+pal,slot=s.tiles.get(key);
   if(slot===undefined||seen.has(key))continue;seen.add(key);
   cx.drawImage(s.art,r.slot%16*128+col*32,Math.floor(r.slot/16)*128+row*32,32,32,slot%32*32,Math.floor(slot/32)*32,32,32);
  }
  const river=await this.load('../art/v013-stage1/water.png'),gl=this.gl;
  const wind=await fetch('../art/v013-stage1/reference/foliage-variants.json').then(r=>r.json());
  for(const list of s.recipes.values())for(const r of list){const source=wind.find(w=>r.legacy&&w.id===r.id);if(!source)continue;r.windSource=source;r.hashVariants=r.tiles.map((_,i)=>source.variants.map(v=>this.hash(v.patterns[i])))}
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.textures[3]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,river);
  this.stageOneUpdated=updated.size;this.activeStage=-1;this.ready=true;
 }
 metadata(ppu,stage){
  super.metadata(ppu,stage);if(this.wholeFBO||stage!==0)return;
  const base=ppu.f_bgPatternTable?256:0,empty=new Set();
  for(let id=0;id<256;id++)if(ppu.ptTile[base+id].pix.every(v=>v===0))empty.add(id);
  // Blank original CHR must stay blank. Reusing a painted sub-tile from a
  // forest block previously made an entire false foliage row in the HUD sky.
  let count=0;this.riverMask=new Uint8Array(256*240);
  for(let y=0;y<240;y++)for(let x=0;x<256;x++){
   const i=(y*256+x)*4,j=y*320+x+32;
   // Blue metal at the fortress shares a palette with water. Only the native
   // river collision cells may advect; palette colour alone is not a material.
   const flag=this.meta[i+3],kind=flag%8;
   const columns=this.sourceSurface?.waterColumns[x],river=kind===4||this.sourceSurface?.codes[y*256+x]===2||columns?.length&&y>=columns[0]-24;
   if(flag!==255){
    if([4,6].includes(kind)&&river)this.riverMask[y*256+x]=1;
    else if(kind===6)this.meta[i+3]=flag-1;
   }
   if(empty.has(ppu.bgTileContext[j])&&ppu.buffer[y*256+x]===0)this.meta[i]=0;
   if(this.meta[i]&&this.meta[i+3]!==255)count++;
  }
  this.hdPixels=count;
  if(this.foliageColorsDirty){const gl=this.gl;gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.sourceTexture);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,this.stageAtlases[0].colors);this.foliageColorsDirty=false}
 }
 foliageSourceVariant(ppu,r,s,hashes){
  if(!r.windSource)return;const key=r.tiles.map(t=>hashes[t]).join('/');if(r.windKey===key)return;
  const variant=r.windSource.variants.find(v=>v.patterns.every((p,i)=>this.hash(p)===hashes[r.tiles[i]]));if(!variant)return;
  this.sourceCell(s,r.slot,{...r.windSource,patterns:variant.patterns});r.windKey=key;this.foliageColorsDirty=true;
 }
 draw(raw,ppu,stage,time,scroll,effects,surface,...rest){this.sourceSurface=surface;return super.draw(raw,ppu,stage,time,scroll,effects,surface,...rest)}
}
