/* Whole-scene paintings are sampled in original JP world coordinates.
 * Live nametable edits retain the existing source-driven HD state artwork.
 * This presentation pass only reads the core. It never changes game RAM.
 */
class WholeCampaignRenderer extends UnifiedStageOneRenderer {
 setupContinuousPass(){} // The complete painting replaces the v016 material pass.
 async init(){
  await super.init();if(!this.gl)return;this.ready=false;
  const root='../art/v018-worlds/';
  const [campaign,records]=await Promise.all(['campaign','source-topology'].map(n=>fetch(root+n+'.json').then(r=>r.json())));
  this.campaign=campaign;this.sourceRecords=records;this.sourceLookup=new Map(records.map((r,i)=>[r.config+'/'+r.id,i]));
  await this.installBaseMechanisms(root);
  this.worldStages=[];
  for(const s of campaign.stages){
   const info={...s,image:await this.load(root+s.art),field:new Uint8Array(await fetch(root+s.registration.name+'-uv.bin').then(r=>r.arrayBuffer()))};
   if(s.stage===7)info.image=await this.load('../art/v019-hangar/stage-7-clean.png');
   info.maps=s.screens.map(p=>this.makeSource(p,s.kind==='vertical'?256:240));
   if(s.boss)info.boss={...s.boss,image:await this.load(root+s.boss.art),field:new Uint8Array(await fetch(root+s.boss.registration.name+'-uv.bin').then(r=>r.arrayBuffer())),map:this.makeSource(s.boss,240)};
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
  const fs=`precision highp float;varying vec2 uv;uniform sampler2D baseImage,stateMap,painting,registration;uniform vec2 origin,referenceSize,fieldSize;uniform vec4 pack;uniform float mode,time,effects,globalFade;uniform vec4 paletteFade;
   vec3 registered(vec2 p,vec2 lo,vec2 hi){
    vec2 fuv=(p/(referenceSize-1.)*(fieldSize-1.)+.5)/fieldSize;vec4 d=texture2D(registration,fuv)*255.;
    vec2 delta=vec2(d.r*256.+d.g,d.b*256.+d.a)/65535.*64.-32.;
    return texture2D(painting,clamp(p+delta,lo+.15,hi-.15)/referenceSize).rgb;
   }
   vec3 rowAt(vec2 p,float row){vec2 lo=vec2(0.,row*240.),hi=lo+vec2(referenceSize.x,240.);return registered(vec2(p.x-row*pack.x+pack.y,row*240.+p.y),lo,hi);}
   vec3 colAt(vec2 p,float col){vec2 lo=vec2(col*256.,0.),hi=lo+vec2(256.,referenceSize.y);return registered(vec2(col*256.+p.x,p.y-col*pack.x+pack.y),lo,hi);}
   void main(){vec2 p=uv*vec2(256.,240.),q=floor(p);vec4 m=texture2D(stateMap,(q+.5)/vec2(256.,240.));vec3 base=texture2D(baseImage,vec2(uv.x,1.-uv.y)).rgb;
    if(m.r<.5){gl_FragColor=vec4(base,1.);return;}
    vec2 world=p+origin;float cat=floor(m.b*255.+.5);vec2 motion=vec2(0.);
    // Motion is restricted to source-proven water/foliage, away from ledges.
    if(effects>.5&&cat==1.)motion=vec2(sin(world.y*.12-time*2.)*.45,sin(world.x*.1+world.y*.06-time*2.4)*.35);
    if(effects>.5&&cat==2.)motion=vec2(sin(world.x*.035+time*1.4)*.22,0.);
    vec3 art;
    if(mode<.5){world+=motion;float row=clamp(floor(world.x/pack.x),0.,pack.z-1.);art=rowAt(world,row);
     float edge=(row+1.)*pack.x,blend=smoothstep(edge-24.,edge+24.,world.x);if(row<pack.z-1.&&world.x>edge-24.)art=mix(art,rowAt(world,row+1.),blend);
     if(row>0.&&world.x<row*pack.x+24.)art=mix(rowAt(world,row-1.),art,smoothstep(row*pack.x-24.,row*pack.x+24.,world.x));
    }else if(mode<1.5){world.y=floor(world.y/240.)*256.+mod(world.y,240.);world+=motion;float col=clamp(floor(world.y/pack.x),0.,pack.z-1.);art=colAt(world,col);
     float edge=(col+1.)*pack.x;if(col<pack.z-1.&&world.y>edge-24.)art=mix(art,colAt(world,col+1.),smoothstep(edge-24.,edge+24.,world.y));
     if(col>0.&&world.y<col*pack.x+24.)art=mix(colAt(world,col-1.),art,smoothstep(col*pack.x-24.,col*pack.x+24.,world.y));
    }else if(mode<2.5){float view=floor(m.g*255.+.5);vec2 lo=vec2(mod(view,3.)*256.,floor(view/3.)*240.);art=registered(lo+vec2(p.x,p.y+8.),lo,lo+vec2(256.,240.));}
    else art=registered(p,vec2(0.),vec2(256.,240.));
    if(effects>.5&&cat==1.)art*=1.+.045*sin(world.y*.35-time*5.)+.02*sin(world.x*.7+world.y*.16-time*3.);
    float pal=floor(m.a*255.+.5);float fade=pal<1.?paletteFade.x:pal<2.?paletteFade.y:pal<3.?paletteFade.z:paletteFade.w;
    // Mechanical parts use their live source-selected HD silhouette. Their
    // black atlas backdrop is transparent over the continuous clean painting.
    art*=min(globalFade,fade);
    if(cat==3.){float a=smoothstep(.018,.065,max(base.r,max(base.g,base.b)));art=mix(art,base,a);}
    gl_FragColor=vec4(art,1.);
   }`;
  const compile=(type,src)=>{const x=gl.createShader(type);gl.shaderSource(x,src);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x};
  const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));this.wholeProgram=program;
  this.wholeQuad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.wholeQuad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);this.wholePosition=gl.getAttribLocation(program,'p');this.parentPosition=gl.getAttribLocation(this.program,'p');
  gl.useProgram(program);this.wholeTextures=[];
  for(let i=0;i<4;i++){const t=gl.createTexture();this.wholeTextures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,i===1?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(program,['baseImage','stateMap','painting','registration'][i]),i);}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.wholeTextures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,960,0,gl.RGBA,gl.UNSIGNED_BYTE,null);this.wholeFBO=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.wholeFBO);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.wholeTextures[0],0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Whole campaign framebuffer unavailable');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 sourceAt(s,x,y,boss,view=0){
  let map,xx,yy;
  if(boss){map=s.boss.map;xx=x;yy=y;}
  else if(s.kind==='rooms'){map=s.maps.find((_,i)=>s.screens[i].view===view);xx=x;yy=y+8;}
  else if(s.kind==='vertical'){const page=Math.floor(y/240);map=s.maps[s.screen_count-1-page];xx=x;yy=y-page*240;}
  else{const page=Math.floor(x/256);map=s.maps[page];xx=x-page*256;yy=y;}
  if(!map||xx<0||xx>=256||yy<0||yy>=map.height)return null;const index=(yy>>3)*32+(xx>>3);return {map,index,xx,yy};
 }
 getOrigin(s,ppu){
  // The adapter skips scanlines above cntFV; row zero can retain last frame's
  // metadata during upward scrolling. Read a stable interior scanline.
  const m=ppu.nes.cpu.mem,phase=ppu.bgUVContext[32*320+32]||0,mod=(a,n)=>(a%n+n)%n;
  if(s.kind==='vertical'){const approx=(s.screen_count-1)*240-m[0x64]*240-m[0x65],y=approx+mod((phase>>3)-approx,8);return {x:0,y:Math.max(0,Math.min((s.screen_count-1)*240,y))};}
  if(s.kind==='rooms')return{x:0,y:0};const approx=m[0x64]*256+m[0x65],x=approx-mod(approx-(phase&7),8);return{x:Math.max(0,Math.min(s.dimensions[0]-256,x)),y:0};
 }
 buildWholeState(ppu,s,boss,origin){
  const pixels=this.worldMeta;pixels.fill(0);const hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set(),dirty=new Set(),tiles=[],views=[];
  const base=ppu.f_bgPatternTable?256:0,hashes=Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix));
  if(s.kind==='rooms'&&!boss){
   const unique=s.screens.filter((p,i,a)=>a.findIndex(q=>q.view===p.view)===i);
   for(let col=0;col<32;col++){let best=0,score=-1;for(const page of unique){const map=s.maps[page.index];let n=0;for(let y=24;y<224;y+=16){const src=((y+8)>>3)*32+col,j=y*320+col*8+32;if(map.ids[src]===ppu.bgTileContext[j]&&map.pals[src]===ppu.bgAttrContext[j])n++;}if(n>score){score=n;best=page.view;}}views[col]=best;}
  }
  let matches=0,total=0;
  // Sample at native tile origins, including partially visible scroll edges.
  const phase=ppu.bgUVContext[32*320+32],px=phase&7,py=phase>>3;
  for(let y=-py;y<240;y+=8)for(let x=-px;x<256;x+=8){const sx=Math.max(0,x),sy=Math.max(0,y),view=views[Math.min(31,sx>>3)]||0,src=this.sourceAt(s,origin.x+sx,origin.y+sy,boss,view);if(!src)continue;
   const {map,index,xx,yy}=src,r=this.sourceRecords[map.recs[index]],j=sy*320+sx+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j],key=boss||s.kind==='rooms'?((yy-16)>>5)+':'+(xx>>5):s.kind==='vertical'?Math.floor((origin.y+sy)/240)+':'+(yy>>5)+':'+(xx>>5):Math.floor((origin.x+sx)/256)+':'+((yy-16)>>5)+':'+(xx>>5);
   const rasterValid=sy>=py;let same=!rasterValid||id===map.ids[index]&&pal===map.pals[index];
   // CHR animation in vegetation/water is environmental, while machine CHR
   // changes select the original animated/damaged HD mechanism states.
   if(same&&r&&rasterValid&&(boss||s.stage===1&&r.config===13&&pal>=8)){
    const k=((yy- (map.height===240?16:0))%32>>3)*4+(xx%32>>3);if(k>=0&&k<16&&hashes[id]!==r.hashes[k])same=false;
   }
   if(r){total++;if(same)matches++;else dirty.add(key);}
   tiles.push({x,y,src,key,view,pal});
  }
  let masterPixels=0,dynamicPixels=0;
  for(const t of tiles){const {x,y,src,key,view,pal}=t,r=this.sourceRecords[src.map.recs[src.index]],dynamic=dirty.has(key);let cat=0;
   const code=this.sourceSurface?.codes;
   for(let dy=0;dy<8;dy++)for(let dx=0;dx<8;dx++){const xx=x+dx,yy=y+dy;if(xx<0||xx>=256||yy<0||yy>=240)continue;const i=yy*256+xx,o=i*4,owner=ppu.pixrendered[i]&255,protectedSprite=owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner);
    const topVoid=!boss&&s.kind!=='vertical'&&s.kind!=='rooms'&&yy<16;
    if(!dynamic&&!protectedSprite&&!topVoid){pixels[o]=255;masterPixels++;}else dynamicPixels++;
    if(r&&pal===12&&(code?.[i]===2||s.stage===3&&r.config===2))cat=1;else if([1,3].includes(s.stage)&&pal===0&&r)cat=2;else cat=0;
    pixels[o+1]=view;pixels[o+2]=cat;pixels[o+3]=pal/4;
   }
  }
  if(s.stage===7)this.hangarState(ppu,s,origin,hidden,hud,hashes);
  this.wholeStats={stage:s.stage,boss,origin,masterPixels,dynamicPixels,dirtyBlocks:dirty.size,sourceMatches:matches,sourceSamples:total,views:[...new Set(views)]};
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
   const src=this.sourceAt(s,origin.x+sx,sy,false);if(!src)continue;
   const j=sy*320+sx+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j],nativePart=(pal===0&&parts.has(id)&&id!==84&&id!==85||pal===4&&[92,93,68,69,84,85].includes(id))&&s.clawHashes.get(id)?.has(hashes[id]),initial=src.map.ids[src.index],ys=s.clawColumns.get((origin.x+sx)>>3),corridor=ys?.some(a=>sy>=a&&sy<a+80),restore=id===initial&&pal===src.map.pals[src.index]||corridor&&erase.has(id);
   if(nativePart){cells++;if(!atlas.tiles.has(hashes[id]+'/'+pal))missing++;}
   if(!nativePart&&!restore)continue;
   for(let dy=0;dy<8;dy++)for(let dx=0;dx<8;dx++){
    const xx=x+dx,yy=y+dy;if(xx<0||xx>=256||yy<16||yy>=240)continue;
    const i=yy*256+xx,o=i*4,owner=ppu.pixrendered[i]&255;
    if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
    // Restore only unchanged neighbours or the native claw's eraser rows.
    this.worldMeta[o]=255;if(nativePart){this.worldMeta[o+2]=3;pixels++;}
   }
  }
  this.hangarStats={livePartPixels:pixels,liveCells:cells,missingCells:missing,sourceFrame:ppu.nes.cpu.mem[0x1a]};
 }
 draw(raw,ppu,stage,time,scroll,effects,surface,terrainHD=true,actorsHD=true){
  const gl=this.gl,s=this.worldStages?.[stage];if(!gl||!s)return raw;const active=terrainHD&&this.wholeFBO;
  for(const [i,t]of [...this.textures.map((t,i)=>[i,t]),[4,this.sourceTexture],[5,this.tileTexture],[6,this.tileColorTexture]]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);}
  gl.bindBuffer(gl.ARRAY_BUFFER,this.wholeQuad);gl.enableVertexAttribArray(this.parentPosition);gl.vertexAttribPointer(this.parentPosition,2,gl.FLOAT,false,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,active?this.wholeFBO:null);
  const result=StageOneMaterialRenderer.prototype.draw.call(this,raw,ppu,stage,time,scroll,effects,surface,terrainHD,actorsHD);if(!active)return result;
  const boss=!!(s.boss&&(ppu.nes.cpu.mem[0x40]&128)),art=boss?s.boss:s,origin=this.getOrigin(s,ppu);this.buildWholeState(ppu,s,boss,origin);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(this.wholeProgram);gl.bindBuffer(gl.ARRAY_BUFFER,this.wholeQuad);gl.enableVertexAttribArray(this.wholePosition);gl.vertexAttribPointer(this.wholePosition,2,gl.FLOAT,false,0,0);
  for(let i=0;i<4;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.wholeTextures[i]);}
  gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,240,0,gl.RGBA,gl.UNSIGNED_BYTE,this.worldMeta);
  if(this.boundPainting!==art){gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,art.image);gl.activeTexture(gl.TEXTURE3);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,art.registration.width,art.registration.height,0,gl.RGBA,gl.UNSIGNED_BYTE,art.field);this.boundPainting=art;}
  const p=this.wholeProgram,u=n=>gl.getUniformLocation(p,n),pack=s.packing;
  gl.uniform2f(u('origin'),origin.x,origin.y);gl.uniform2f(u('referenceSize'),...art.registration.reference);gl.uniform2f(u('fieldSize'),art.registration.width,art.registration.height);
  gl.uniform4f(u('pack'),pack.core||0,pack.overlap||0,pack.rows||pack.columns||1,0);gl.uniform1f(u('mode'),boss?3:s.kind==='rooms'?2:s.kind==='vertical'?1:0);gl.uniform1f(u('time'),time);gl.uniform1f(u('effects'),effects?1:0);
  const peak=colors=>Math.max(...colors.map(c=>Math.max(c&255,c>>8&255,c>>16&255))),ref=s.boss&&boss?this.sourceRecords[this.sourceLookup.get(s.boss.config+'/'+s.boss.supertiles[0])]:this.sourceRecords[this.sourceLookup.get(s.screens[0].config+'/'+s.screens[0].supertiles[0])];
  const fades=[0,1,2,3].map(i=>Math.min(1,peak(ppu.imgPalette.slice(i*4,i*4+4))/Math.max(1,peak(ref.colors.slice(i*4,i*4+4)))));gl.uniform4f(u('paletteFade'),...fades);gl.uniform1f(u('globalFade'),peak(ppu.imgPalette)/255);gl.drawArrays(gl.TRIANGLES,0,6);return this.canvas;
 }
 captureBase(){const gl=this.gl,data=new Uint8Array(1024*960*4);gl.bindFramebuffer(gl.FRAMEBUFFER,this.wholeFBO);gl.readPixels(0,0,1024,960,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const c=document.createElement('canvas');c.width=1024;c.height=960;const cx=c.getContext('2d'),im=cx.createImageData(1024,960);for(let y=0;y<960;y++)im.data.set(data.subarray((959-y)*4096,(960-y)*4096),y*4096);cx.putImageData(im,0,0);return c;}
}
