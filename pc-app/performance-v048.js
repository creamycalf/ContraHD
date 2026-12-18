/* Exact v047 shader; start compilation before image loading and defer status
 * queries until resources are ready. No shader quality or native timing change. */
function beginWholeCompile048(){
  const gl=this.gl,vs='attribute vec2 p;varying vec2 uv;void main(){uv=(p+1.)*.5;gl_Position=vec4(p.x,-p.y,0.,1.);}';
  let fs=`precision highp float;varying vec2 uv;uniform sampler2D baseImage,stateMap,painting,registration,originalPainting,baseStateMeta,baseStateAtlas;uniform vec2 origin,referenceSize,fieldSize;uniform vec4 pack;uniform float mode,time,effects,globalFade;uniform vec4 paletteFade;uniform vec3 layerTint0,layerTint1,layerTint2,layerTint3;
   vec3 registered(vec2 p,vec2 lo,vec2 hi,float original){
    // Sample the complete source painting without local displacement. The old
    // TPS ledge field bent straight floors, walls and beams by up to 12 native
    // pixels. Packing/world coordinates still come from the unmodified ROM.
    vec2 at=clamp(p,lo+.15,hi-.15)/referenceSize;return original>.5?texture2D(originalPainting,at).rgb:texture2D(painting,at).rgb;
   }
   vec3 rowAt(vec2 p,float row,float original){vec2 lo=vec2(0.,row*240.),hi=lo+vec2(referenceSize.x,240.);return registered(vec2(p.x-row*pack.x+pack.y,row*240.+p.y),lo,hi,original);}
   vec3 colAt(vec2 p,float col,float original){vec2 lo=vec2(col*256.,0.),hi=lo+vec2(256.,referenceSize.y);return registered(vec2(col*256.+p.x,p.y-col*pack.x+pack.y),lo,hi,original);}
   vec3 verticalAt(vec2 world,float original){float col=clamp(floor(world.y/pack.x),0.,pack.z-1.);vec3 art=colAt(world,col,original);float edge=(col+1.)*pack.x;
    if(col<pack.z-1.&&world.y>edge-24.)art=mix(art,colAt(world,col+1.,original),smoothstep(edge-24.,edge+24.,world.y));
    if(col>0.&&world.y<col*pack.x+24.)art=mix(colAt(world,col-1.,original),art,smoothstep(col*pack.x-24.,col*pack.x+24.,world.y));return art;}
   void main(){vec2 p=uv*vec2(256.,240.),q=floor(p);vec4 m=texture2D(stateMap,(q+.5)/vec2(256.,240.));vec3 base=texture2D(baseImage,vec2(uv.x,1.-uv.y)).rgb;
    if(m.r<.5){gl_FragColor=vec4(base,1.);return;}
    vec2 world=p+origin;float cat=floor(m.b*255.+.5);vec2 motion=vec2(0.);
    // Motion is restricted to source-proven water/foliage, away from ledges.
    if(effects>.5&&cat==1.)motion=vec2(sin(world.y*.12-time*2.)*.65,sin(world.x*.1+world.y*.06-time*2.4)*.45);
    if(effects>.5&&cat==2.)motion=vec2(sin(world.x*.035+time*1.4)*.22,0.);
    vec3 art;float original=cat==5.?1.:0.;
    if(mode<.5){world+=motion;float row=clamp(floor(world.x/pack.x),0.,pack.z-1.);art=rowAt(world,row,original);
     float edge=(row+1.)*pack.x,blend=smoothstep(edge-24.,edge+24.,world.x);if(row<pack.z-1.&&world.x>edge-24.)art=mix(art,rowAt(world,row+1.,original),blend);
     if(row>0.&&world.x<row*pack.x+24.)art=mix(rowAt(world,row-1.,original),art,smoothstep(row*pack.x-24.,row*pack.x+24.,world.x));
    }else if(mode<1.5){float page=floor(world.y/240.),local=mod(world.y,240.);world.y=page*256.+local;world+=motion;art=verticalAt(world,original);
     // ROM pages display 240 rows, while the painted reference stores 256.
     // Join only scenery interiors across the skipped 16 rows. Native foliage,
     // ledges and live mechanisms retain their exact source-selected boundary.
     if(cat==0.||cat==1.){
      if(page>0.&&local<8.)art=mix(verticalAt(world-vec2(0.,16.),0.),art,smoothstep(-8.,8.,local));
      else if(page<pack.z*pack.x/256.-1.&&local>232.)art=mix(art,verticalAt(world+vec2(0.,16.),0.),smoothstep(232.,248.,local));
     }
    }else if(mode<2.5){float view=floor(m.g*255.+.5);vec2 lo=vec2(mod(view,3.)*256.,floor(view/3.)*240.);art=registered(lo+vec2(p.x,p.y+8.),lo,lo+vec2(256.,240.),original);}
    else art=registered(p,vec2(0.),vec2(256.,240.),original);
    if(effects>.5&&cat==1.)art*=1.+.045*sin(world.y*.35-time*5.)+.025*sin(world.x*.18+world.y*.7-time*4.);
    float pal=floor(m.a*255.+.5);float fade=pal<1.?paletteFade.x:pal<2.?paletteFade.y:pal<3.?paletteFade.z:paletteFade.w;
    if(original>.5)art*=pal<1.?layerTint0:pal<2.?layerTint1:pal<3.?layerTint2:layerTint3;
    // Mechanical parts use their live source-selected HD silhouette. Their
    // black atlas backdrop is transparent over the continuous clean painting.
    art*=min(globalFade,fade);
    if(cat==6.){vec4 d=texture2D(baseStateMeta,(q+.5)/vec2(256.,240.))*255.;float slot=floor(d.r+.5)-1.+(floor(floor(d.a+.5)/8.)-1.)*255.;vec2 cell=vec2(mod(slot,32.),floor(slot/32.)),at=floor(d.gb+.5)+fract(p);vec4 detail=texture2D(baseStateAtlas,(cell+clamp(at,vec2(.04),vec2(7.96))/8.)/32.);art=mix(art,detail.rgb*mix(vec3(1.),clamp(layerTint3,vec3(.6),vec3(1.6)),.35)*min(globalFade,fade),detail.a);}
    if(cat==3.){float a=smoothstep(.018,.065,max(base.r,max(base.g,base.b)));art=mix(art,base,a);}
    if(cat==4.)art=base; // Enclosed native recesses are opaque, not cut-outs.
    gl_FragColor=vec4(art,1.);
   }`;
  // Optional isolated preview subclass; the normal game compiles the exact
  // v036 shader above and keeps its existing coordinates and output.
  if(this.decorateWholeFragment)fs=this.decorateWholeFragment(fs);

 const shaders=[gl.VERTEX_SHADER,gl.FRAGMENT_SHADER].map((type,i)=>{const shader=gl.createShader(type);gl.shaderSource(shader,i?fs:vs);gl.compileShader(shader);return shader;});
 const program=gl.createProgram();for(const shader of shaders)gl.attachShader(program,shader);
 const extension=gl.getExtension('KHR_parallel_shader_compile');gl.linkProgram(program);
 return {program,shaders,extension,started:performance.now(),fragment:fs};
}
async function finishWholeCompile048(){
 const gl=this.gl,job=this.pendingWhole048??=beginWholeCompile048.call(this),{program,shaders,extension}=job;
 if(extension)while(!gl.getProgramParameter(program,extension.COMPLETION_STATUS_KHR)){
  if(gl.isContextLost()||performance.now()-job.started>30000)throw Error('Graphics preparation failed');
  await new Promise(resolve=>setTimeout(resolve,8));
 }
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program)||shaders.map(s=>gl.getShaderInfoLog(s)).join('\n'));
 this.wholeProgram=program;
  this.wholeQuad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.wholeQuad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);this.wholePosition=gl.getAttribLocation(program,'p');this.parentPosition=gl.getAttribLocation(this.program,'p');
  gl.useProgram(program);this.wholeTextures=[];
  for(let i=0;i<7;i++){const t=gl.createTexture();this.wholeTextures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,i===1||i===5?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(program,['baseImage','stateMap','painting','registration','originalPainting','baseStateMeta','baseStateAtlas'][i]),i);}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.wholeTextures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,960,0,gl.RGBA,gl.UNSIGNED_BYTE,null);this.wholeFBO=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.wholeFBO);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.wholeTextures[0],0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Whole campaign framebuffer unavailable');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 this.modernCompile={parallel:!!extension,ms:performance.now()-job.started};
 for(const shader of shaders){gl.detachShader(program,shader);gl.deleteShader(shader);}
}
WholeCampaignRenderer.prototype.setupWholePass=finishWholeCompile048;
const originalRefinedInit048=RefinedCampaignRenderer.prototype.init;
RefinedCampaignRenderer.prototype.init=async function(...args){
 if(this.gl)this.pendingWhole048=beginWholeCompile048.call(this);
 return originalRefinedInit048.apply(this,args);
};

class ParallelWorldInit048 extends UnifiedStageOneRenderer {
 async init(){
  await super.init();if(!this.gl)return;this.ready=false;
  const root='../art/v018-worlds/';
  const [campaign,records,layers]=await Promise.all([...['campaign','source-topology'].map(n=>fetch(root+n+'.json').then(r=>r.json())),fetch('../art/v033-campaign/layers.json').then(r=>r.json())]);
  this.liveLayerPolicy=layers;this.liveLayerConfigs=new Map(Object.entries(layers.configs).map(([key,value])=>[Number(key),{...value,ids:new Set(value.ids),continuousIds:new Set(value.continuousIds),surfaceKeys:new Set(value.surfaceKeys),partKeys:new Set(value.partKeys)}]));
  this.campaign=campaign;this.sourceRecords=records;this.sourceLookup=new Map(records.map((r,i)=>[r.config+'/'+r.id,i]));
  this.waterfallCliffCaps=new Map();for(const r of records)if(r.config===2)r.tiles.forEach((id,k)=>{if(id>=64&&id<=67){const values=this.waterfallCliffCaps.get(id)||new Set();values.add(r.hashes[k]);this.waterfallCliffCaps.set(id,values);}});
  await this.installBaseMechanisms(root);await this.installBaseStateArt();await this.installAuditedFlames();
  this.worldStages=await Promise.all(campaign.stages.map(async s=>{
   const [image,field]=await Promise.all([this.load(root+s.art),fetch(root+s.registration.name+'-uv.bin').then(r=>r.arrayBuffer())]);const info={...s,image,field:new Uint8Array(field)};info.originalImage=image;
   const layer=layers.stages[s.stage];if(layer?.cleanArt)info.image=await this.load('../art/'+layer.cleanArt);
   info.maps=s.screens.map(p=>this.makeSource(p,s.kind==='vertical'?256:240));
   if(s.boss)info.boss={...s.boss,image:await this.load(layer?.bossArt?'../art/'+layer.bossArt:root+s.boss.art),originalImage:await this.load(root+s.boss.art),field:new Uint8Array(await fetch(root+s.boss.registration.name+'-uv.bin').then(r=>r.arrayBuffer())),map:this.makeSource(s.boss,240)};
   return info;
  }));
  this.worldMeta=new Uint8Array(256*240*4);await this.setupWholePass();this.activeStage=-1;this.ready=true;
 }
}

WholeCampaignRenderer.prototype.init=ParallelWorldInit048.prototype.init;

// The expensive body repair does nothing outside its source config. Inspect
// every source tile first; never infer absence from screen or actor position.
function hasBodyCorrection048(renderer,s,boss,origin){
 if(s.stage===8)return true;if(s.stage!==1&&s.stage!==3)return false;
 const target=s.stage===1?13:14;
 for(let y=24;y<248;y+=8)for(let x=0;x<264;x+=8){
  const src=renderer.sourceAt(s,origin.x+Math.min(255,x),origin.y+Math.min(239,y),boss);
  if(src&&renderer.sourceRecords[src.map.recs[src.index]]?.config===target)return true;
 }
 return false;
}
class FastCorrections048 extends DetailedCampaignRenderer {
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);if(!this.reliefActive||(!this.detailEnabled&&s.stage!==8))return;
  const m=this.worldMeta,base=ppu.f_bgPatternTable?256:0,hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();
  const correctBody=hasBodyCorrection048(this,s,boss,origin);
  const hashes=correctBody||s.stage===8?Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix)):null;let coherent=0,cavity=0,water=0;
  this.jawCells=[];
  if(s.stage===8&&!boss){
   const records=this.jawRecipes||[],phaseX=origin.x%32;
   for(let y=16;y<224;y+=32)for(let x=-phaseX;x<256;x+=32){
    for(const record of records){let samples=0,match=true;
     for(let k=0;k<16;k++){const xx=x+k%4*8,yy=y+Math.floor(k/4)*8;if(xx<0||xx>=256||yy>=240)continue;const j=yy*320+xx+32,id=ppu.bgTileContext[j],pal=(record.palette>>(((k>>2)>=2?2:0)+((k&3)>=2?1:0))*2&3)*4;
      samples++;if(id!==record.tiles[k]||ppu.bgAttrContext[j]!==pal||hashes[id]!==record.hashes[k]){match=false;break;}}
     if(match&&samples>=8){this.jawCells.push({x,y,id:record.id});break;}
    }
   }
  }
  // Only fortress cavities use distance masks. Clear them once per relevant frame.
  let dead,alive,expected;
  if(correctBody&&s.stage===1){
   const masks=this.damageMasks148??=Array.from({length:3},()=>new Uint8Array(256*240));
   for(const mask of masks)mask.fill(0);
   [dead,alive,expected]=masks;
  }
  if(correctBody)for(const tile of this.wholeTileStates106){
   const {src,id}=tile,r=this.sourceRecords[src.map.recs[src.index]],policy=this.liveLayerConfigs.get(r?.config);if(!r)continue;
   const sx=Math.max(0,tile.x),sy=Math.max(0,tile.y),pal=ppu.bgAttrContext[sy*320+sx+32],k=(((src.yy-(src.map.height===240?16:0))%32)>>3)*4+((src.xx%32)>>3);
   const same=id===src.map.ids[src.index]&&pal===src.map.pals[src.index]&&hashes[id]===r.hashes[k];
   const genericBody=s.stage===3&&r.config===14||s.stage===8&&(policy?.continuousIds.has(r.id)||r.id===105);
   const fortress=s.stage===1&&r.config===13;
   if(!genericBody&&!fortress)continue;
   const damage=fortress&&this.depthStats.enabled&&policy?.continuousIds.has(r.id);
   const blank=damage&&ppu.ptTile[base+id].pix.every(v=>!v||policy.backgroundValues[pal]?.includes(v));
   for(let y=Math.max(24,tile.y);y<Math.min(240,tile.y+8);y++)for(let x=Math.max(0,tile.x);x<Math.min(256,tile.x+8);x++){
    const i=y*256+x,o=i*4,owner=ppu.pixrendered[i]&255;
    if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
    const fx=Math.floor(origin.x+x)-3072,body=genericBody||fortress&&fx>=0&&fx<256&&this.fortSilhouette?.[y*256+fx];
    if(body&&same&&m[o+2]!==3&&m[o+2]!==6){m[o]=255;m[o+2]=5;coherent++;}
    if(damage){expected[i]=1;if(!same&&blank){dead[i]=1;m[o]=255;m[o+2]=0;cavity++;}else if(m[o+2]===5)alive[i]=1;}
   }
  }
  if(cavity){
   const distance=seed=>{const d=new Uint8Array(seed.length);for(let i=0;i<d.length;i++)d[i]=seed[i]?0:16;for(let y=0;y<240;y++)for(let x=0;x<256;x++){const i=y*256+x;d[i]=Math.min(d[i],x?d[i-1]+1:16,y?d[i-256]+1:16);}for(let y=239;y>=0;y--)for(let x=255;x>=0;x--){const i=y*256+x;d[i]=Math.min(d[i],x<255?d[i+1]+1:16,y<239?d[i+256]+1:16);}return d;};
   const dd=distance(dead),da=distance(alive);for(let i=0;i<dead.length;i++)if(expected[i])m[i*4+1]=dead[i]?128-Math.min(16,da[i])*4:alive[i]?128+Math.min(16,dd[i])*4:0;
   this.gl.uniform1f(this.gl.getUniformLocation(this.wholeProgram,'unifiedBossDamage'),1);
  }
  for(const cell of this.jawCells)for(let yy=Math.max(24,cell.y);yy<Math.min(240,cell.y+32);yy++)for(let xx=Math.max(0,cell.x);xx<Math.min(256,cell.x+32);xx++){
   const i=yy*256+xx,o=i*4,owner=ppu.pixrendered[i]&255;if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
   m[o]=255;m[o+2]=0;
  }
  if(s.stage===5&&this.paintAnalysis?.[5]){
   const a=this.paintAnalysis[5],codes=this.sourceSurface?.codes;let corrected=0,maxShift=0;this.snowOffsets??=new Map();
   for(let edge=32;edge<224;edge++){
    const cy=edge-4,edgeAt=x=>[1,3].includes(codes?.[cy*256+x])&&![1,3].includes(codes?.[(cy-1)*256+x]);
    for(let left=0;left<256;left++){
     if(!edgeAt(left))continue;let right=left+1;while(right<256&&edgeAt(right))right++;
     if(right-left<48){left=right-1;continue;}
     const known=[],candidates=[];
     for(let x=left;x<right;x++){
      const wx=Math.floor(origin.x)+x,key=wx+'/'+edge;if(this.snowOffsets.has(key))known.push(this.snowOffsets.get(key));
      const row=Math.min(a.pack.rows-1,Math.floor(wx/a.pack.core)),ax=Math.floor(wx-row*a.pack.core+a.pack.overlap);
      for(let y=edge-4;y<Math.min(224,edge+11);y++){const o=((row*240+y)*a.width+ax)*4;if(a.pixels[o]>165&&a.pixels[o+1]>185&&a.pixels[o+2]>195){candidates.push(Math.max(0,Math.min(8,y-edge)));break;}}
     }
     const values=(known.length?known:candidates).sort((a,b)=>a-b),shift=candidates.length>=(right-left)*.65&&values.length?values[Math.floor(values.length/2)]:0;
     for(let x=left;x<right;x++){
      this.snowOffsets.set((Math.floor(origin.x)+x)+'/'+edge,shift);
      for(let y=edge;y<224;y++){
       const o=(y*256+x)*4;if(m[o]!==255||m[o+2]>=3)continue;
       const t=Math.max(0,Math.min(1,(y-edge-8)/28)),offset=shift*(1-t*t*(3-2*t));
       m[o+1]=offset>.125?128+Math.round(offset*4):0;if(offset>.125)corrected++;
      }
     }maxShift=Math.max(maxShift,shift);left=right-1;
    }
   }this.groundStats={staticSnowRegistration:true,rigidPlatformSegments:true,shiftedPixels:corrected,maxSourceShift:maxShift,actorOffset:0,nativeCollisionEdge:true};
  }
  if(s.stage===3&&!boss&&this.waterField&&this.environmentActive){
   const {field,foam,height}=this.waterField,d=this.environmentData,codes=this.sourceSurface?.codes;
   for(let y=0;y<240;y++)for(let x=0;x<256;x++){
    const i=y*256+x,o=i*4,wy=Math.floor(origin.y+y),wi=wy*256+x;
    d[o]=d[o+1]=0;
    if(wy<0||wy>=height||m[o]!==255||m[o+2]>=3||codes?.[i]===1||codes?.[i]===3)continue;
    d[o]=field[wi];d[o+1]=foam[wi];if(d[o])water++;
   }
  }
  this.correctionStats={coherentPixels:coherent,cavityPixels:cavity,waterPixels:water,jawFrames:this.jawCells.map(c=>c.id),coreAliases:this.coreAliases,fullWorldWater:!!this.waterField,environmentUVDisplacement:0,staticSnowMaxShift:s.stage===5?this.groundStats?.maxSourceShift||0:0};
 }

}
CorrectedCampaignRenderer.prototype.buildWholeState=FastCorrections048.prototype.buildWholeState;

class FastErasure048 extends CorrectedCampaignRenderer {
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  if(s.stage===3&&origin.y<192&&this.reliefActive){
   const ids=new Set([0x35,0x36,0x37,0x38,0x39,0x3a,0x3b,0x3c,0x3d,0x3e,0x70,0x71,0x41,0x42,0x43,0x44,0x45,0x46,0x22,0x10,2,3,0x30,0x31,0x32,0x33,0x34,0x6f]);let n=0;
   // Each group of eight pixels shares a source tile. Preserve pixel masks.
   for(let y=24;y<240&&origin.y+y<192;y++){
    for(let x=0;x<256;x+=8){
     const r=this.sourceRecordAt(s,x,origin.y+y,false);
     if(r?.config!==14||!ids.has(r.id))continue;
     for(let o=(y*256+x)*4,end=o+32;o<end;o+=4){
      if(this.worldMeta[o]===255&&this.worldMeta[o+2]===5){this.worldMeta[o+1]=200;n++;}
     }
    }
   }
   this.guardianFinishPixels=n;
  }
  if(s.stage!==8||boss||!this.reliefActive)return;
  const base=ppu.f_bgPatternTable?256:0,m=this.worldMeta,groups=new Map(),hashes=Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix)),blankHash=this.hash(new Uint8Array(64));
  const hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();
  for(const tile of this.wholeTileStates106){
   const {src,id}=tile,r=this.sourceRecords[src.map.recs[src.index]],policy=this.liveLayerConfigs.get(r?.config);
   if(!policy?.continuousIds.has(r?.id))continue;
   const sx=Math.max(0,tile.x),sy=Math.max(24,tile.y);if(sy>=tile.y+8)continue;
   const cx=Math.floor((origin.x+sx)/32),cy=Math.floor((sy-16)/32),key=cx+'/'+cy+'/'+r.id;
   let g=groups.get(key);if(!g){g={pixels:[],nativeForeground:0,erased:0,cx,cy};groups.set(key,g);}
   const pal=ppu.bgAttrContext[Math.max(0,tile.y)*320+sx+32],k=(((src.yy-16)%32)>>3)*4+((src.xx%32)>>3);
   const expected=r.hashes[k]!==blankHash,same=id===src.map.ids[src.index]&&pal===src.map.pals[src.index]&&hashes[id]===r.hashes[k],pattern=ppu.ptTile[base+id].pix;
   for(let y=sy;y<Math.min(240,tile.y+8);y++)for(let x=sx;x<Math.min(256,tile.x+8);x++){
    const i=y*256+x,j=y*320+x+32,actual=pattern[ppu.bgUVContext[j]];g.pixels.push(i);
    if(expected&&actual&&same)g.nativeForeground++;
    if(expected&&!same&&!actual)g.erased++;
   }
  }
  const groupValues=[...groups.values()],nearCache=new Map();
  const nearby=(cx,cy)=>{const key=cx+'/'+cy;let n=nearCache.get(key);if(!n){n={live:false,erased:false};for(const g of groupValues)if(Math.abs(g.cx-cx)<=2&&Math.abs(g.cy-cy)<=2){n.live ||= !!g.nativeForeground;n.erased ||= !!g.erased;}nearCache.set(key,n);}return n;};
  let cleaned=0,deadCells=0;
  for(const g of groups.values()){
   // Unchanged empty cells must not resurrect a painting after the last
   // actual foreground pixel in its native mechanism cell has disappeared.
   if(g.nativeForeground)continue;
   if(!g.erased){const near=nearby(g.cx,g.cy);if(near.live||!near.erased)continue;}
   deadCells++;
   for(const i of g.pixels){const owner=ppu.pixrendered[i]&255;if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;const o=i*4;if([5,3,4].includes(m[o+2])){m[o]=255;m[o+1]=0;m[o+2]=0;cleaned++;}}
  }
  let releasedNeck=0;
  if(deadCells)for(let y=24;y<240;y++)for(let x=0;x<256;x++){
   const i=y*256+x,o=i*4;if(m[o]!==255||m[o+2]!==5)continue;const src=this.sourceAt(s,origin.x+x,y,false),r=src&&this.sourceRecords[src.map.recs[src.index]];if(r?.config!==7||r.id!==105)continue;
   const cx=Math.floor((origin.x+x)/32),cy=Math.floor((y-16)/32),near=nearby(cx,cy);
   if(near.live||!near.erased)continue;
   if([1,3].includes(this.sourceSurface?.codes?.[i]))continue;
   const j=y*320+x+32,v=ppu.ptTile[base+ppu.bgTileContext[j]].pix[ppu.bgUVContext[j]];
   // Neck 105 remains a native tile-selected shape after the mouth is gone;
   // it must no longer sample the complete painted head, which spills a horn
   // into this neighbouring cell. Retain every actual source foreground pixel.
   m[o+1]=v?201:0;m[o+2]=v?3:0;releasedNeck++;
  }
  this.erasureStats={deadCells,cleanedPixels:cleaned,releasedNeckPixels:releasedNeck,sourceStateOnly:true};
 }

}
RefinedCampaignRenderer.prototype.buildWholeState=FastErasure048.prototype.buildWholeState;

/* Load the same build-time-composed canvas pixels and object graph. No atlas
 * recipe, matching priority, CHR key or runtime source-state rule changes. */
(function(){
 const fallback=UnifiedStageOneRenderer.prototype.init;
 UnifiedStageOneRenderer.prototype.init=async function(...args){
  if(!this.gl)return;
  try{
   const start=performance.now(),root='../art/v048-runtime/',g=await fetch(root+'atlas-state.json').then(r=>r.json());
   if(g.format!==1||!Array.isArray(g.nodes)||!Array.isArray(g.fields)||g.nodes.length>100000)throw Error('Invalid prepared atlas metadata');
   const values=new Array(g.nodes.length);
   await Promise.all(g.nodes.map(async(n,i)=>{
    if(n.type==='canvas'){
     if(!/^canvas-\d+\.webp$/.test(n.name)||n.width>8192||n.height>8192)throw Error('Invalid prepared atlas image');
     const im=await this.load(root+n.name);if(im.width!==n.width||im.height!==n.height)throw Error('Prepared atlas dimensions changed');
     const c=document.createElement('canvas');c.width=n.width;c.height=n.height;c.getContext('2d').drawImage(im,0,0);values[i]=c;
    }else if(n.type==='image')values[i]=await this.load(n.url);
    else if(n.type==='map')values[i]=new Map();else if(n.type==='set')values[i]=new Set();
    else if(n.type==='array')values[i]=[];
    else if(n.type==='object')values[i]={};
    else if(['Uint8Array','Int8Array','Uint16Array','Int16Array','Uint32Array','Int32Array','Float32Array'].includes(n.type))values[i]=new window[n.type](n.items);
    else throw Error('Unsupported prepared atlas node');
   }));
   const get=v=>v&&typeof v==='object'?'$ref'in v?values[v.$ref]:'$undefined'in v?undefined:v:v;
   for(let i=0;i<g.nodes.length;i++){
    const n=g.nodes[i],v=values[i];if(n.type==='map')for(const[k,a]of n.items)v.set(get(k),get(a));
    else if(n.type==='set')for(const a of n.items)v.add(get(a));
    else if(n.type==='array')for(const a of n.items)v.push(get(a));
    else if(n.type==='object')for(const[k,a]of n.items){if(['__proto__','constructor','prototype'].includes(k))throw Error('Invalid graph key');v[k]=get(a);}
   }
   const state=get(g.root);if(state.stageAtlases?.length!==8||!(state.recipes instanceof Map))throw Error('Prepared atlas graph incomplete');
   Object.assign(this,state);await setupBakedBase047.call(this);
   const gl=this.gl;
   this.sourceTexture=this.extraTexture(4,'sourceColors',false);this.tileTexture=this.extraTexture(5,'tileAtlas',true);this.tileColorTexture=this.extraTexture(6,'tileColors',false);
   gl.uniform1f(gl.getUniformLocation(this.program,'campaign'),1);gl.uniform2f(gl.getUniformLocation(this.program,'atlasGrid'),16,16);
   this.activeStage=-1;this.ready=true;this.preparedAtlas={format:"lossless-webp",ready:true,ms:performance.now()-start,canvases:g.images.length};
  }catch(error){
   this.runtimeFallback048={error:String(error),previousLoader:true};this.preparedAtlas={ready:false,fallback:true,error:String(error)};
   this.samples=[];await fallback.apply(this,args);
  }
 };
})();
