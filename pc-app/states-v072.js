/* Native CHR/nametable states choose whole coherent surfaces. No RAM writes. */
class StateSceneRenderer072 extends IntegratedCampaignRenderer062 {
 constructor(){super();this.cellsCache066=new WeakMap();}
 async init(){
  await super.init();
  const snowRoot='../art/v068-repair/',root='../art/v066-states/',[snow,far,field,closed,half,open,heart,truck,water,records,arteryArt,caveArt]=await Promise.all([
   this.load(snowRoot+'stage-5-native-clean.webp'),this.load(snowRoot+'stage-5-native-far.webp'),fetch(snowRoot+'stage-5-materials.bin').then(r=>r.arrayBuffer()),
   this.load('../art/v065-repair/guardian-atlas-original.png'),this.load(root+'guardian-half-original.png'),this.load(root+'guardian-open-original.png'),
   this.load(root+'heart-poses-original.png'),this.load(root+'truck-complete.png'),this.load('../art/v013-stage1/water.png'),fetch('../art/v011-campaign/reference/background-records.json').then(r=>r.json()),this.load(root+'arteries-original.png'),this.load(root+'guardian-cave-original.png')]);
  this.records066=new Map(records.map(r=>[r.config+'/'+r.id,{...r,binary:r.patterns.map(p=>this.hash(p.map(v=>v?1:0)))}]));
  this.snowOriginal062=snow;this.snowComposed062=far;this.snowMaterial066=new Uint8Array(field);this.worldStages[4].image=far;this.worldStages[4].originalImage=water;
  const s=this.worldStages[2],original=s.image;this.guardianStates066=[];
  for(const [state,image]of [closed,half,open].entries()){
   const c=document.createElement('canvas');c.width=original.width;c.height=original.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(original,0,0);
   // One complete registered Boss scene, including its neck and pedestal.
   x.drawImage(closed,0,0,closed.width/3,closed.height*320/896,0,0,c.width/3,c.height*320/896);
   if(state){
    const sx=112/768*image.width,sy=96/896*image.height,sw=32/768*image.width,sh=64/896*image.height,dx=112/768*c.width,dy=96/896*c.height,dw=32/768*c.width,dh=64/896*c.height;
    const p=document.createElement('canvas');p.width=Math.ceil(dw);p.height=Math.ceil(dh);const px=p.getContext('2d',{willReadFrequently:true});px.drawImage(image,sx,sy,sw,sh,0,0,p.width,p.height);const im=px.getImageData(0,0,p.width,p.height);
    for(let yy=0;yy<p.height;yy++)for(let xx=0;xx<p.width;xx++){const edge=Math.min(xx,yy,p.width-1-xx,p.height-1-yy);im.data[(yy*p.width+xx)*4+3]*=Math.min(1,edge/2);}
    px.putImageData(im,0,0);x.drawImage(p,dx,dy,dw,dh);
   }
   // Static floor registration: native top-page ledge 192 + four-pixel
   // displayed foot contact. Keep the whole pedestal/grass strip together.
   const sx=c.width/768,sy=c.height/896;const floor=document.createElement('canvas');floor.width=c.width/3;floor.height=Math.ceil(sy*48);
   floor.getContext('2d').drawImage(c,0,256*sy,256*sx,48*sy,0,0,floor.width,floor.height);
   x.drawImage(c,0,(64+174)*sy,256*sx,18*sy,0,(64+174)*sy,256*sx,32*sy);
   x.drawImage(floor,0,270*sy,256*sx,48*sy);
   this.guardianStates066.push(c);
  }
  s.image=this.guardianStates066[0];this.heartSheet066=heart;this.truck066=truck;this.smallMouths066=new Map();this.vents066=new Map();
  // The large snow-field UFO is nametable artwork, separate from the mini
  // UFO sprites. Keep every native bay/thruster pose as one alpha-edged cell.
  this.ufoFrames070=new Map();
  for(let id=84;id<=95;id++){
   const atlas=this.stageAtlases[4],r=[...atlas.recipes.values()].flat().find(r=>r.config===15&&r.id===id);if(!r)throw Error('Missing snow Boss pose '+id);
   const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(atlas.art,r.slot%16*128,Math.floor(r.slot/16)*128,128,128,0,0,128,128);
   const im=x.getImageData(0,0,128,128),a=im.data;for(let i=0;i<a.length;i+=4){const peak=Math.max(a[i],a[i+1],a[i+2]);a[i+3]*=Math.min(1,Math.max(0,(peak-7)/15));}x.putImageData(im,0,0);this.ufoFrames070.set(id,c);
  }
  this.waterfallMachines068=new Map();
  for(let id=71;id<=92;id++){
   const atlas=this.stageAtlases[2],r=[...atlas.recipes.values()].flat().find(r=>r.config===2&&r.id===(id>=91?88:id));if(!r)continue;
   const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d',{willReadFrequently:true});
   x.drawImage(atlas.art,r.slot%16*128,Math.floor(r.slot/16)*128,128,128,0,0,128,128);
   if(id>=88){const im=x.getImageData(0,0,128,128),a=im.data;for(let o=0;o<a.length;o+=4){const R=a[o],G=a[o+1],B=a[o+2],v=Math.max(R,G,B),moss=G>R*1.04&&G>B*1.12;a[o+3]=moss||v<32?0:255;}x.putImageData(im,0,0);
    if(id>=91){const half=document.createElement('canvas');half.width=half.height=128;half.getContext('2d').drawImage(c,0,0,128,64,0,64,128,64);this.waterfallMachines068.set(id,half);continue;}
   }
   this.waterfallMachines068.set(id,c);
  }
  this.guardianCave066=document.createElement('canvas');this.guardianCave066.width=1024;this.guardianCave066.height=960;const gx=this.guardianCave066.getContext('2d');gx.drawImage(caveArt,0,64/896*caveArt.height,256/768*caveArt.width,240/896*caveArt.height,0,0,1024,960);
  for(const [config,ids,collection]of [[7,[73,74],this.smallMouths066],[17,[73,74,105,106,107,109,110,111],this.smallMouths066],[4,[81,82,83],this.vents066]])for(const id of ids){
   const atlas=this.stageAtlases[config===4?4:7],recipe=[...atlas.recipes.values()].flat().find(r=>r.config===config&&r.id===id),slot=recipe?.slot;if(slot===undefined)continue;
   const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(atlas.art,slot%16*128,Math.floor(slot/16)*128,128,128,0,0,128,128);const im=x.getImageData(0,0,128,128),a=im.data,out=new Uint8Array(16384),queue=[];
   const add=i=>{if(i<0||i>=16384||out[i]||Math.max(a[i*4],a[i*4+1],a[i*4+2])>30)return;out[i]=1;queue.push(i);};
   for(let k=0;k<128;k++){add(k);add(16256+k);add(k*128);add(k*128+127);}for(let k=0;k<queue.length;k++){const i=queue[k],xx=i%128;if(xx)add(i-1);if(xx<127)add(i+1);add(i-128);add(i+128);}
   for(let i=0;i<16384;i++){const o=i*4;if(out[i])a[o+3]=0;if(config!==4){const r=a[o],g=a[o+1],b=a[o+2],lum=r*.2126+g*.7152+b*.0722,chroma=Math.max(r,g,b)-Math.min(r,g,b),t=Math.min(1,chroma/35),shine=Math.max(0,(lum-190)/65);a[o]=r*(1-t)+lum*(1.12-.12*shine)*t;a[o+1]=g*(1-t)+lum*(.58+.20*shine)*t;a[o+2]=b*(1-t)+lum*(.46+.27*shine)*t;}}
   x.putImageData(im,0,0);collection.set(config+'/'+id,c);
  }
  // Share one vehicle body; only its native 32px turret cell changes pose.
  const t=document.createElement('canvas');t.width=384;t.height=272;const tx=t.getContext('2d');tx.drawImage(truck,0,0,384,272);this.truckBody066=t;
  this.truckWheels068=[{cx:41.7,cy:55,r:12.8},{cx:83.2,cy:55,r:12.8}].map(w=>{const c=document.createElement('canvas');c.width=c.height=Math.ceil(w.r*8);const q=c.getContext('2d');q.beginPath();q.arc(c.width/2,c.height/2,w.r*4,0,Math.PI*2);q.clip();q.drawImage(t,w.cx*4-w.r*4,w.cy*4-w.r*4,w.r*8,w.r*8,0,0,c.width,c.height);return {...w,image:c};});
  // One alpha-edged HD vascular attachment, with no baked spawner imagery.
  const arteries=document.createElement('canvas');arteries.width=384;arteries.height=640;const ax=arteries.getContext('2d',{willReadFrequently:true});
  ax.drawImage(arteryArt,0,0,384,640);const hd=ax.getImageData(0,0,384,640);for(let yy=0;yy<640;yy++)for(let xx=0;xx<384;xx++)hd.data[(yy*384+xx)*4+3]*=Math.min(1,Math.min(xx,383-xx,yy,639-yy)/8);ax.putImageData(hd,0,0);this.heartArteries066=arteries;
  for(const jaw of this.jawFrames.values()){const jx=jaw.getContext('2d',{willReadFrequently:true}),im=jx.getImageData(0,0,jaw.width,jaw.height),a=im.data;for(let o=0;o<a.length;o+=4){const l=a[o]*.2126+a[o+1]*.7152+a[o+2]*.0722;const red=a[o];a[o]=red*1.13+l*.08;a[o+1]=a[o+1]*.77;a[o+2]=a[o+2]*.68+red*.42;}jx.putImageData(im,0,0);}
  this.statesReady066=true;
 }
 record066(config,id){return this.records066.get(config+'/'+id);}
 matches066(ppu,r,x,y){
  if(!r)return false;const base=ppu.f_bgPatternTable?256:0;let samples=0;
  for(let k=0;k<16;k++){
   if(r.config===2&&[91,92].includes(r.id)&&k<8)continue; // Animated water/rock is not the rising gun.
   const xx=x+k%4*8,yy=y+(k>>2)*8;if(xx<0||xx>=256||yy<0||yy>=240)continue;const j=yy*320+xx+32,id=ppu.bgTileContext[j];samples++;
   if(id!==r.tiles[k])return false;
   // Palette-index flashes can change colours without changing the silhouette.
   let binary=this.binaryHashes066[id];
   if(binary===undefined){
    binary=2166136261;for(const value of ppu.ptTile[base+id].pix)binary=Math.imul(binary^(value?1:0),16777619)>>>0;
    this.binaryHashes066[id]=binary;
   }
   if(binary!==r.binary[k])return false;
  }
  return samples>=4;
 }
 findCells066(ppu,config,ids){
  const result=[],phase=ppu.bgUVContext[32*320+32]||0,px=phase&7,py=phase>>3,records=ids.map(id=>this.record066(config,id)).filter(Boolean);
  // During the climb most tiles match no machine. Bucket by the
  // first visible tile, keeping recipe order and partial edge checks.
  if(config===2||config===14){
   const cache=this.cellBuckets124??=new Map(),key=config+'/'+ids.join();
   let map=cache.get(key);
   if(!map){
    cache.set(key,map=new Map());
    for(const r of records){
    const k=config===2&&(r.id===91||r.id===92)?8:0;
    const id=r.tiles[k]+k*256;
    if(!map.has(id))map.set(id,[]);
    map.get(id).push(r);
    }
   }
   for(let y=-py;y<240;y+=8)for(let x=-px;x<256;x+=8){
    const j=y*320+x+32;
    const normal=map.get(ppu.bgTileContext[j]),lower=config===2&&map.get(2048+ppu.bgTileContext[j+5120]);
    if(x>=0&&y>=0&&!normal&&!lower)continue;
    const list=x<0||y<0||normal&&lower?records:normal||lower;
    for(const r of list){
     const k=(config===2&&(r.id===91||r.id===92)?8:y<0?4:0)+(x<0?1:0);
     if(ppu.bgTileContext[j+(k>>2)*2560+(k&3)*8]!==r.tiles[k])continue;
     if(this.matches066(ppu,r,x,y)){result.push({config,id:r.id,x,y,w:32,h:32});break;}
    }
   }
   return result;
  }
  for(let y=-py;y<240;y+=8)for(let x=-px;x<256;x+=8)for(const r of records){
   // Reject by the first visible native tile before the full 16-tile check.
   const k=(config===2&&[91,92].includes(r.id)?8:y<0?4:0)+(x<0?1:0),j=(y+(k>>2)*8)*320+x+(k%4)*8+32;
   if(ppu.bgTileContext[j]!==r.tiles[k])continue;
   if(this.matches066(ppu,r,x,y)){result.push({config,id:r.id,x,y,w:32,h:32});break;}
  }
  return result;
 }
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  const fade='float fade=pal<1.?paletteFade.x:pal<2.?paletteFade.y:pal<3.?paletteFade.z:paletteFade.w;';source=source.replace(fade,fade+'if(sceneStage==4.&&mode>2.5&&cat>=3.)fade=max(fade,.55);');
  return source.replace('   gl_FragColor=vec4(art,1.);',`if(sceneStage==5.){
    if(cat==3.){vec3 under=texture2D(painting,primaryAt).rgb*globalFade;float a=smoothstep(.018,.075,max(base.r,max(base.g,base.b)));art=mix(under,base,a);}
    if(cat==0.)art=texture2D(painting,primaryAt).rgb*globalFade;
    if(cat==1.)art=texture2D(painting,primaryAt).rgb*globalFade;
   }
   gl_FragColor=vec4(art,1.);`);
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);if(!this.statesReady066||!this.reliefActive)return;
  const base=ppu.f_bgPatternTable?256:0,m=this.worldMeta,hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();
  // Only exact mechanism matching consumes binary hashes. Most stages never
  // request one; avoid allocating 256 temporary pixel arrays every frame.
  // Reset once per build so bank changes and native damage stay immediate.
  this.binaryHashes066=[];
  const shown=this.visible144,protect=i=>shown[ppu.pixrendered[i]&255]===1;
  const clean=(x,y,w,h)=>{for(let yy=Math.max(s.stage===3?0:16,Math.ceil(y));yy<Math.min(240,y+h);yy++)for(let xx=Math.max(0,Math.ceil(x));xx<Math.min(256,x+w);xx++){const i=yy*256+xx;if(protect(i))continue;m[i*4]=255;m[i*4+1]=0;m[i*4+2]=0;}};
  // Scroll-locked arenas only. Match visible nametable rows, never a replay timer.
  const rowIs=(x,y,tiles)=>tiles.every((id,i)=>ppu.bgTileContext[y*320+32+x+8*i]===id);
  const routine140=ppu.nes.cpu.mem[0x2c];
  const arena140=s.stage===3&&origin.y===0;
  const open140=arena140&&rowIs(112,80,[236,237,238,239])&&rowIs(112,144,[0,0,0,0]);
  // Keep the arch while the nametable is being cleared during auto-walk.
  this.cave140=arena140&&(open140||routine140===9||
   (routine140===8&&this.cave140&&this.cavePpu140===ppu));
  this.cavePpu140=ppu;
  const exit=this.cave140?'cave':
   s.stage===5&&origin.x===5120&&rowIs(176,120,[213,220,221,222])&&rowIs(176,160,[105,105,105])?'snow':
   s.stage===7&&origin.x===3584&&rowIs(192,104,[177,177,177,177])?
    (rowIs(192,112,[74,79,79,79])?'hangar-open':'hangar'):null;
  this.stateStats066={exit,stage:s.stage,originalStateOnly:true,wholeSurfaces:true};
  this.liveOverlays066=[];this.liveTruck066=null;this.heart066=null;
  // Use one room painting across the lit floor, including the central
  // reflection. Keep actors and the separate live barrier pass.
  if(s.stage===2&&!boss&&rowIs(128,104,[2])&&rowIs(128,128,[2])){
   clean(96,121,64,17);clean(48,168,160,21);
  }
  if(s.stage===3&&origin.y<240){
   // The intact body is not a set of separately colour-keyed 32px cards.
   clean(0,0,256,240-origin.y);let state=0,match=false;
   const mouth=this.findCells066(ppu,14,[103,105,107]).find(c=>c.x>=80&&c.x<=144&&c.y+origin.y>=16&&c.y+origin.y<=80);if(mouth){state=[103,105,107].indexOf(mouth.id);match=true;}
   const target=this.guardianStates066[state];if(s.image!==target){s.image=target;this.boundPainting=null;}
   this.stateStats066.guardian={state,match,coherentBody:true};
   // The destruction sequence is one full opening. Individual background
   // cells must never expose rectangular cuts of the landscape.
   this.stateStats066.guardian.destroyedCells=[];
  }else if(s.stage===3){
   // The same native supertile covers a 32px span. Preserve per-pixel owners.
   for(let y=0;y<240;y++)for(let xx=0;xx<256;xx+=32){
    let r;
    for(let i=y*256+xx,end=i+32;i<end;i++){
     if(m[i*4+2]<3||protect(i))continue;
     r=this.sourceRecordAt(s,xx,origin.y+y,false);
     if(r?.config!==2||r.id===7||r.id===8||r.id===9)break;
     for(;i<end;i++)if(m[i*4+2]>=3&&!protect(i)){m[i*4]=255;m[i*4+1]=0;m[i*4+2]=0;}
    }
   }
   for(const cell of this.findCells066(ppu,2,[...this.waterfallMachines068.keys()])){clean(cell.x,cell.y,32,32);this.liveOverlays066.push({...cell,image:this.waterfallMachines068.get(cell.id)});}
   this.stateStats066.waterfallMachines=this.liveOverlays066.map(({image,...c})=>c);
  }
  if(s.stage===5){
   const mem=ppu.nes.cpu.mem,policy=this.liveLayerConfigs.get(15);
   // Lookup the source once per aligned 8px tile. Resolve only the live
   // arena patterns encountered in this frame, including palette variants.
   const hashes=[],parts=[],left=Math.floor(origin.x);
   for(let y=16;y<240;y++){
    let tile=-1,arena=false;
    for(let x=0;x<256;x++){
     const i=y*256+x,o=i*4;if(protect(i)&&!(exit==='snow'&&mem[0x2c]===9&&x>=240&&y>=144&&y<184))continue;
     const wx=Math.max(0,Math.min(5375,left+x)),kind=this.snowMaterial066[y*5376+wx];
     if(tile!==(wx>>3)){
      tile=wx>>3;
      arena=exit!=='snow'&&this.sourceRecordAt(s,wx,y,false)?.config===15;
     }
     let part=false;
     if(arena){
      const j=y*320+x+32,id=ppu.bgTileContext[j],attr=ppu.bgAttrContext[j];
      const variants=parts[id]??=[];
      part=variants[attr]??=policy.partKeys.has((hashes[id]??=this.hash(ppu.ptTile[base+id].pix))+'/'+attr);
     }
     m[o]=255;m[o+1]=0;m[o+2]=part?3:kind===2?1:0;
     if(this.environmentData){this.environmentData[o]=kind===2?255:0;this.environmentData[o+1]=kind===2?70:0;}
    }
   }
   for(const cell of this.findCells066(ppu,4,[81,82,83]))this.liveOverlays066.push({...cell,image:this.vents066.get('4/'+cell.id)});
   if(origin.x>=4864){
    const cells=this.findCells066(ppu,15,[...this.ufoFrames070.keys()]);
    for(const cell of cells){clean(cell.x,cell.y,32,32);this.liveOverlays066.push({...cell,image:this.ufoFrames070.get(cell.id),nativeFade070:true});}
    this.stateStats066.ufo={cells:cells.map(({id,x,y})=>({id,x,y})),nativeNametable:true};
   }
   const anchors=this.findCells066(ppu,4,[28,29,30,96,97,98,99,100,101,102]).map(a=>({...a,x:a.id===28||[97,101].includes(a.id)?a.x-32:a.id===29||[98,102].includes(a.id)?a.x-64:a.x,y:[30,97,98,101,102].includes(a.id)?a.y-32:a.y}));
   const native=[];
   for(let slot=0;slot<16;slot++)if(mem[0x528+slot]===18&&mem[0x4b8+slot]>=2){const wrap=mem[0x4d8+slot],sx=mem[0x33e+slot]+(wrap===255?-256:wrap===1?256:0),y=mem[0x324+slot]-32;if(y<16||y>=208)continue;const expected=sx-48,a=anchors.filter(a=>Math.abs(a.x-expected)<=8&&Math.abs(a.y-y)<=1).sort((a,b)=>Math.abs(a.x-expected)-Math.abs(b.x-expected))[0];native.push({x:a?.x??expected,y:a?.y??y,slot,source:a?'native-ram-and-chr':'native-ram',aim:mem[0x5b8+slot]});}
   // Canonical layout fixtures have no active native enemy slots. Their
   // decoded complete vehicle is still valid; real rolling frames use RAM
   // position even while its nametable cells are being rewritten in parts.
   const real=ppu.nes.ppu===ppu;
   const candidates=native.length?native:real?[]:anchors.filter(a=>[2560,3584].some(wx=>Math.abs(origin.x+a.x-wx)<=2)).map(a=>({x:a.x,y:a.y,source:'complete-chr'}));
   for(const a of candidates){
    const {x,y}=a,viewWidth=window.wideBackgroundOnly088?Math.max(256,240*(document.querySelector('.stage-frame').clientWidth/document.querySelector('.stage-frame').clientHeight)):256;
    if(this.liveTruck066||x>=viewWidth||x+96<=Math.min(0,s.dimensions[0]-viewWidth-origin.x))continue;
    let angle=a.aim===10?Math.PI/4:a.aim===11?Math.PI/8:0;
    if(this.matches066(ppu,this.record066(4,100),x,y))angle=Math.PI/4;else if(this.matches066(ppu,this.record066(4,99),x,y))angle=Math.PI/8;else if(this.matches066(ppu,this.record066(4,96),x,y))angle=0;
    const wheels=this.findCells066(ppu,4,[97,98,101,102]).filter(c=>c.x>=x&&c.x<x+96&&c.y>=y+24&&c.y<y+64),destroyed=[];
    for(let q=0;q<6;q++)if(this.matches066(ppu,this.record066(4,108),x+q%3*32,y+Math.floor(q/3)*32))destroyed.push(q);
    const routine=a.slot===undefined?0:mem[0x4b8+a.slot],moving=routine===2||routine===4;
    this.liveTruck066={...a,x,y,w:96,h:68,angle,wheels,destroyed,moving,wheelFrame:mem[0x1a],nativeTemplate:angle===Math.PI/4?100:angle?99:96};clean(x,y,96,68);
   }
   this.stateStats066.truck=this.liveTruck066;this.stateStats066.truckNativeSlots=native;this.stateStats066.pipeSurface='original-metal-pipe';
  }
  if(s.stage===7){
   if(s.image.hangar123){
    for(const vent of [3664,3728])clean(vent-origin.x,208,16,16);
    clean(3768-origin.x,96,40,96);
   }
   const empty=new Uint8Array(256);for(let id=0;id<256;id++)empty[id]=ppu.ptTile[base+id].pix.some(v=>v)?0:1;
   for(let y=16;y<240;y++)for(let xx=0;xx<256;xx++){const i=y*256+xx,j=y*320+xx+32;if(!protect(i)&&empty[ppu.bgTileContext[j]]){m[i*4]=255;m[i*4+1]=0;m[i*4+2]=0;}}
   const cells=this.findCells066(ppu,6,[108,110,114,115]);for(const c of cells)clean(c.x,c.y,32,32);this.stateStats066.spikeRestorations=cells;
  }
  if(s.stage===8){
   // The walkway is one continuous surface beneath the live organs.
   // Never alternate between the intact and damaged cap under a mouth.
   // Each source record spans one world-aligned 8x8 tile.
   for(let y=176;y<224;y+=8)for(let left=0;left<256;){
    const right=Math.min(256,left+8-((origin.x+left)&7));
    const id=this.sourceRecordAt(s,origin.x+left,y,false)?.id;
    const wall=id===60||id>=63&&id<=65;
    const cap=id>=73&&id<=75||id>=105&&id<=112;
    const start=left;left=right;
    if(!wall&&!cap)continue;
    for(let yy=y;yy<y+8;yy++)for(let x=start;x<right;x++){
     const i=yy*256+x;
     if(protect(i))continue;
     const tile=ppu.bgTileContext[yy*320+x+32];
     if(cap||tile===0||tile===2||tile===3||tile===18||tile===19){
      m[i*4]=255;m[i*4+1]=0;m[i*4+2]=0;
     }
    }
   }
   // Retain the native large-head jaw frames elsewhere in stage eight.
   // Both stage-eight CHR configurations use the same closed/open wall mouths.
   for(const config of [7,17])for(const cell of this.findCells066(ppu,config,config===7?[73,74]:[73,74,105,106,107,109,110,111])){
    const source=this.sourceAt(s,origin.x+Math.max(0,cell.x),Math.max(16,cell.y),false),record=source&&this.sourceRecords[source.map.recs[source.index]];if(record?.config!==config)continue;
    clean(cell.x,cell.y,32,32);
    const lower=config===17&&cell.y===176&&cell.id>=109;
    const image=this.smallMouths066.get(config+'/'+(lower?(cell.id===110?73:74):cell.id));
    this.liveOverlays066.push({...cell,image});
   }
   const erased=[];for(const config of [7,17])for(const cell of this.findCells066(ppu,config,config===7?[75]:[75,108,112])){const src=this.sourceAt(s,origin.x+Math.max(0,cell.x),Math.max(16,cell.y),false),r=src&&this.sourceRecords[src.map.recs[src.index]];if(r?.config===config){clean(cell.x,cell.y,32,32);erased.push(cell);}}
   this.stateStats066.wallDestroyed=erased;
   // Native heart frames are four tiles written in top/bottom pairs. They
   // choose two whole poses rather than four unrelated pieces of the painting.
   const x=2720-origin.x,y=80,quadrants=[];
   for(const [q,ids]of [[0,[78,82,86]],[1,[77,81,85]],[2,[80,84,88]],[3,[79,83,87]]]){
    let state=-1;for(const [n,id]of ids.entries())if(this.matches066(ppu,this.record066(17,id),x+q%2*32,y+(q>>1)*32)){state=n;break;}quadrants.push(state);
   }
   // The moving deck below a lower spawner changes independently.
   // Match both rows above it, never infer a pose after destruction.
   for(const left of [x,x+32]){
    if(left<0||left>224)continue;
    const id=rowIs(left,176,[246,76,144,177])&&rowIs(left,184,[133,131,128,162])?110:
     rowIs(left,176,[245,157,148,149])&&rowIs(left,184,[93,173,164,165])?111:0;
    if(!id||this.liveOverlays066.some(c=>c.x===left&&c.y===176))continue;
    clean(left,176,32,32);
    this.liveOverlays066.push({config:17,id,x:left,y:176,w:32,h:32,image:this.smallMouths066.get(id===110?'17/73':'17/74')});
   }
   if(quadrants.some(n=>n>=0)){
    clean(x-32,48,96,160);this.heart066={x,y,w:64,h:64,quadrants,pose:quadrants.find(n=>n===0||n===1)??-1};

   }
   this.stateStats066.heart=this.heart066;this.stateStats066.wallMouths=this.liveOverlays066.map(({image,...r})=>r);
  }
 }
 paintHangarExit110(x,exit,ppu){
  if(this.worldStages[6].image.hangar123){
   const open=exit==='hangar-open';
   if(open)openGate123(x);
   window.hatchAudit112={open,material:'full123'};return;
  }
  const row=112*320+32+192;
  if(exit==='hangar'&&![242,52,56,57].every((id,i)=>ppu.bgTileContext[row+i*8]===id)){
   x.globalAlpha=1;x.imageSmoothingEnabled=false;x.drawImage(raw,192,112,32,64,192,112,32,64);return;
  }
  if(hangar112(this,x,exit==='hangar-open'))return;
  x.translate(192,112);
  const bar=(a,b,w,h,colors,vertical=false)=>{
   const g=x.createLinearGradient(a,b,a+(vertical?w:0),b+(vertical?0:h));
   colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
   x.fillStyle=g;x.fillRect(a,b,w,h);
  };
  const bronze=['#26100d','#bc7341','#ffe0a1','#744126','#271c1b','#120d0d'];
  const steel=['#0d161c','#6b6d66','#292b2c','#12171b','#060606'];
  bar(0,64,32,5,bronze);
  bar(0,0,32,64,['#030708','#080f11','#192225']);
  if(exit==='hangar'){
   for(const d of [0,1]){
    x.save();if(d){x.translate(32,0);x.scale(-1,1)}
    bar(0,0,16,64,['#1b0b08','#943923','#642011','#330f0d'],true);
    for(let k=0;k<8;k++){
     bar(1,k*8,14,1,steel);bar(13,k*8+2,3,3,bronze);
     bar(3,k*8+2,1,4,bronze,true);
    }
    x.restore();
   }
   bar(1,0,30,30,steel);
   for(let y=3;y<29;y+=4)bar(2,y,28,2,bronze);
   x.translate(16,15);
   for(let i=0;i<4;i++){bar(-3,-15,6,10,bronze,true);x.rotate(Math.PI/2)}
   for(const [r,col] of [[10,'#150d0b'],[9,'#b68048'],[8,'#3c2620'],[6,'#190606']]){
    x.fillStyle=col;x.beginPath();x.arc(0,0,r,0,Math.PI*2);x.fill();
   }
   const glow=x.createRadialGradient(-1,-1,0,0,0,6);
   ['#fffaca','#ffb128','#ed4110','#670506'].forEach((c,i)=>glow.addColorStop(i/3,c));
   x.fillStyle=glow;x.beginPath();x.arc(0,0,5.8,0,Math.PI*2);x.fill();
   x.translate(-16,-15);
  }else{
   for(let i=0;i<4;i++)bar(3,53+i*3,26,1.5,steel);
   for(const a of [4,27])bar(a,7,1,39,['#f48c42','#692d15','#0c1518']);
  }
  bar(0,0,3,64,bronze,true);bar(29,0,3,64,bronze,true);bar(0,0,32,3,bronze);
 }
 clipBackground066(ctx,x,y,w,h){
  ctx.beginPath();for(let yy=Math.max(0,Math.floor(y));yy<Math.min(240,y+h);yy++){let start=-1;for(let xx=Math.max(0,Math.floor(x));xx<=Math.min(256,x+w);xx++){const on=xx<Math.min(256,x+w)&&this.worldMeta[(yy*256+xx)*4]===255;if(on&&start<0)start=xx;if(!on&&start>=0){ctx.rect(start*4,yy*4,(xx-start)*4,4);start=-1;}}}ctx.clip();
 }
 draw(...args){
  this.mechanismOverlay066=null;this.mechanismWorldView106=null;this.mechanismGroups106=[];this.mechanismNativePadding106=0;
  const rendered=super.draw(...args);if(!this.statesReady066||!this.reliefActive||!args[7])return rendered;
  if(!this.stateStats066?.exit&&!this.liveOverlays066?.length&&!this.liveTruck066&&!this.heart066)return rendered;
  this.frame066??=document.createElement('canvas');const c=this.frame066;
  const stretchLayer=document.body.dataset.display==='stretch',stretchPad=stretchLayer?512:0;
  this.mechanismNativePadding106=stretchPad;
  const worldLayer=!!(window.wideBackgroundOnly088&&args[2]===4),viewWidth=worldLayer?Math.round(960*document.querySelector('.stage-frame').clientWidth/document.querySelector('.stage-frame').clientHeight):1024+stretchPad*2;
  const originX=this.wholeStats.origin.x,left=worldLayer?Math.max(0,Math.min(originX,this.worldStages[4].dimensions[0]-viewWidth/4)):originX,pad=originX-left;
  if(c.width!==viewWidth||c.height!==960){c.width=viewWidth;c.height=960;}
  const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,c.width,c.height);x.translate(pad*4+stretchPad,0);x.imageSmoothingEnabled=true;
  if(worldLayer)this.mechanismWorldView106={left,width:viewWidth/4,pad,stage:5};
  const ppu=args[1],fade=Math.max(...ppu.imgPalette.map(c=>Math.max(c&255,c>>8&255,c>>16&255)))/255;
  const exit=this.stateStats066?.exit;
  if(exit){
   x.save();x.scale(4,4);x.globalAlpha=fade;
   if(exit==='cave'){
    // Keep the native floor and pedestal around the destroyed passage.
    x.save();x.beginPath();x.moveTo(0,0);x.lineTo(256,0);x.lineTo(256,30);x.lineTo(200,38);x.lineTo(175,45);x.lineTo(150,64);
    x.lineTo(146,81);x.lineTo(139,79);x.lineTo(137,90);x.lineTo(129,87);x.lineTo(121,93);x.lineTo(117,84);x.lineTo(102,69);x.closePath();
    x.clip();x.drawImage(this.guardianCave066,0,0,256,240);x.restore();
    // Recess behind the arch, with a shadowed lip ending at the grass.
    x.beginPath();x.moveTo(103,208);x.lineTo(103,139);
    x.bezierCurveTo(103,115,112,107,128,107);
    x.bezierCurveTo(144,107,153,115,153,139);
    x.lineTo(153,208);x.quadraticCurveTo(128,211,103,208);x.closePath();
    const depth=x.createRadialGradient(128,150,9,128,150,63);
    depth.addColorStop(0,'#010204');depth.addColorStop(.78,'#060a0c');depth.addColorStop(1,'#151c19');
    x.fillStyle=depth;x.fill();x.clip();
    x.strokeStyle='#020405';x.lineWidth=6;x.stroke();
    x.strokeStyle='#353732';x.lineWidth=1.5;x.stroke();
   }else if(exit==='snow'){
    const tunnel=x.createLinearGradient(168,0,187,0);
    ['#829db3','#304b67','#122239','#091729','#192c42','#496380','#abc4d7'].forEach((v,i)=>tunnel.addColorStop([0,.07,.2,.5,.83,.95,1][i],v));
    x.fillStyle=tunnel;x.fillRect(168,128,19,49);
    for(let i=0;i<5;i++){
     x.fillStyle='rgba(164,198,223,'+(.12+i*.09)+')';
     x.fillRect(172-i,169+i*1.6,11+i*2,.9);
    }
    x.fillStyle='#b0cce5';x.fillRect(168,176,19,1);
   }else{
    this.paintHangarExit110(x,exit,ppu);
   }
   x.restore();
  }
  const truck=this.liveTruck066;if(truck){
   x.save();if(!worldLayer&&!stretchLayer)this.clipBackground066(x,truck.x,truck.y,96,68);x.beginPath();x.rect(truck.x*4,truck.y*4,384,272);for(const q of truck.destroyed)x.rect((truck.x+q%3*32)*4,(truck.y+Math.floor(q/3)*32)*4,128,q<3?128:(truck.h-32)*4);x.clip('evenodd');x.globalAlpha=fade;x.drawImage(this.truckBody066,truck.x*4,truck.y*4,384,272);
   for(const [index,w]of this.truckWheels068.entries()){
    const cell=truck.wheels.find(c=>index===0?[97,101].includes(c.id):[98,102].includes(c.id));
    const phase=cell&&[101,102].includes(cell.id)?1:0;
    x.save();x.translate((truck.x+w.cx)*4,(truck.y+w.cy)*4);x.rotate(phase*Math.PI/8);x.drawImage(w.image,-w.image.width/2,-w.image.height/2);x.restore();
   }
   // Three original turret poses: left, down-left, steeper down-left. No
   // independent aiming logic and no changes to projectile spawn positions.
   x.fillStyle='#636f77';x.fillRect((truck.x+29)*4,(truck.y+11.5)*4,45,12);x.fillStyle='#aeb9bd';x.fillRect((truck.x+29)*4,(truck.y+11.5)*4,45,3);
   x.translate((truck.x+29)*4,(truck.y+13)*4);x.rotate(Math.PI-truck.angle);
   const metal=x.createLinearGradient(0,-9,0,9);metal.addColorStop(0,'#e3e5df');metal.addColorStop(.20,'#61707b');metal.addColorStop(.45,'#a9b6bb');metal.addColorStop(.63,'#222c34');metal.addColorStop(1,'#788791');x.fillStyle=metal;x.fillRect(0,-8,96,16);x.fillStyle='#232a2c';x.fillRect(90,-9,8,18);x.strokeStyle='#b8c4c7';x.lineWidth=2;x.strokeRect(88,-9,10,18);x.restore();
  }
  const heart=this.heart066;if(heart){
   if(heart.quadrants.some(n=>n===0||n===1)){x.save();if(!stretchLayer)this.clipBackground066(x,heart.x-32,36,122,172);/* Keep the vascular attachment underneath transparent spawner pixels. A native mouth update must never punch a 32px rectangular hole through the roots. */x.globalAlpha=fade;// Extend only the attachment up to the ceiling. The pulse stays at y=80.
    const arteryX=(heart.x-32)*4;
    x.drawImage(this.heartArteries066,0,0,384,128,arteryX,36*4,384,176);
    x.drawImage(this.heartArteries066,0,128,384,512,arteryX,80*4,384,512);x.restore();}
   const sheet=this.heartSheet066,sw=sheet.width/2,sh=sheet.height/2;
   // Commit each native pulse as one complete pose, including the single
   // VRAM update frame where only its upper half has arrived. Native erased
   // quadrants still disappear at their original individual update frames.
   for(let q=0;q<4;q++){const state=heart.quadrants[q];if(state<0||state===2)continue;const dx=heart.x+q%2*32,dy=heart.y+(q>>1)*32;x.save();if(!stretchLayer)this.clipBackground066(x,dx,dy,32,32);x.globalAlpha=fade;x.drawImage(sheet,heart.pose*sw+q%2*sw/2,(q>>1)*sh/2,sw/2,sh/2,dx*4,dy*4,128,128);x.restore();}
  }
  const attached=cell=>heart&&cell.config===17&&cell.y===48&&(cell.x===heart.x||cell.x===heart.x+32);
  for(const cell of this.liveOverlays066||[]){if(!cell.image)continue;
   if(attached(cell)&&cell.id===109&&heart.quadrants.every(n=>n===2))continue;
   x.save();if(!stretchLayer)this.clipBackground066(x,cell.x,cell.y,32,32);x.globalAlpha=fade;
   if(cell.nativeFade070){
    // Native palette banks 2/3 fade the hull and thrusters independently;
    // global scenery brightness must not keep a vanished Boss visible.
    const r=this.record066(cell.config,cell.id);
    for(let q=0;q<4;q++){const pal=r.palette>>(q*2)&3,colors=ppu.imgPalette.slice(pal*4+1,pal*4+4),ref=r.colors.slice(pal*4+1,pal*4+4),peak=cs=>Math.max(0,...cs.map(c=>Math.max(c&255,c>>8&255,c>>16&255)));x.globalAlpha=Math.min(1,peak(colors)/Math.max(1,peak(ref)));x.drawImage(cell.image,q%2*64,(q>>1)*64,64,64,(cell.x+q%2*16)*4,(cell.y+(q>>1)*16)*4,64,64);}
   }else x.drawImage((cell.config===7||cell.config===17)?membrane112(cell.image):cell.image,cell.x*4,cell.y*4,128,128);x.restore();}
  if(heart&&heart.pose>=0){
   x.save();if(!stretchLayer)this.clipBackground066(x,heart.x-32,36,122,172);
   x.globalAlpha=fade;roots112(this,x,heart);x.restore();
  }
  // The stretch compositor moves complete mechanisms around one anchor.
  // These rectangles are transparent foreground artwork, not terrain.
  const groups=this.mechanismGroups106;
  if(truck)groups.push({kind:'truck',x:truck.x,y:truck.y,w:96,h:68,anchor:truck.x+48});
  // The vascular wall is fixed scenery. Keep its edges on the background grid.
  const ufo=(this.liveOverlays066||[]).filter(cell=>cell.image&&cell.nativeFade070);
  if(ufo.length){const l=Math.min(...ufo.map(c=>c.x)),t=Math.min(...ufo.map(c=>c.y)),r=Math.max(...ufo.map(c=>c.x+32)),b=Math.max(...ufo.map(c=>c.y+32));groups.push({kind:'ufo',x:l,y:t,w:r-l,h:b-t,anchor:this.worldStages[4].dimensions[0]-128-originX});}
  for(const cell of this.liveOverlays066||[])if(cell.config!==7&&cell.config!==17&&cell.image&&!cell.nativeFade070&&!attached(cell)&&!(cell.config===17&&cell.y===176))groups.push({kind:'native-mechanism',x:cell.x,y:cell.y,w:32,h:32,anchor:cell.x+16});
  this.mechanismOverlay066=c;
  if(window.wideBackgroundOnly088||stretchLayer)return rendered;
  const composed=this.composedFrame066??=document.createElement('canvas');composed.width=1024;composed.height=960;const cx=composed.getContext('2d');cx.drawImage(rendered,0,0);cx.drawImage(c,0,0);return composed;
 }
}

// Stage-five pipe couplings are decoration. Hide both native and HD copies;
// stage-three falling rocks share this type number and remain untouched.
class CorrectedSceneActors068 extends CorrectedSceneActors065 {
 resolveEnemy(nes,p,slot,...args){if(nes.cpu.mem[0x30]===4&&slot>=0&&nes.cpu.mem[0x528+slot]===19)return null;return super.resolveEnemy(nes,p,slot,...args);}
 hiddenEntities(nes,hd){const result=new Set(super.hiddenEntities(nes,hd));if(hd&&nes.cpu.mem[0x30]===4)for(let n=0;n<16;n++)if(nes.cpu.mem[0x528+n]===19)result.add(n+10);return result;}
}
