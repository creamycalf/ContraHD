/* Source OAM remains the sole clock, position, facing and visibility authority.
 * Match a displayed subset to a full original pose so edge clipping never
 * shrinks a Boss or stretches half of a soldier into a complete figure. */
class CampaignActorPresenter extends ActorPresenter {
 constructor(){super();this.campaign=[];this.protected116=null;this.poseCache=new WeakMap();this.hashCache=new WeakMap()}
 async init(){
  await super.init();this.ready=false;
  const pages=await fetch('../art/v011-campaign/reference/actor-sheets.json').then(r=>r.json());
  await this.loadCampaignPages(pages);this.ready=true;
 }
 async loadCampaignPages(pages){
  const frames=[];
  await Promise.all(pages.map(async page=>{
   const image=new Image();image.src='../art/'+page.image;await image.decode();
   for(const record of page.records){
    const cell=record.cell,c=document.createElement('canvas');c.width=Math.round(image.width/4);c.height=Math.round(image.height/4);
    const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(image,cell%4*image.width/4,Math.floor(cell/4)*image.height/4,image.width/4,image.height/4,0,0,c.width,c.height);
    const pixels=cx.getImageData(0,0,c.width,c.height).data;let l=c.width,r=-1,t=c.height,b=-1;
    // Faint source dissipation frames need their translucent arc bounds too;
    // using the opaque highlights alone can stretch one ember into a stripe.
    const threshold=record.alphaBoundsThreshold??180;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(pixels[(y*c.width+x)*4+3]>threshold){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)}
    if(r<l)throw Error('缺少画稿 '+record.index);
    frames.push({...record,image,sx:cell%4*image.width/4+l,sy:Math.floor(cell/4)*image.height/4+t,sw:r-l+1,sh:b-t+1,source:page.image,tints:new Map()});
   }
  }));this.campaign.push(...frames);return frames;
 }
 reset(){super.reset();this.protected116=null;this.poseCache=new WeakMap();this.hashCache=new WeakMap()}
 resolve(nes,p){if(!this.ready||!p)return null;if(nes.cpu.mem[0x300]===0x91)return this.resolveEnemy(nes,p,-10);if(nes.cpu.mem[0x40]!==0)return null;const key=ContraJP.shapeKey(nes.ppu,p),s=this.frames.get(key);if(s)return {...s,flip:false,key};const f=this.frames.get(ContraJP.shapeKey(nes.ppu,p,true));return f?{...f,flip:true,key}:null}
 tileHashes(ppu){let cache=this.hashCache.get(ppu);if(cache?.revision===ppu.presentationRevision)return cache.hashes;const hashes=ppu.ptTile.map(t=>{let h=2166136261;for(const v of t.pix)h=Math.imul(h^v,16777619)>>>0;return h});this.hashCache.set(ppu,{revision:ppu.presentationRevision,hashes});return hashes}
 resolveEnemy(nes,p,slot,pool=this.campaign,namespace='world'){
  if(!this.ready||!p||!nes.ppu.f_spriteSize)return null;
  const ppu=nes.ppu,hashes=this.tileHashes(ppu),code=nes.cpu.mem[0x300+slot+10];
  let cache=this.poseCache.get(ppu);if(cache?.revision!==ppu.presentationRevision){cache={revision:ppu.presentationRevision,poses:new Map()};this.poseCache.set(ppu,cache)}
  const key=namespace+'/'+p.parts.map(s=>[s.x,s.y,s.tile,s.attr].join(',')).join('/');if(cache.poses.has(key))return cache.poses.get(key);
  const candidates=pool.filter(r=>r.parts.length>=p.parts.length&&r.parts.every(s=>{const base=(s.tile&1)*256+(s.tile&254);return hashes[base]===s.hashes[0]&&hashes[base+1]===s.hashes[1]}));
  candidates.sort((a,b)=>Number(b.code===code)-Number(a.code===code)||a.parts.length-b.parts.length);
  for(const r of candidates)for(const flip of [0,64,128,192])for(const recoil of [0,1,-1]){
   const expected=r.parts.map(s=>({...s,x:flip&64?-8-s.x:s.x,y:(flip&128?-14-s.y:s.y)+(recoil&&s.recoil?recoil:0),attr:(s.attr^flip)&0xc0}));
   const first=p.parts[0];
   for(const start of expected){if(start.tile!==first.tile||start.attr!==(first.attr&0xc0))continue;const dx=first.x-start.x,dy=first.y-start.y;
    const used=new Set();let valid=true;
    for(const s of p.parts){const i=expected.findIndex((e,j)=>!used.has(j)&&e.tile===s.tile&&e.attr===(s.attr&0xc0)&&e.x+dx===s.x&&e.y+dy===s.y);if(i<0){valid=false;break;}used.add(i)}
    if(!valid)continue;
    // Any omitted original parts must actually be off-screen or omitted by
    // the source OAM loader. The full replacement is clipped to selected OAM.
    const [bx,by,w,h]=r.bounds,x=dx+(flip&64?-bx-w:bx),y=dy+(flip&128?2-by-h:by)+recoil;
    // Shape matching ignores palette numbers; native palette changes still
    // recolor the HD frame, including source hit flashes and stage variants.
    const paletteMap=new Map();for(const s of p.parts){const i=expected.findIndex(e=>e.tile===s.tile&&e.x+dx===s.x&&e.y+dy===s.y);if(i>=0)paletteMap.set(r.parts[i].attr&3,s.attr&3)}
    const result={...r,flip:!!(flip&64),flipY:!!(flip&128),x,y,w,h,key,recoil,paletteMap,dx,dy};cache.poses.set(key,result);return result;
   }
  }
  cache.poses.set(key,null);return null;
 }
 hiddenEntities(nes,hd){const hidden=new Set();if(!hd||!this.ready)return hidden;const key=[nes.ppu.presentationRevision,nes.cpu.mem[0x40],nes.cpu.mem[0x300]].join('/'),cached=this.hiddenCache.get(nes.ppu);if(cached?.key===key)return cached.hidden;if(nes.cpu.mem[0x2c]===9||this.resolve(nes,ContraJP.getPlayer(nes.ppu)))hidden.add(0);for(let entity=2;entity<26;entity++)if(this.resolveEnemy(nes,ContraJP.getEntity(nes.ppu,entity),entity-10))hidden.add(entity);this.hiddenCache.set(nes.ppu,{key,hidden});return hidden}
 player(ctx,nes){
  const p=ContraJP.getPlayer(nes.ppu),s=this.resolve(nes,p),m=nes.cpu.mem;
  // An omitted OAM pose is a blink. Do not composite a previous life.
  if(!p){this.lastDraw={visible:false,label:'original-hidden'};return;}
  if(!s?.paletteMap)return super.player(ctx,nes);this.lastDraw={visible:true,label:'source-pose-hd',index:s.index,source:s.source,flip:s.flip,x:p.x,y:p.y,w:p.w,h:p.h,parts:p.parts};this.drawCampaignFrame(ctx,nes,p,s)}
 clipRaster(ctx,ppu,p,frame){
  const completePlatform=frame?.config===2&&frame.code===72;
  super.clipRaster(ctx,ppu,p,completePlatform);const ids=new Set(p.parts.map(s=>[s.y-1,s.tile,s.attr,s.x].join('/'))),ram=ppu.scanlineSecondaryOAM;
  const opaque=(s,x,y)=>{const h=ppu.f_spriteSize?16:8,xx=s.attr&64?7-(x-s.x):x-s.x,yy=s.attr&128?h-1-(y-s.y):y-s.y;if(xx<0||xx>=8||yy<0||yy>=h)return false;const base=h===16?(s.tile&1)*256+(s.tile&254)+(yy>>3):s.tile+(ppu.f_spPatternTable?256:0);return !!ppu.ptTile[base].pix[(yy&7)*8+xx]};
  ctx.beginPath();for(let y=Math.max(0,p.y);y<Math.min(240,p.bottom);y++){
   const selected=[];let first=99;for(let i=0;i<ppu.scanlineSpriteCount[y];i++){const o=y*32+i*4,s={y:ram[o]+1,tile:ram[o+1],attr:ram[o+2],x:ram[o+3]},own=ids.has([ram[o],s.tile,s.attr,s.x].join('/'));selected.push({...s,own});if(own)first=Math.min(first,i)}
   const earlier=selected.slice(0,first),own=completePlatform?p.parts.filter(s=>y>=s.y&&y<s.y+(ppu.f_spriteSize?16:8)):selected.filter(s=>s.own);let start=-1;
   for(let x=Math.max(0,p.x);x<=Math.min(256,p.x+p.w);x++){
    let show=x<Math.min(256,p.x+p.w);const covering=own.filter(s=>x>=s.x&&x<s.x+8),behind=covering.length?covering.every(s=>s.attr&32):own.length&&own.every(s=>s.attr&32);
    if(show&&behind&&ppu.f_bgVisibility===1){const j=y*320+x+32,id=ppu.bgTileContext[j],uv=ppu.bgUVContext[j];if(ppu.ptTile[(ppu.f_bgPatternTable?256:0)+id].pix[uv])show=false}
    if(show&&earlier.some(s=>!s.own&&opaque(s,x,y)))show=false;
    if(show&&start<0)start=x;if(!show&&start>=0){ctx.rect(start*4,y*4,(x-start)*4,4);start=-1}
   }
  }ctx.clip();
 }
 enemies(ctx,nes){
  this.enemiesDrawn=[];const visible=Array.from({length:24},(_,i)=>({slot:i-8,p:ContraJP.getEntity(nes.ppu,i+2)})).filter(v=>v.p).sort((a,b)=>Math.min(...b.p.parts.map(s=>s.oam))-Math.min(...a.p.parts.map(s=>s.oam)));for(const {slot,p}of visible){
   const s=this.resolveEnemy(nes,p,slot);
   if(s){
    // The eight displayed bullet entities alternate between sixteen ROM slots.
    const index=slot+8,display=nes.worldDisplay096?.displayed;
    const current=display?.stage===nes.cpu.mem[0x30];
    const shots=current?display.projectiles:[...(nes.liveProjectiles092?.slots.values()||[])];
    const counter=current?display.counter:nes.cpu.mem[0x1a];
    const shot=index>=0&&index<8?shots.find(v=>v.slot===index*2+(counter&1)):null;
    ctx.save();ctx.globalAlpha*=nes.liveProjectiles092?.context()?.originalRange?(shot?.rangeOpacity??1):1;
    if(level===4&&slot>=0&&p.h>=20&&p.h<=36&&p.w<=32&&nes.cpu.mem[0x528+slot]===0){
     const bottom=poseBottom124(s,p),edge=Math.round(bottom/16)*16;
     if(Math.abs(bottom-edge)<=7)ctx.translate(0,(snowContact124(edge,(renderer.wholeStats?.origin?.x||0)+p.x+p.w/2)-bottom)*4);
    }
    if(slot<0){
     const shift=launchShift132(nes,p);
     ctx.translate(shift.x*4,shift.y*4);
    }
    this.drawCampaignFrame(ctx,nes,p,s);
    if(slot>=0&&(/^combat-0\/[0-4]$/.test(s.index)||s.index==='combat-1/1'||level===0&&p.w<=12&&p.h<=16&&renderer.wholeStats?.origin?.x===3072)){
     const cx=(p.x+p.w/2)*4,cy=(p.y+p.h/2)*4;
     const mark=this.mark122??=document.createElement('canvas');
     if(mark.width!==32){mark.width=mark.height=32;
      const g=mark.getContext('2d'),a=g.createRadialGradient(14,13,1,16,16,14);
      ['#fffbe4','#ffd953','#f64b15','#551808','#160d08'].forEach((c,i)=>a.addColorStop(i/4,c));
      g.fillStyle=a;g.beginPath();g.arc(16,16,14,0,7);g.fill();}
     const size=Math.max(32,p.w*4+6);
     ctx.drawImage(mark,cx-size/2,cy-size/2,size,size);
    }
    ctx.restore();
   }
   this.enemiesDrawn.push({slot,label:s?'source-pose-hd':'original-frame',index:s?.index,source:s?.source,flip:s?.flip,flipY:s?.flipY,x:p.x,y:p.y,w:p.w,h:p.h,parts:p.parts});
  }
 }
 drawCampaignFrame(ctx,nes,p,s){
  const art=this.paletteArt(s,nes.ppu);ctx.save();this.clipRaster(ctx,nes.ppu,p,s);ctx.imageSmoothingEnabled=true;
  const piece=(sx,sy,sw,sh,x,y,w,h)=>{ctx.save();ctx.translate((x+(s.flip?w:0))*4,(y+(s.flipY?h:0))*4);ctx.scale(s.flip?-1:1,s.flipY?-1:1);ctx.drawImage(art.image,sx,sy,sw,sh,0,0,w*4,h*4);ctx.restore()};
  if(s.recoil&&s.parts.some(p=>!p.recoil)){
   // The original loader cancels recoil after a shared-parts jump. Move only
   // the same source part rectangles; feet must not bob with the rifle.
   const [bx,by,w,h]=s.bounds;for(const part of [...s.parts].reverse()){const l=Math.max(bx,part.x),t=Math.max(by,part.y),r=Math.min(bx+w,part.x+8),b=Math.min(by+h,part.y+16);if(r<=l||b<=t)continue;piece(art.sx+(l-bx)*art.sw/w,art.sy+(t-by)*art.sh/h,(r-l)*art.sw/w,(b-t)*art.sh/h,s.dx+(s.flip?-r:l),s.dy+(s.flipY?2-b:t)+(part.recoil?s.recoil:0),r-l,b-t)}
  }else piece(art.sx,art.sy,art.sw,art.sh,s.x,s.y,s.w,s.h);ctx.restore();
 }
 paletteArt(s,ppu){
  const pairs=[],rgb=c=>[c&255,c>>8&255,c>>16&255];let changed=false;
  for(const [from,to]of s.paletteMap)for(let i=1;i<4;i++){const a=s.palette[from*4+i],b=ppu.sprPalette[to*4+i];if(a!==b)changed=true;if(a) pairs.push([rgb(a),rgb(b)])}
  if(!changed||!pairs.length)return s;const key=pairs.flat(2).join(',');if(s.tints.has(key))return s.tints.get(key);
  const c=document.createElement('canvas');c.width=s.sw;c.height=s.sh;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,0,0,c.width,c.height);const data=cx.getImageData(0,0,c.width,c.height),a=data.data;
  const lum=v=>v[0]*.2126+v[1]*.7152+v[2]*.0722;
  for(let i=0;i<a.length;i+=4){if(a[i+3]<3)continue;const v=[a[i],a[i+1],a[i+2]],l=lum(v);let best=null,score=Infinity;
   for(const pair of pairs){const p=pair[0],pl=lum(p),d=v.reduce((sum,n,j)=>sum+(n/(l+20)-p[j]/(pl+20))**2,0)+Math.abs(Math.log((l+20)/(pl+20)))*.06;if(d<score){score=d;best=pair}}
   const scale=l/Math.max(18,lum(best[0]));for(let j=0;j<3;j++)a[i+j]=Math.max(0,Math.min(255,best[1][j]*scale));
  }
  cx.putImageData(data,0,0);const result={image:c,sx:0,sy:0,sw:c.width,sh:c.height};if(s.tints.size>24)s.tints.clear();s.tints.set(key,result);return result;
 }
}
