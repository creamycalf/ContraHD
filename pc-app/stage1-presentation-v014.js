/* Source-raster-driven stage-one HUD and JP intermission. No animation clock,
 * controller writes, game-state writes, or replacement narrative. */
class StageOnePresentation {
 constructor(){this.ready=false;this.last={};this.glyphArt=new Map();this.glyphTints=new Map();}
 hash(values){let h=2166136261;for(const v of values)h=Math.imul(h^v,16777619)>>>0;return h;}
 async init(){
  const base='../art/v014-presentation/',load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(Error('Failed to load '+base+src));i.src=base+src});
  const [portrait,medal,states,signature,glyphs]=await Promise.all([load('stage1-clear-portrait.png'),load('life-medal.svg'),fetch(base+'reference/cinematic-states.json').then(r=>r.json()),fetch(base+'reference/hud-signature.json').then(r=>r.json()),fetch(base+'reference/cinematic-glyphs.json').then(r=>r.json())]);
  Object.assign(this,{portrait,medal,signature,glyphs,states:new Map(states.map(s=>[s.hash,s])),ready:true});
 }
 hudParts(nes){
  const key=[nes.ppu.presentationRevision,nes.cpu.mem[0x30],nes.cpu.mem[0x18],nes.ppu.f_spriteSize].join('/');if(this.hudPPU===nes.ppu&&this.hudKey===key)return this.hudCache;
  const result=this.findHUD(nes);this.hudPPU=nes.ppu;this.hudKey=key;this.hudCache=result;return result;
 }
 findHUD(nes){
  if(!this.ready||nes.cpu.mem[0x18]!==5||nes.mmap.toJSON().jpChrBanks[0]!==1)return [];
  const ppu=nes.ppu;if(!ppu.f_spriteSize)return [];const a=ppu.spriteMem,parts=[];
  const base=(this.signature.tile&1)*256+(this.signature.tile&254),mask=[];for(let y=0;y<16;y++)for(let x=0;x<8;x++)mask.push(ppu.ptTile[base+(y>>3)].pix[(y&7)*8+x]?1:0);
  if(this.hash(mask)!==this.signature.binaryHash)return [];
  for(let i=0;i<64;i++){const o=i*4,y=a[o]+1;if(ppu.entityOwners[i]===-1&&a[o+1]===this.signature.tile&&y>=8&&y<32&&a[o+3]>=8&&a[o+3]<248)parts.push({oam:i,x:a[o+3],y,tile:a[o+1],attr:a[o+2]});}
  return parts;
 }
 hiddenIndices(nes){return new Set(this.hudParts(nes).map(s=>s.oam));}
 drawHUD(ctx,nes,actors){
  const parts=this.hudParts(nes);this.last.hud=parts.length;
  for(const s of [...parts].reverse()){
   const p={x:s.x,y:s.y,w:8,h:16,bottom:s.y+16,parts:[s]};ctx.save();actors.clipRaster(ctx,nes.ppu,p);ctx.imageSmoothingEnabled=true;ctx.translate((s.x+(s.attr&64?8:0))*4,(s.y+(s.attr&128?16:0))*4);ctx.scale(s.attr&64?-1:1,s.attr&128?-1:1);
   // Native fade state controls visibility; the artwork adds no lives or flashing.
   const palette=nes.ppu.sprPalette.slice((s.attr&3)*4,(s.attr&3)*4+4);if(palette.slice(1).every(v=>!v))ctx.globalAlpha=0;
   ctx.drawImage(this.medal,0,0,32,64);ctx.restore();
  }
 }
 cinematicActive(nes){const m=nes.cpu.mem,b=nes.mmap.toJSON().jpChrBanks;return this.ready&&m[0x18]===5&&m[0x30]===0&&m[0x2c]===10&&b[0]===49&&b[4]===122;}
 portraitState(buffer){
  const values=[];let sum=0,count=0;for(let y=64;y<188;y++)for(let x=44;x<112;x++){const c=buffer[y*256+x];values.push(c);sum=(sum+c)>>>0;if(c)count++;}
  const state=this.states.get(this.hash(values));return state&&state.sum===sum&&state.count===count?state:null;
 }
 glyphCanvas(g){
  if(this.glyphArt.has(g.char))return this.glyphArt.get(g.char);
  const c=document.createElement('canvas');c.width=c.height=80;const cx=c.getContext('2d',{willReadFrequently:true});cx.font='bold 56px "Yu Gothic", "Meiryo", sans-serif';cx.textBaseline='top';cx.fillStyle='#fff';cx.fillText(g.char,4,0);
  const a=cx.getImageData(0,0,80,80).data;let l=80,t=80,r=0,b=0;for(let y=0;y<80;y++)for(let x=0;x<80;x++)if(a[(y*80+x)*4+3]){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x+1);b=Math.max(b,y+1);}
  const o=document.createElement('canvas');o.width=o.height=32;const ox=o.getContext('2d');ox.imageSmoothingEnabled=true;const [x0,y0,x1,y1]=g.bounds;ox.drawImage(c,l,t,r-l,b-t,x0*4,y0*4,(x1-x0)*4,(y1-y0)*4);this.glyphArt.set(g.char,o);return o;
 }
 drawCinematic(ctx,nes,buffer){
  this.last={cinematic:false,hud:0,unknownPortrait:false,textGlyphs:0};if(!this.cinematicActive(nes))return false;
  this.last.cinematic=true;const s=this.portraitState(buffer);this.last.portrait=s?{...s}:null;
  if(s){
   const cell=this.portrait.width/5,height=this.portrait.height;ctx.save();ctx.fillStyle='#000';ctx.fillRect(44*4,64*4,68*4,124*4);ctx.beginPath();ctx.rect(44*4,64*4,68*4,s.height*4);ctx.clip();ctx.imageSmoothingEnabled=true;ctx.globalAlpha=s.opacity;
   ctx.drawImage(this.portrait,0,0,cell,height,44*4,64*4,68*4,124*4);
   // Only the original radio/hand region changes. Body pixels never switch columns.
   if(s.phase){const x=54,w=10,h=40;ctx.fillStyle='#000';ctx.globalAlpha=1;ctx.fillRect((44+x)*4,64*4,w*4,h*4);ctx.globalAlpha=s.opacity;ctx.drawImage(this.portrait,s.phase*cell+x/68*cell,0,w/68*cell,h/124*height,(44+x)*4,64*4,w*4,h*4);}
   ctx.restore();
  }else{let visible=false;for(let y=64;y<188;y++)for(let x=44;x<112;x++)if(buffer[y*256+x])visible=true;this.last.unknownPortrait=visible;}
  for(const g of this.glyphs){const mask=[];let color=0;for(let y=0;y<8;y++)for(let x=0;x<8;x++){const c=buffer[(g.y+y)*256+g.x+x];mask.push(c?1:0);if(c)color=c;}
   if(this.hash(mask)!==g.hash)continue;ctx.save();ctx.fillStyle='#000';ctx.fillRect(g.x*4,g.y*4,32,32);const key=g.char+'/'+color;let c=this.glyphTints.get(key);if(!c){const art=this.glyphCanvas(g);c=document.createElement('canvas');c.width=c.height=32;const a=c.getContext('2d');a.drawImage(art,0,0);a.globalCompositeOperation='source-in';a.fillStyle=`rgb(${color&255} ${color>>8&255} ${color>>16&255})`;a.fillRect(0,0,32,32);this.glyphTints.set(key,c);}ctx.drawImage(c,g.x*4,g.y*4);ctx.restore();this.last.textGlyphs++;
  }
  return true;
 }
}
