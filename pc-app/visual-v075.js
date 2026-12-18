/* Presentation only: damaged walls follow live CHR, steel remains readable. */
class SceneRenderer075 extends StateSceneRenderer072 {
 decorateWholeFragment(source){
  return super.decorateWholeFragment(source).replace('vec3 art;float original=cat==5.?1.:0.;','vec3 art;float original=cat==5.?1.:0.;if(sceneStage==7.){if(world.x>=960.&&world.x<1152.&&world.y>=128.&&world.y<152.&&(cat==7.||mod(world.x,64.)<32.))world.x=1160.+mod(world.x-1160.,32.);else if(cat==7.)world.x-=32.;}').replaceAll('cat==3.','(cat==3.||cat==8.)');
 }
 findCells066(ppu,config,ids){
  const cells=super.findCells066(ppu,config,ids);
  if(config!==6||!ids.every(id=>[108,110,114,115].includes(id)))return cells;
  const s=this.worldStages[6],origin=this.getOrigin(s,ppu);
  return cells.filter(c=>{
   const wx=Math.round(origin.x+c.x);if(wx%32||(c.y-16)%32)return false;
   const src=this.sourceAt(s,wx+1,c.y+1,false),r=src&&this.sourceRecords[src.map.recs[src.index]];
   return r?.config===6&&[80,59,58].includes(r.id);
  });
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);if(s.stage!==7||!this.statesReady066||!this.reliefActive)return;
  const base=ppu.f_bgPatternTable?256:0,blank=this.hash(new Uint8Array(64)),hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();let removed=0,live=0;
  const hashes=this.spikeHashes148??=new Uint32Array(256),seen=this.spikeSeen148??=new Uint8Array(256);
  seen.fill(0);
  const damaged=new Map();
  // Skip non-spike tiles as a unit. Horizontal scrolling can expose a partial tile.
  for(let y=16;y<176;y++)for(let left=0;left<256;){
   const start=left;
   left=Math.min(256,start+8-((origin.x+start)&7));
   const r=this.sourceRecordAt(s,origin.x+start,y,false);
   if(r?.config!==6||![80,59,58].includes(r.id))continue;
   const bx=Math.floor((origin.x+start)/32)*32-origin.x,by=16+Math.floor((y-16)/32)*32,key=bx+'/'+by;
   if(!damaged.has(key))damaged.set(key,!this.matches066(ppu,this.record066(6,r.id),bx,by));
   const changed=damaged.get(key);
   for(let x=start;x<left;x++){
   const i=y*256+x,owner=ppu.pixrendered[i]&255;if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
   const j=y*320+x+32,id=ppu.bgTileContext[j],o=i*4;
   if(!seen[id]){hashes[id]=this.hash(ppu.ptTile[base+id].pix);seen[id]=1;}
   const actual=hashes[id];
   this.worldMeta[o]=255;this.worldMeta[o+1]=0;
   if(!changed){this.worldMeta[o+2]=0;live++;}
   else if(actual===blank||[66,67,71,72,87,88,217,219,220].includes(ppu.bgTileContext[j])||
    (r.id===58&&y-by<8&&![218,13,204].includes(ppu.bgTileContext[j]))){// Only the vertical cavity needs the neighbouring wall. The
    // fixed rail and deck must keep their own horizontal registration.
    this.worldMeta[o+2]=7;removed++;}
   else {this.worldMeta[o+2]=0;live++;}
  }
  }
  this.stateStats066.spike075={removedPixels:removed,intactPixels:live,liveCHR:true};
 }
}
class MechanicalActors075 extends ReadableMechanicalActors071 {
 async init(){
  await super.init();const poses=this.campaign.filter(s=>s.material065),old=this.mechanicalOriginal071,c=document.createElement('canvas');c.width=old.width;c.height=old.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(old,0,0);
  const im=x.getImageData(0,0,c.width,c.height),a=im.data;let count=0,sum=0;
  for(let o=0;o<a.length;o+=4){if(!a[o+3])continue;const r=a[o],g=a[o+1],b=a[o+2],v=Math.max(r,g,b),lift=Math.min(1,Math.max(0,(v-8)/20)),target=Math.pow(v/255,.56)*245+20,scale=v?1+(target/v-1)*lift:1,red=r>g*1.18&&r>b*1.13;
   a[o]=Math.min(255,r*scale*(red?1.08:1));a[o+1]=Math.min(255,g*scale*(red?1:1.06));a[o+2]=Math.min(255,b*scale*(red?1:1.12));if(a[o+3]>220){count++;sum+=a[o]*.2126+a[o+1]*.7152+a[o+2]*.0722;}
  }
  x.putImageData(im,0,0);for(const s of poses){s.image=c;s.tints=new Map();s.material075=true;}this.mechanicalMaterial075={opaquePixels:count,afterLuma:sum/count,alphaPreserved:true};
 }
 paletteArt(s,ppu){
  if(!s.material075)return super.paletteArt(s,ppu);
  const colors=[...(s.paletteMap?.values()||[])].flatMap(p=>ppu.sprPalette.slice(p*4+1,p*4+4)),peak=Math.max(0,...colors.map(c=>Math.max(c&255,c>>8&255,c>>16&255)));if(peak>80)return s;
  const key='readable-hit-flash075';if(s.tints.has(key))return s.tints.get(key);const c=document.createElement('canvas');c.width=s.sw;c.height=s.sh;const x=c.getContext('2d');x.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,0,0,c.width,c.height);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(6,10,14,.18)';x.fillRect(0,0,c.width,c.height);const art={image:c,sx:0,sy:0,sw:c.width,sh:c.height};s.tints.set(key,art);return art;
 }
}
