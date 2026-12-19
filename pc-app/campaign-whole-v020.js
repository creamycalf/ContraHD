/* Whole-scene paintings are sampled in original JP world coordinates.
 * Live nametable edits retain the existing source-driven HD state artwork.
 * This presentation pass only reads the core. It never changes game RAM.
 */
class WholeCampaignRenderer extends UnifiedStageOneRenderer {
 setupContinuousPass(){} // The complete painting replaces the v016 material pass.
 async init(){
  await super.init();if(!this.gl)return;this.ready=false;
  const root='../art/v018-worlds/';
  const [campaign,records,layers]=await Promise.all([...['campaign','source-topology'].map(n=>fetch(root+n+'.json').then(r=>r.json())),fetch('../art/v033-campaign/layers.json').then(r=>r.json())]);
  this.liveLayerPolicy=layers;this.liveLayerConfigs=new Map(Object.entries(layers.configs).map(([key,value])=>[Number(key),{...value,ids:new Set(value.ids),continuousIds:new Set(value.continuousIds),surfaceKeys:new Set(value.surfaceKeys),partKeys:new Set(value.partKeys)}]));
  this.campaign=campaign;this.sourceRecords=records;this.sourceLookup=new Map(records.map((r,i)=>[r.config+'/'+r.id,i]));
  this.waterfallCliffCaps=new Map();for(const r of records)if(r.config===2)r.tiles.forEach((id,k)=>{if(id>=64&&id<=67){const values=this.waterfallCliffCaps.get(id)||new Set();values.add(r.hashes[k]);this.waterfallCliffCaps.set(id,values);}});
  await this.installBaseMechanisms(root);await this.installBaseStateArt();await this.installAuditedFlames();
  this.worldStages=[];
  for(const s of campaign.stages){
   const info={...s,image:await this.load(root+s.art),field:new Uint8Array(await fetch(root+s.registration.name+'-uv.bin').then(r=>r.arrayBuffer()))};info.originalImage=info.image;
   const layer=layers.stages[s.stage];if(layer?.cleanArt)info.image=await this.load('../art/'+layer.cleanArt);
   info.maps=s.screens.map(p=>this.makeSource(p,s.kind==='vertical'?256:240));
   if(s.boss)info.boss={...s.boss,image:await this.load(layer?.bossArt?'../art/'+layer.bossArt:root+s.boss.art),originalImage:await this.load(root+s.boss.art),field:new Uint8Array(await fetch(root+s.boss.registration.name+'-uv.bin').then(r=>r.arrayBuffer())),map:this.makeSource(s.boss,240)};
   this.worldStages.push(info);
  }
  this.worldMeta=new Uint8Array(256*240*4);this.setupWholePass();this.activeStage=-1;this.ready=true;
 }
 async installBaseMechanisms(root){
  const [patches,image]=await Promise.all([fetch(root+'reference/base-patches.json').then(r=>r.json()),this.load(root+'base-mechanisms.png')]);this.baseMechanismKeys=new Set();
  for(const stage of [1,3]){const s=this.stageAtlases[stage],ax=s.tileArt.getContext('2d'),cx=s.tileColors.getContext('2d');
   for(const patch of patches)for(const key of patch.newKeys){if(s.tiles.has(key))continue;const t=patch.tiles.find(t=>t.key===key),slot=s.tiles.size;if(slot>=1024)throw Error('Base mechanism atlas full');s.tiles.set(key,slot);const cell=image.width/4,ch=image.height/4,pad=1/12;
    ax.drawImage(image,(patch.cell%4+pad+t.x/96*(1-2*pad))*cell,(Math.floor(patch.cell/4)+pad+t.y/96*(1-2*pad))*ch,8/96*(1-2*pad)*cell,8/96*(1-2*pad)*ch,slot%32*32,Math.floor(slot/32)*32,32,32);
    const im=cx.createImageData(8,8),colors=patch.referencePalette;for(let i=0;i<64;i++){const c=colors[t.pal+t.pattern[i]];im.data[i*4]=c&255;im.data[i*4+1]=c>>8&255;im.data[i*4+2]=c>>16&255;im.data[i*4+3]=255;}cx.putImageData(im,slot%32*8,Math.floor(slot/32)*8);this.baseMechanismKeys.add(key);
   }
  }
 }
 async installBaseStateArt(){
  const root='../art/v035-audit/',[data,image]=await Promise.all([fetch(root+'frames.json').then(r=>r.json()),this.load(root+'base-states.png')]);this.baseStateKeys=new Set();
  const cw=image.width/data.columns,ch=image.height/data.rows;
  for(const frame of data.frames){
   const c=document.createElement('canvas');c.width=Math.ceil(cw);c.height=Math.ceil(ch);const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(image,frame.cell%data.columns*cw,Math.floor(frame.cell/data.columns)*ch,cw,ch,0,0,c.width,c.height);
   // Isolated low-alpha generation specks must not change a mechanism's scale.
   // Use the largest opaque component only for crop bounds; PNG bytes stay intact.
   const a=cx.getImageData(0,0,c.width,c.height).data,seen=new Uint8Array(c.width*c.height);let best=null;
   for(let i=0;i<seen.length;i++){if(seen[i]||a[i*4+3]<=180)continue;const queue=[i];seen[i]=1;let l=c.width,t=c.height,r=0,b=0;for(let q=0;q<queue.length;q++){const n=queue[q],x=n%c.width,y=Math.floor(n/c.width);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);for(const j of [x?n-1:-1,x<c.width-1?n+1:-1,n-c.width,n+c.width])if(j>=0&&j<seen.length&&!seen[j]&&a[j*4+3]>180){seen[j]=1;queue.push(j);}}if(!best||queue.length>best.n)best={l,t,r,b,n:queue.length};}
   if(!best)throw Error('Missing base mechanism '+frame.name);
   const pose=document.createElement('canvas');pose.width=pose.height=64;const px=pose.getContext('2d');px.drawImage(c,best.l,best.t,best.r-best.l+1,best.b-best.t+1,0,0,64,64);
   for(let k=0;k<4;k++){const key=frame.keys[k];this.baseStateKeys.add(key);for(const config of [1,3,8,9]){const policy=this.liveLayerConfigs.get(config);policy?.surfaceKeys.delete(key);policy?.partKeys.add(key);}
    for(const stage of [1,3]){const s=this.stageAtlases[stage];let slot=s.tiles.get(key);if(slot===undefined){slot=s.tiles.size;if(slot>=1024)throw Error('Base state atlas full');s.tiles.set(key,slot);}const art=s.tileArt.getContext('2d');art.clearRect(slot%32*32,Math.floor(slot/32)*32,32,32);art.drawImage(pose,k%2*32,Math.floor(k/2)*32,32,32,slot%32*32,Math.floor(slot/32)*32,32,32);
     const colors=s.tileColors.getContext('2d'),im=colors.createImageData(8,8);for(let i=0;i<64;i++){const color=frame.colors[frame.pal+frame.patterns[k][i]];im.data[i*4]=color&255;im.data[i*4+1]=color>>8&255;im.data[i*4+2]=color>>16&255;im.data[i*4+3]=255;}colors.putImageData(im,slot%32*8,Math.floor(slot/32)*8);
    }
   }
  }
 }
 makeSource(page,height){
  const w=32,h=height/8,ids=new Uint8Array(w*h),pals=new Uint8Array(w*h),recs=new Int16Array(w*h);recs.fill(-1);
  const top=height===240?2:0;
  for(let ty=top;ty<h;ty++)for(let tx=0;tx<w;tx++){
   const by=(ty-top)>>2,bx=tx>>2,ri=this.sourceLookup.get(page.config+'/'+page.supertiles[by*8+bx]);if(ri===undefined)continue;
   const r=this.sourceRecords[ri],k=(ty-top)%4*4+tx%4,o=ty*w+tx;
   ids[o]=r.tiles[k];pals[o]=(r.palette>>((((ty-top)%4>=2?2:0)+(tx%4>=2?1:0))*2)&3)*4;recs[o]=ri;
  }return {ids,pals,recs,height};
 }
 setupWholePass(){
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
  const compile=(type,src)=>{const x=gl.createShader(type);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));this.wholeProgram=program;
  this.wholeQuad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.wholeQuad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);this.wholePosition=gl.getAttribLocation(program,'p');this.parentPosition=gl.getAttribLocation(this.program,'p');
  gl.useProgram(program);this.wholeTextures=[];
  for(let i=0;i<7;i++){const t=gl.createTexture();this.wholeTextures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,i===1||i===5?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(program,['baseImage','stateMap','painting','registration','originalPainting','baseStateMeta','baseStateAtlas'][i]),i);}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.wholeTextures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,960,0,gl.RGBA,gl.UNSIGNED_BYTE,null);this.wholeFBO=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.wholeFBO);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.wholeTextures[0],0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Whole campaign framebuffer unavailable');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 sourceAt(s,x,y,boss,view=0,out=null){
  let map,xx,yy;
  if(boss){map=s.boss.map;xx=x;yy=y;}
  else if(s.kind==='rooms'){map=s.maps.find((_,i)=>s.screens[i].view===view);xx=x;yy=y+8;}
  else if(s.kind==='vertical'){const page=Math.floor(y/240);map=s.maps[s.screen_count-1-page];xx=x;yy=y-page*240;}
  else{const page=Math.floor(x/256);map=s.maps[page];xx=x-page*256;yy=y;}
  if(!map||xx<0||xx>=256||yy<0||yy>=map.height)return null;const index=(yy>>3)*32+(xx>>3);if(out){out.map=map;out.index=index;out.xx=xx;out.yy=yy;return out;}return {map,index,xx,yy};
 }
 sourceRecordAt(s,x,y,boss,view=0){
  let map,xx,yy;
  if(boss){map=s.boss.map;xx=x;yy=y;}
  else if(s.kind==='rooms'){map=s.maps.find((_,i)=>s.screens[i].view===view);xx=x;yy=y+8;}
  else if(s.kind==='vertical'){const page=Math.floor(y/240);map=s.maps[s.screen_count-1-page];xx=x;yy=y-page*240;}
  else{const page=Math.floor(x/256);map=s.maps[page];xx=x-page*256;yy=y;}
  if(!map||xx<0||xx>=256||yy<0||yy>=map.height)return null;
  return this.sourceRecords[map.recs[(yy>>3)*32+(xx>>3)]];
 }
 getOrigin(s,ppu){
  // The adapter skips scanlines above cntFV; row zero can retain last frame's
  // metadata during upward scrolling. Read a stable interior scanline.
  const m=ppu.nes.cpu.mem,phase=ppu.bgUVContext[32*320+32]||0,mod=(a,n)=>(a%n+n)%n;
  if(s.kind==='vertical'){const approx=(s.screen_count-1)*240-m[0x64]*240-m[0x65],y=approx+mod((phase>>3)-approx,8);// At the top stop the scroll counter may wrap before the last
   // fine-scroll steps are presented. Confirm the live grass tile boundary.
   if(y<=0&&ppu.bgTileContext){
    const tile=j=>ppu.bgTileContext[j*320+64];
    for(let j=201;j<=208;j++)if(tile(j)===1&&tile(j-1)!==1&&tile(j+8)===17)return {x:0,y:208-j};
   }
   return {x:0,y:Math.max(0,Math.min((s.screen_count-1)*240,y))};}
  if(s.kind==='rooms')return{x:0,y:0};const approx=m[0x64]*256+m[0x65],x=approx-mod(approx-(phase&7),8);return{x:Math.max(0,Math.min(s.dimensions[0]-256,x)),y:0};
 }
 // The caller has bound the corresponding 256 x 240 RGBA texture.
 uploadRows145(slot,data){
  const gl=this.gl,texture=this.wholeTextures[slot],cache=this.rows145??=new WeakMap();
  const words=new Uint32Array(data.buffer,data.byteOffset,256*240);
  let previous=cache.get(texture);
  if(!previous){
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,240,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
   cache.set(texture,words.slice());return;
  }
  // Use a single contiguous transfer so scattered changes never cause a burst of GL calls.
  let first=0,last=words.length-1;
  while(first<=last&&words[first]===previous[first])first++;
  if(first>last)return;
  while(words[last]===previous[last])last--;
  const y=first>>>8,end=(last>>>8)+1;
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,256,end-y,gl.RGBA,gl.UNSIGNED_BYTE,data.subarray(y*1024,end*1024));
  previous.set(words.subarray(y*256,end*256),y*256);
 }
 buildWholeState(ppu,s,boss,origin){
  const pixels=this.worldMeta;pixels.fill(0);const hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set(),dirty=new Set(),tiles=[],views=[];const pool=this.wholeTilePool106||(this.wholeTilePool106=[]);let used=0;
  const base=ppu.f_bgPatternTable?256:0,hashes=actors.tileHashes(ppu).slice(base,base+256);
  if(s.kind==='rooms'&&!boss){
   const unique=s.screens.filter((p,i,a)=>a.findIndex(q=>q.view===p.view)===i);
   for(let col=0;col<32;col++){let best=0,score=-1;for(const page of unique){const map=s.maps[page.index];let n=0;for(let y=24;y<224;y+=16){const src=((y+8)>>3)*32+col,j=y*320+col*8+32;if(map.ids[src]===ppu.bgTileContext[j]&&map.pals[src]===ppu.bgAttrContext[j])n++;}if(n>score){score=n;best=page.view;}}views[col]=best;}
  }
  let matches=0,total=0,liveTiles=0,restoredTiles=0;const mattes=new Map();this.layerReferencePalette=null;
  // Tile indices and palette slots repeat across a screen. Refresh only
  // when the actual CHR hash changes, including bank swaps.
  const keyHashes=this.keyHashes148??=new Uint32Array(1024);
  const keys=this.tileKeys148??=new Array(1024);
  // Sample at native tile origins, including partially visible scroll edges.
  const phase=ppu.bgUVContext[32*320+32],px=phase&7,py=phase>>3;
  for(let y=-py;y<240;y+=8)for(let x=-px;x<256;x+=8){const sx=Math.max(0,x),sy=Math.max(0,y),view=views[Math.min(31,sx>>3)]||0,src=this.sourceAt(s,origin.x+sx,origin.y+sy,boss,view,(pool[used]??={src:{}}).src);if(!src)continue;
   const {map,index,xx,yy}=src,r=this.sourceRecords[map.recs[index]],j=sy*320+sx+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j],key=boss||s.kind==='rooms'?((yy-16)>>5)*32+(xx>>5):s.kind==='vertical'?Math.floor((origin.y+sy)/240)*1024+(yy>>5)*32+(xx>>5):Math.floor((origin.x+sx)/256)*1024+((yy-16)>>5)*32+(xx>>5);
   const rasterValid=sy>=py;let same=!rasterValid||id===map.ids[index]&&pal===map.pals[index];
   // CHR animation in vegetation/water is environmental, while machine CHR
   // changes select the original animated/damaged HD mechanism states.
   if(same&&r&&rasterValid&&(boss||s.stage===1&&r.config===13&&pal>=8)){
    const k=((yy- (map.height===240?16:0))%32>>3)*4+(xx%32>>3);if(k>=0&&k<16&&hashes[id]!==r.hashes[k])same=false;
   }
   const policy=r&&this.liveLayerConfigs.get(r.config),slot=id+pal*64;
   if(policy&&(!keys[slot]||keyHashes[slot]!==hashes[id])){
    keyHashes[slot]=hashes[id];keys[slot]=hashes[id]+'/'+pal;
   }
   const tileKey=keys[slot];
   // A mechanism attribute update also recolors adjacent unchanged scenery.
   // Keep that scenery on the registered painting instead of revealing raw
   // native tiles above/below a cannon. Actual CHR/ID edits remain live.
   const sourceK=(((yy-(map.height===240?16:0))%32)>>3)*4+((xx%32)>>3);
   const terrainPalette=s.kind==='horizontal'&&r&&id===map.ids[index]&&pal!==map.pals[index]&&hashes[id]===r.hashes[sourceK]&&!policy?.ids.has(r.id)&&!policy?.partKeys.has(tileKey);
   if(terrainPalette)same=true;
   // Water tiles also occur under the collapsing bridge/cannon records. They
   // are scenery, even when their animation hash is absent from the initial
   // surface set. Do not composite their legacy atlas as a machine part.
   const waterfall=s.stage===3&&r?.config===2&&pal===12&&id>=192&&id<=252;
   // A hatch restoration temporarily shares its metal attribute quadrant
   // with these four canonical cliff-cap tiles. They still reveal scenery.
   const cliffCap=s.stage===3&&r?.config===2&&pal===8&&this.waterfallCliffCaps.get(id)?.has(hashes[id]),scenery=waterfall||cliffCap;
   if(scenery)same=true;
   const originalPart=!!policy?.ids.has(r.id),livePart=!!policy?.partKeys.has(tileKey),layered=(originalPart||livePart)&&!scenery,surface=!!policy?.surfaceKeys.has(tileKey);
   if(r){total++;if(same)matches++;else dirty.add(key);}
   if(layered){if(surface)restoredTiles++;else liveTiles++;}
   // Heart arteries share two records with the small opening pods. Keep the
   // high-ID artery tiles coherent; low-ID pod poses still use the live atlas.
   const artery=r?.config===17&&[0x6a,0x6e].includes(r.id)&&(id>=128||id===0&&pal===12);
   let matte=null,mx=0,my=0;const continuous=!!policy?.continuousIds.has(r.id)||artery,background=policy?.backgroundValues[pal],occupied=layered&&!surface&&ppu.ptTile[base+id].pix.some(value=>value&&!background?.includes(value));
   if(layered&&!surface&&!continuous){mx=x-(xx&31);my=y-((yy-(map.height===240?16:0))&31);const mk=r.config+'/'+mx+'/'+my;matte=mattes.get(mk);if(!matte){matte=this.recessMatte149(ppu,mx,my,base,hashes,policy);mattes.set(mk,matte);}}
   if(continuous&&!this.layerReferencePalette)this.layerReferencePalette=r.colors;
   const t=pool[used++];t.x=x;t.y=y;t.src=src;t.key=key;t.view=view;t.pal=terrainPalette?map.pals[index]:pal;t.id=id;t.same=same;t.policy=policy;t.layered=layered;t.surface=surface;t.matte=matte;t.mx=mx;t.my=my;t.continuous=continuous;t.occupied=occupied;tiles.push(t);
  }
  // A native 32px body cell contains intentional zero/background tiles. They
  // are negative space within one painted surface, not square damage holes.
  // Fill unchanged neighbours only while a real foreground tile in that same
  // native cell survives. Erased cells and changed eraser tiles stay clean.
  this.wholeTileStates106=tiles;
  const aliveBodies=new Set();for(const t of tiles)if(t.continuous&&t.occupied)aliveBodies.add(t.key);
  let masterPixels=0,dynamicPixels=0;
  const baseRoom=s.stage===2||s.stage===4, jungle=s.stage===1||s.stage===3;
  const hasVoid=!boss&&s.kind!=='vertical'&&s.kind!=='rooms';
  // Sprite visibility is constant for each OAM slot during this pass.
  const visible=this.visible144??=new Uint8Array(256);
  for(let owner=0;owner<65;owner++)visible[owner]=!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner);
  for(const t of tiles){const {x,y,src,view,pal,id,policy,layered,surface}=t,r=this.sourceRecords[src.map.recs[src.index]],dynamic=!t.same&&!layered;let cat=0;
   const code=this.sourceSurface?.codes;
   const coherent=t.continuous&&aliveBodies.has(t.key)&&(t.same||t.occupied);
   const baseKey=baseRoom?hashes[id]+'/'+pal:null;
   const baseCell=baseRoom&&this.baseStateKeys?.has(baseKey);
   const baseSlot=baseCell?this.stageAtlases[s.stage-1].tiles.get(baseKey):0;
   const baseCat=jungle&&pal===0&&r?2:0;
   const water=r&&pal===12,falls=water&&s.stage===3&&r.config===2;
   // Plain scenery has constant palette and category, including partial edge tiles.
   if(!water&&!coherent&&!(layered&&!surface)&&!baseCell){
    const x0=Math.max(0,x),width=Math.min(256,x+8)-x0,end=Math.min(240,y+8);
    for(let row=Math.max(0,y);row<end;row++){
     const live=dynamic||(hasVoid&&row<16);
     for(let i=row*256+x0,stop=i+width;i<stop;i++){
      const o=i*4;
      if(live||visible[ppu.pixrendered[i]&255])dynamicPixels++;
      else{pixels[o]=255;masterPixels++;}
      pixels[o+1]=view;pixels[o+2]=baseCat;pixels[o+3]=pal/4;
     }
    }
    continue;
   }
   for(let dy=0;dy<8;dy++)for(let dx=0;dx<8;dx++){const xx=x+dx,yy=y+dy;if(xx<0||xx>=256||yy<0||yy>=240)continue;const i=yy*256+xx,o=i*4,protectedSprite=visible[ppu.pixrendered[i]&255];
    const topVoid=hasVoid&&yy<16;
    if(!dynamic&&!protectedSprite&&!topVoid){pixels[o]=255;masterPixels++;}else dynamicPixels++;
    cat=falls||water&&code?.[i]===2?1:baseCat;
    // A changed native tile never replaces its unchanged 32px neighbours.
    // In clean-plate zones, erasers reveal the same continuous painting;
    // live foreground is composited with its original pixel/palette mask.

    if((coherent||layered&&!surface)&&!protectedSprite&&!topVoid){const j=yy*320+xx+32,v=ppu.ptTile[base+id].pix[ppu.bgUVContext[j]],background=policy.backgroundValues[pal],hole=t.matte?t.matte[(yy-t.my)*32+xx-t.mx]:0;cat=coherent?5:t.continuous?(t.occupied?5:0):hole===2?4:t.occupied?3:0;if(!coherent&&background?.includes(v)&&hole!==2)cat=0;}
    // Compose the complete current mechanism cell. A source-pixel recolor
    // mask would turn its smooth metal back into a native pixel outline.
    if(baseCell&&!protectedSprite&&!topVoid){pixels[o]=255;cat=6;const slot=baseSlot,j=yy*320+xx+32,uv=ppu.bgUVContext[j];this.meta[o]=slot%255+1;this.meta[o+1]=uv&7;this.meta[o+2]=uv>>3;this.meta[o+3]=13+Math.floor(slot/255)*8;}
    if(s.stage===6&&origin.x+xx>=3264&&cat===5&&this.stage6GateMask106&&!this.stage6GateMask106.at(origin.x+xx,yy))cat=0;
    pixels[o+1]=view;pixels[o+2]=cat;pixels[o+3]=pal/4;
   }
  }
  // The native HUD's first sixteen rows have no source records. Sending them
  // through the live-tile atlas repeats unrelated vegetation across the sky.
  // HD HUD is a separate foreground pass: continue the registered painting
  // here, while retaining any genuinely visible native sprite pixels.
  if(s.kind==='horizontal'&&!boss)for(let i=0;i<256*16;i++){
   const owner=ppu.pixrendered[i]&255;
   if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
   const o=i*4;pixels[o]=255;pixels[o+1]=0;pixels[o+2]=0;pixels[o+3]=0;
  }
  if(s.stage===6)this.auditedFireState(ppu,s,origin,hidden,hud,hashes);
  if(s.stage===7)this.hangarState(ppu,s,origin,hidden,hud,hashes);
  this.layerStats={stage:s.stage,liveTiles,restoredTiles};this.wholeStats={stage:s.stage,boss,origin,masterPixels,dynamicPixels,dirtyBlocks:dirty.size,sourceMatches:matches,sourceSamples:total,views:[...new Set(views)]};
 }
 // The flood depends on sixteen native tiles. Reuse it while they are unchanged;
 // rows split by a scroll change, or not on the tile grid, are always recomputed.
 recessMatte149(ppu,bx,by,base,hashes,policy){
  const tile=ppu.bgTileContext,attr=ppu.bgAttrContext,uv=ppu.bgUVContext;let key=by<0?'t'+by:by>208?'b'+by:'',whole=true;
  if(bx>256)key+='r'+bx;
  for(let row=0;row<4&&whole;row++)for(let col=0;col<4;col++){
   const x=bx+col*8,y=by+row*8,y0=Math.max(0,y),y1=Math.min(239,y+7);
   if(y1<y0||x>280){key+='/';continue;}
   if(x< -32){whole=false;break;}
   const a=y0*320+x+32,b=y1*320+x+39;
   if(uv[a]!==(y0-y)*8||uv[b]!==(y1-y)*8+7||tile[a]!==tile[b]||attr[a]!==attr[b]){whole=false;break;}
   key+='/'+hashes[tile[a]]+','+attr[a];
  }
  if(!whole)return this.nativeRecessMatte(ppu,bx,by,base,hashes,policy);
  const all=this.recessCache149??=new WeakMap();let cache=all.get(policy);if(!cache)all.set(policy,cache=new Map());
  let matte=cache.get(key);
  if(!matte){matte=this.nativeRecessMatte(ppu,bx,by,base,hashes,policy);if(cache.size>=512)cache.clear();cache.set(key,matte);}
  return matte;
 }
 // Flood only the native mask of a mechanism. Dark pixels enclosed by its
 // original frame are solid recesses; exterior black remains transparent.
 // This has no visual clock and never changes the PPU or game state.
 nativeRecessMatte(ppu,bx,by,base,hashes,policy){
  const matte=new Uint8Array(1024),outside=new Uint8Array(1024),queue=[];
  for(let y=0;y<32;y++)for(let x=0;x<32;x++){const xx=bx+x,yy=by+y;if(xx< -32||xx>=288||yy<0||yy>=240)continue;const j=yy*320+xx+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j],v=ppu.ptTile[base+id].pix[ppu.bgUVContext[j]];if(v&&!policy.surfaceKeys.has(hashes[id]+'/'+pal)&&!policy.backgroundValues[pal]?.includes(v))matte[y*32+x]=1;}
  const add=i=>{if(i>=0&&i<1024&&!matte[i]&&!outside[i]){outside[i]=1;queue.push(i);}};
  for(let i=0;i<32;i++){add(i);add(992+i);add(i*32);add(i*32+31);}
  for(let q=0;q<queue.length;q++){const i=queue[q],x=i&31;if(x)add(i-1);if(x<31)add(i+1);add(i-32);add(i+32);}
  for(let i=0;i<1024;i++)if(!matte[i]&&!outside[i])matte[i]=2;return matte;
 }
 // Stage seven claws are nametable mechanisms, not OAM actors. Observe the
 // original tile/CHR/palette at every pixel; never advance a visual timer.
 hangarState(ppu,s,origin,hidden,hud,hashes){
  const parts=new Set([92,93,68,69,84,85,206,207,222,223,238,239]),moving=new Set([206,207,222,223,238,239]),erase=new Set([0,71,72,87,88]);
  if(!s.clawColumns){s.clawColumns=new Map();for(let x=0;x<s.dimensions[0];x+=8)for(let y=16;y<240;y+=8){const src=this.sourceAt(s,x,y,false);if(!src||!moving.has(src.map.ids[src.index])||src.map.pals[src.index]!==0)continue;const key=x>>3,a=s.clawColumns.get(key)||[];a.push(y);s.clawColumns.set(key,a);}}
  if(!s.clawHashes){s.clawHashes=new Map();for(const r of this.sourceRecords.filter(r=>r.config===6))r.tiles.forEach((id,k)=>{if(parts.has(id)){const hs=s.clawHashes.get(id)||new Set();hs.add(r.hashes[k]);s.clawHashes.set(id,hs);}});}
  const atlas=this.stageAtlases[6],phase=ppu.bgUVContext[32*320+32],px=phase&7,py=phase>>3;let cells=0,missing=0,pixels=0;
  for(let y=-py;y<240;y+=8)for(let x=-px;x<256;x+=8){
   const sx=Math.max(0,x),sy=Math.max(16,y);if(y+8<=16)continue;
   const src=this.sourceAt(s,origin.x+sx,sy,false,0,this.hangarSample148??={});if(!src)continue;
   const j=sy*320+sx+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j],nativePart=(pal===0&&parts.has(id)&&id!==84&&id!==85||pal===4&&[92,93,68,69,84,85].includes(id))&&s.clawHashes.get(id)?.has(hashes[id]),initial=src.map.ids[src.index],ys=s.clawColumns.get((origin.x+sx)>>3),corridor=ys?.some(a=>sy>=a&&sy<a+80),restore=id===initial&&pal===src.map.pals[src.index]||corridor&&erase.has(id);
   if(nativePart){cells++;if(!atlas.tiles.has(hashes[id]+'/'+pal))missing++;}
   if(!nativePart&&!restore)continue;
   for(let dy=0;dy<8;dy++)for(let dx=0;dx<8;dx++){
    const xx=x+dx,yy=y+dy;if(xx<0||xx>=256||yy<16||yy>=240)continue;
    const i=yy*256+xx,o=i*4,owner=ppu.pixrendered[i]&255;
    if(this.visible144[owner])continue;
    // Restore only unchanged neighbours or the native claw's eraser rows.
    this.worldMeta[o]=255;if(nativePart){this.worldMeta[o+2]=3;pixels++;}
   }
  }
  this.hangarStats={livePartPixels:pixels,liveCells:cells,missingCells:missing,sourceFrame:ppu.nes.cpu.mem[0x1a]};
 }
 async installAuditedFlames(){
  const root='../art/v020-audit/',[records,image]=await Promise.all([fetch(root+'reference/flame-tiles.json').then(r=>r.json()),this.load(root+'energy-flame.png')]);
  const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(image,0,0);const a=cx.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=-1,b=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>180){l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);}if(r<l)throw Error('Missing flame alpha');
  const vertical=document.createElement('canvas');vertical.width=64;vertical.height=256;vertical.getContext('2d').drawImage(image,l,t,r-l+1,b-t+1,0,0,64,256);const horizontal=document.createElement('canvas');horizontal.width=256;horizontal.height=64;const hx=horizontal.getContext('2d');hx.translate(256,0);hx.rotate(Math.PI/2);hx.drawImage(vertical,0,0);
  const locations={12:[224,0],28:[224,32],14:[96,0],30:[96,32],26:[0,0],27:[0,32],13:[0,0],29:[0,32],15:[224,0],31:[224,32]},s=this.stageAtlases[5],ax=s.tileArt.getContext('2d'),colors=s.tileColors.getContext('2d');this.flameKeys=new Set();
  for(const v of records){let slot=s.tiles.get(v.key);if(slot===undefined){slot=s.tiles.size;if(slot>=1024)throw Error('Flame atlas full');s.tiles.set(v.key,slot);}this.flameKeys.add(v.key);const x=slot%32*32,y=Math.floor(slot/32)*32;ax.fillStyle='#000';ax.fillRect(x,y,32,32);if(v.id>=20&&v.id<=25){const yy=v.id>=24?0:v.id>=22?96:224;ax.drawImage(vertical,v.id%2*32,yy,32,32,x,y,32,32);}else{const p=locations[v.id];ax.drawImage(horizontal,p[0],p[1],32,32,x,y,32,32);}const im=colors.createImageData(8,8);for(let i=0;i<64;i++){const c=v.palette[v.pal+v.pattern[i]];im.data[i*4]=c&255;im.data[i*4+1]=c>>8&255;im.data[i*4+2]=c>>16&255;im.data[i*4+3]=255;}colors.putImageData(im,slot%32*8,Math.floor(slot/32)*8);}
 }
 metadata(ppu,stage){
  super.metadata(ppu,stage);if(this.wholeFBO)return;
  if([1,3].includes(stage)&&this.baseStateKeys){const base=ppu.f_bgPatternTable?256:0,hashes=actors.tileHashes(ppu).slice(base,base+256),s=this.stageAtlases[stage];for(let y=16;y<240;y++)for(let x=0;x<256;x++){const j=y*320+x+32,key=hashes[ppu.bgTileContext[j]]+'/'+ppu.bgAttrContext[j],o=(y*256+x)*4;if(!this.baseStateKeys.has(key)||this.meta[o+3]===255)continue;const slot=s.tiles.get(key);this.meta[o]=slot%255+1;this.meta[o+1]=ppu.bgUVContext[j]&7;this.meta[o+2]=ppu.bgUVContext[j]>>3;this.meta[o+3]=13+Math.floor(slot/255)*8;}}
  if(stage!==5||!this.flameKeys)return;const base=ppu.f_bgPatternTable?256:0,hashes=actors.tileHashes(ppu).slice(base,base+256),s=this.stageAtlases[5];
  for(let y=16;y<240;y++)for(let x=0;x<256;x++){const j=y*320+x+32,key=hashes[ppu.bgTileContext[j]]+'/'+ppu.bgAttrContext[j],o=(y*256+x)*4;if(!this.flameKeys.has(key)||this.meta[o+3]===255)continue;const slot=s.tiles.get(key);this.meta[o]=slot%255+1;this.meta[o+1]=ppu.bgUVContext[j]&7;this.meta[o+2]=ppu.bgUVContext[j]>>3;this.meta[o+3]=13+Math.floor(slot/255)*8;}
 }
 auditedFireState(ppu,s,origin,hidden,hud,hashes){
  // CHR banks may change. Recompute four palette flags only when a tile
  // hash changes, and retain the same lookup for the next frame.
  const flames=this.fireFlags126??=new Uint8Array(1024),seen=this.fireHashes126??=[];
  for(let id=0;id<256;id++){
   if(seen[id]===hashes[id]&&id in seen)continue;
   seen[id]=hashes[id];
   for(let pal=0;pal<4;pal++)flames[id+pal*256]=this.flameKeys.has(hashes[id]+'/'+pal*4)?1:0;
  }
  const sample={};
  let live=0;
  for(let y=16;y<240;y++){
   let src=null,lastCell=-1;
   for(let x=0;x<256;x++){
    const i=y*256+x,o=i*4,j=y*320+x+32,owner=ppu.pixrendered[i]&255;
    if(this.visible144[owner])continue;
    const cell=(origin.x+x)>>3;if(cell!==lastCell){lastCell=cell;src=this.sourceAt(s,origin.x+x,y,false,0,sample);}if(!src)continue;
    const id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j];
    if(flames[id+pal*64]){this.worldMeta[o]=255;this.worldMeta[o+2]=3;live++;}
    else if(id===src.map.ids[src.index]&&pal===src.map.pals[src.index])this.worldMeta[o]=255;
   }
  }this.fireStats={livePixels:live};
 }

 draw(raw,ppu,stage,time,scroll,effects,surface,terrainHD=true,actorsHD=true){
  const gl=this.gl,s=this.worldStages?.[stage];if(!gl||!s)return raw;const active=terrainHD&&this.wholeFBO;
  for(const [i,t]of [...this.textures.map((t,i)=>[i,t]),[4,this.sourceTexture],[5,this.tileTexture],[6,this.tileColorTexture]]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);}
  gl.bindBuffer(gl.ARRAY_BUFFER,this.wholeQuad);gl.enableVertexAttribArray(this.parentPosition);gl.vertexAttribPointer(this.parentPosition,2,gl.FLOAT,false,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,active?this.wholeFBO:null);
  const result=StageOneMaterialRenderer.prototype.draw.call(this,raw,ppu,stage,time,scroll,effects,surface,terrainHD,actorsHD);if(!active)return result;
  const boss=!!(s.boss&&(ppu.nes.cpu.mem[0x40]&128)),art=boss?s.boss:s,origin=this.getOrigin(s,ppu);this.buildWholeState(ppu,s,boss,origin);
  const preparedPainting=this.preloadedPaintings106?.get(art.image),preparedOriginal=this.preloadedPaintings106?.get(art.originalImage||art.image);
  if(this.paintingUploadTexture106){this.wholeTextures[2]=preparedPainting||this.paintingUploadTexture106;this.wholeTextures[4]=preparedOriginal||this.originalUploadTexture106;}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(this.wholeProgram);gl.bindBuffer(gl.ARRAY_BUFFER,this.wholeQuad);gl.enableVertexAttribArray(this.wholePosition);gl.vertexAttribPointer(this.wholePosition,2,gl.FLOAT,false,0,0);
  for(let i=0;i<7;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.wholeTextures[i]);}
  gl.activeTexture(gl.TEXTURE1);this.uploadRows145(1,this.worldMeta);
  gl.activeTexture(gl.TEXTURE5);this.uploadRows145(5,this.meta);
  if(this.boundBaseStateStage!==stage){gl.activeTexture(gl.TEXTURE6);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.stageAtlases[stage].tileArt);this.boundBaseStateStage=stage;}
  // During continuous mobile play the three variants may not be preloaded.
  // Only the mouth changes, all three canvases share the registered atlas.
  const states140=stage===2&&art===s&&this.guardianStates066;
  const previous140=this.guardianBinding140;
  if(states140&&!preparedPainting&&previous140&&previous140.states===states140&&
     previous140.original===art.originalImage&&previous140.image!==art.image&&
     states140.includes(art.image)&&this.boundPainting===null&&
     this.wholeTextures[2]===previous140.texture){
   const src=art.image,dx=Math.floor(src.width*110/768),dy=Math.floor(src.height*94/896);
   const w=Math.ceil(src.width*146/768)-dx,h=Math.ceil(src.height*162/896)-dy;
   const patch=this.mouthPatch140??=document.createElement('canvas');
   if(patch.width!==w||patch.height!==h){patch.width=w;patch.height=h;}
   const ctx=patch.getContext('2d');ctx.clearRect(0,0,w,h);
   ctx.drawImage(src,dx,dy,w,h,0,0,w,h);
   gl.activeTexture(gl.TEXTURE2);
   gl.texSubImage2D(gl.TEXTURE_2D,0,dx,dy,gl.RGBA,gl.UNSIGNED_BYTE,patch);
   this.boundPainting=art;
   this.mouthUpdates140=(this.mouthUpdates140||0)+1;
  }
  this.guardianBinding140=states140&&!preparedPainting&&states140.includes(art.image)?
   {states:states140,image:art.image,texture:this.wholeTextures[2],original:art.originalImage}:null;
  this.rawBound115=this.boundPainting!==art;
  if(this.boundPainting!==art){if(!preparedPainting){gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art.image);}this.rows145?.delete(this.wholeTextures[3]);gl.activeTexture(gl.TEXTURE3);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,art.registration.width,art.registration.height,0,gl.RGBA,gl.UNSIGNED_BYTE,art.field);if(!preparedOriginal){gl.activeTexture(gl.TEXTURE4);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art.originalImage||art.image);}this.boundPainting=art;}
  // Optional presentation-only textures. No effect on earlier renderers.
  if(this.bindWholeExtras)this.bindWholeExtras(ppu,s,boss,origin,art,time,effects,surface);
  const p=this.wholeProgram,u=n=>gl.getUniformLocation(p,n),pack=s.packing;
  gl.uniform2f(u('origin'),origin.x,origin.y);gl.uniform2f(u('referenceSize'),...art.registration.reference);gl.uniform2f(u('fieldSize'),art.registration.width,art.registration.height);
  gl.uniform4f(u('pack'),pack.core||0,pack.overlap||0,pack.rows||pack.columns||1,0);gl.uniform1f(u('mode'),boss?3:s.kind==='rooms'?2:s.kind==='vertical'?1:0);gl.uniform1f(u('time'),time);gl.uniform1f(u('effects'),effects?1:0);
  const peak=colors=>Math.max(...colors.map(c=>Math.max(c&255,c>>8&255,c>>16&255))),ref=s.boss&&boss?this.sourceRecords[this.sourceLookup.get(s.boss.config+'/'+s.boss.supertiles[0])]:this.sourceRecords[this.sourceLookup.get(s.screens[0].config+'/'+s.screens[0].supertiles[0])];
  const fades=[0,1,2,3].map(i=>Math.min(1,peak(ppu.imgPalette.slice(i*4,i*4+4))/Math.max(1,peak(ref.colors.slice(i*4,i*4+4)))));this.sceneTintState095={global:peak(ppu.imgPalette)/255,fade:fades,palette:[]};gl.uniform4f(u('paletteFade'),...fades);gl.uniform1f(u('globalFade'),peak(ppu.imgPalette)/255);
  // A zero-energy reference channel cannot grade painted RGB. Neutral1
  // preserves the artwork; zero would tint a whole native quadrant green/blue.
  const reference=this.layerReferencePalette||ref.colors;
  for(let i=0;i<4;i++){const a=reference.slice(i*4+1,i*4+4),b=ppu.imgPalette.slice(i*4+1,i*4+4),normal=Math.max(.001,peak(b)/Math.max(1,peak(a))),scale=[0,8,16].map(shift=>{const sum=cs=>cs.reduce((v,c)=>v+(c>>shift&255),0);const source=sum(a);return source===0?1:Math.max(0,Math.min(4,sum(b)/Math.max(1,source*normal)));});this.sceneTintState095.palette[i]=scale;gl.uniform3f(u('layerTint'+i),...scale);}
  if(!window.wideBackgroundOnly088){if(this.stretchRaster106)gl.viewport(0,0,this.stretchRaster106.width,this.stretchRaster106.height);gl.drawArrays(gl.TRIANGLES,0,6);}return this.canvas;
 }
 captureBase(){const gl=this.gl,data=new Uint8Array(1024*960*4);gl.bindFramebuffer(gl.FRAMEBUFFER,this.wholeFBO);gl.readPixels(0,0,1024,960,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const c=document.createElement('canvas');c.width=1024;c.height=960;const cx=c.getContext('2d'),im=cx.createImageData(1024,960);for(let y=0;y<960;y++)im.data.set(data.subarray((959-y)*4096,(960-y)*4096),y*4096);cx.putImageData(im,0,0);return c;}
}
