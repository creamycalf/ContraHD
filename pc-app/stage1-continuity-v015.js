/* Continuous world-space materials inside source-proven terrain regions.
 * Native tiles, palettes, geometry, sprites and mechanisms remain authoritative. */
class UnifiedStageOneRenderer extends StageOneMaterialRenderer {
 constructor(){super();this.semantic=new Uint8Array(256*240*4);this.groundIds=new Set([0,4,7,8,9,10,11,0x15,0x16,0x17,0x18,0x19,0x1f,0x34,0x39,0x51,0x68,0x69,0x6a,0x6b]);this.forestIds=new Set([0x1c,0x1d,0x1e,0x24,0x25,0x28,0x2c,0x2d,0x38,0x50,0x52,0x58,0x5d,0x66,0x67]);this.mountainIds=new Set([0x20,0x21,0x22,0x23,0x26,0x27,0x2a,0x2b,0x2e,0x2f,0x54,0x55,0x56,0x57]);}
 category(r,pal){if(!r.legacy)return 0;const terrain=this.groundIds.has(r.id),forest=this.forestIds.has(r.id),mountain=this.mountainIds.has(r.id),mixed=r.id===0x4f;if(!terrain&&!forest&&!mountain&&!mixed)return 0;if(pal===4&&(terrain||mixed))return 1;if(pal===8&&mountain)return 4;if(pal===0&&forest)return 2;if(pal===0&&terrain)return 3;return 0;}
 async init(){
  await super.init();if(!this.gl)return;this.ready=false;
  const base='../art/v015-continuity/',names=['rock','forest','grass','mountain','wall-guns','fixed-guns'];this.continuousArt=await Promise.all(names.map(n=>this.load(base+n+'.png')));
  const pages=await fetch('../art/v010-complete/reference/block-pages.json').then(r=>r.json()),s=this.stageAtlases[0];this.fixedGunSlots=new Set();this.fixedGunIds=new Set();
  for(const name of ['wall-guns','fixed-guns']){const page=pages.find(p=>p.name===name),image=this.continuousArt[names.indexOf(name)];for(const source of page.records)for(const list of s.recipes.values())for(const r of list){if(!r.legacy||r.id!==source.id)continue;const pad=page.padding,cell=source.cell;s.art.getContext('2d').drawImage(image,(cell%4+pad)*image.width/4,(Math.floor(cell/4)+pad)*image.height/4,(1-2*pad)*image.width/4,(1-2*pad)*image.height/4,r.slot%16*128,Math.floor(r.slot/16)*128,128,128);if(r.kind===3){this.fixedGunSlots.add(r.slot);this.fixedGunIds.add(r.id);}}}
  // Update native 8px edge/damage fragments from the same newly painted gun states.
  const seen=new Set(),cx=s.tileArt.getContext('2d');for(const list of s.recipes.values())for(const r of list)for(let row=0;row<4;row++)for(let col=0;col<4;col++){const k=row*4+col,pal=(r.palette>>(((row>=2?2:0)+(col>=2?1:0))*2)&3)*4,key=r.hashes[k]+'/'+pal,slot=s.tiles.get(key);if(slot===undefined||seen.has(key))continue;seen.add(key);cx.drawImage(s.art,r.slot%16*128+col*32,Math.floor(r.slot/16)*128+row*32,32,32,slot%32*32,Math.floor(slot/32)*32,32,32);}
  this.semanticTiles=new Map();this.slotRecipes=new Map();this.categoryPalette=[];const blankHash=this.hash(new Uint8Array(64));for(const list of s.recipes.values())for(const r of list){this.slotRecipes.set(r.slot,r);this.categoryPalette[r.slot]=[0,4,8,12].map(p=>this.category(r,p));if(!r.legacy)continue;for(let row=0;row<4;row++)for(let col=0;col<4;col++){const k=row*4+col,pal=(r.palette>>(((row>=2?2:0)+(col>=2?1:0))*2)&3)*4,cat=this.categoryPalette[r.slot][pal/4];if(!cat)continue;for(const hash of r.hashVariants?.[k]||[r.hashes[k]])if(hash!==blankHash)this.semanticTiles.set(hash+'/'+pal,cat);}}
  this.setupContinuousPass();this.activeStage=-1;this.ready=true;
 }
 setupContinuousPass(){
  this.continuousCanvas=this.canvas;const gl=this.gl;this.continuousGL=gl;
  const vs='attribute vec2 p;varying vec2 uv;void main(){uv=(p+1.)*.5;gl_Position=vec4(p.x,-p.y,0.,1.);}';
  const fs=`precision highp float;varying vec2 uv;uniform sampler2D baseImage,semantic,rock,forest,grass,mountain;uniform vec2 scroll;uniform float time,effects;uniform vec4 fade;
   vec2 repeatUV(vec2 v){return 1.-abs(mod(v,2.)-1.);}
   void main(){vec2 p=uv*vec2(256.,240.),q=floor(p);vec3 source=texture2D(baseImage,vec2(uv.x,1.-uv.y)).rgb;vec4 m=texture2D(semantic,(q+.5)/vec2(256.,240.));float cat=floor(m.r*255.+.5);vec3 result=source;
    if(cat>.5){float wx=p.x+scroll.x,wy=p.y+scroll.y,depth=m.g*255.+fract(p.y);vec3 art;
     if(cat<1.5)art=texture2D(rock,repeatUV(vec2(wx/256.,wy/256.))).rgb*fade.x;
     else if(cat<2.5){float v=clamp(depth/192.,.001,.999),wind=sin(wx*.036+time*1.5)*.6*pow(1.-v,2.)*effects;art=texture2D(forest,vec2(repeatUV(vec2((wx+wind)/384.,0.)).x,v)).rgb*fade.y;}
     else if(cat<3.5)art=texture2D(grass,vec2(repeatUV(vec2(wx/128.,0.)).x,clamp(depth/28.,.001,.999))).rgb*fade.z;
     else art=texture2D(mountain,repeatUV(vec2(wx/192.,wy/128.))).rgb*fade.w;
     // External source silhouettes retain the existing HD contour. Interior
     // shading is entirely continuous, so block lighting cannot form squares.
     float silhouette=smoothstep(.008,.045,max(source.r,max(source.g,source.b))),mask=m.b>.5?silhouette:1.;
     if(cat>3.5)mask=silhouette;
     result=mix(source,art,mask);
    }gl_FragColor=vec4(result,1.);
   }`;
  const compile=(type,src)=>{const shader=gl.createShader(type);gl.shaderSource(shader,src);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));return shader};
  const program=gl.createProgram();gl.attachShader(program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));this.continuousProgram=program;gl.useProgram(program);
  const b=gl.createBuffer();this.continuousQuad=b;gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(program,'p');this.continuousPosition=loc;this.basePosition=gl.getAttribLocation(this.program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  this.continuousTextures=[];for(let i=0;i<6;i++){const t=gl.createTexture();this.continuousTextures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,i===1?gl.NEAREST:gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(program,['baseImage','semantic','rock','forest','grass','mountain'][i]),i);if(i>=2)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,this.continuousArt[i-2]);}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.continuousTextures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,960,0,gl.RGBA,gl.UNSIGNED_BYTE,null);this.continuousFBO=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.continuousFBO);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.continuousTextures[0],0);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Continuous map framebuffer unavailable');gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 metadata(ppu,stage){
  const key=[ppu.presentationRevision,stage,ppu.f_bgPatternTable,...ppu.imgPalette].join('/');if(this.materialPPU===ppu&&this.materialKey===key)return;
  super.metadata(ppu,stage);this.materialPPU=ppu;this.materialKey=key;this.semanticKey=null;
 }
 buildSemantic(ppu){
  if(this.semanticPPU===ppu&&this.semanticKey===this.materialKey)return;this.semanticPPU=ppu;this.semanticKey=this.materialKey;
  const m=this.semantic;m.fill(0);const cat=new Uint8Array(256*240),forestVolume=new Uint8Array(256*240),base=ppu.f_bgPatternTable?256:0,hashes=Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix));
  const lut=new Uint8Array(1024);for(let id=0;id<256;id++)for(let pal=0;pal<4;pal++)lut[pal*256+id]=this.semanticTiles.get(hashes[id]+'/'+pal*4)||0;
  for(let y=0;y<240;y++)for(let x=0;x<256;x++){const j=y*320+x+32;cat[y*256+x]=lut[ppu.bgTileContext[j]+ppu.bgAttrContext[j]*64];}
  for(const b of this.blocksDrawn){const categories=this.categoryPalette[b.slot];if(!categories)continue;for(let v=0;v<32;v++)for(let u=Math.max(0,-b.x);u<Math.min(32,256-b.x);u++){const x=b.x+u,y=b.y+v;if(y>=240)continue;const i=y*256+x,pal=ppu.bgAttrContext[y*320+x+32],c=categories[pal/4];if(c){cat[i]=c;if(c===2)forestVolume[i]=1;}else if(!(pal===0&&cat[i]===2))cat[i]=0;}}
  // Native sprite priority and unmapped/empty source areas remain protected.
  const hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();
  for(let i=0;i<cat.length;i++){const sprite=ppu.pixrendered[i]&255,protectedSprite=this.meta[i*4+3]===255&&!hidden.has(ppu.entityOwners?.[sprite])&&!hud.has(sprite);if(protectedSprite||!this.meta[i*4]&&!forestVolume[i])cat[i]=0;}
  this.continuousPixels=[0,0,0,0,0];for(let x=0;x<256;x++){let forestTop=-1,grassTop=-1;for(let y=0;y<240;y++){const i=y*256+x,c=cat[i];if(c===2&&forestTop<0)forestTop=y;if(c!==3)grassTop=-1;else if(grassTop<0)grassTop=y;if(!c)continue;const edge=c===3||x<8||x>=248||y<8||y>=232||!cat[i-8]||!cat[i+8]||!cat[i-2048]||!cat[i+2048];m[i*4]=c;m[i*4+1]=c===2?y-forestTop:c===3?y-grassTop:0;m[i*4+2]=edge?255:0;m[i*4+3]=255;this.continuousPixels[c]++;}}
 }
 captureBase(){
  const gl=this.gl,data=new Uint8Array(1024*960*4);gl.bindFramebuffer(gl.FRAMEBUFFER,this.continuousFBO);gl.readPixels(0,0,1024,960,gl.RGBA,gl.UNSIGNED_BYTE,data);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const c=document.createElement('canvas');c.width=1024;c.height=960;const cx=c.getContext('2d'),im=cx.createImageData(1024,960);for(let y=0;y<960;y++)im.data.set(data.subarray((959-y)*4096,(960-y)*4096),y*4096);cx.putImageData(im,0,0);return c;
 }
 draw(raw,ppu,stage,time,scroll,effects,surface,terrainHD=true,actorsHD=true){
  const gl=this.gl,active=stage===0&&terrainHD&&this.continuousFBO;if(this.continuousGL){for(const [i,t]of [...this.textures.map((t,i)=>[i,t]),[4,this.sourceTexture],[5,this.tileTexture],[6,this.tileColorTexture]]){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);}gl.bindBuffer(gl.ARRAY_BUFFER,this.continuousQuad);gl.enableVertexAttribArray(this.basePosition);gl.vertexAttribPointer(this.basePosition,2,gl.FLOAT,false,0,0);gl.bindFramebuffer(gl.FRAMEBUFFER,active?this.continuousFBO:null);}
  const base=super.draw(raw,ppu,stage,time,scroll,effects,surface,terrainHD,actorsHD);if(!active)return base;this.buildSemantic(ppu);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
  const p=this.continuousProgram;gl.useProgram(p);gl.enableVertexAttribArray(this.continuousPosition);gl.vertexAttribPointer(this.continuousPosition,2,gl.FLOAT,false,0,0);for(let i=0;i<6;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,this.continuousTextures[i]);}gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,240,0,gl.RGBA,gl.UNSIGNED_BYTE,this.semantic);
  const lum=c=>(c&255)*.2126+(c>>8&255)*.7152+(c>>16&255)*.0722,peak=pal=>Math.max(...ppu.imgPalette.slice(pal,pal+4).map(lum)),f=(pal,original)=>Math.min(1,peak(pal)/original);gl.uniform4f(gl.getUniformLocation(p,'fade'),f(4,181.1694),f(0,187.3003),f(0,187.3003),f(8,255));gl.uniform2f(gl.getUniformLocation(p,'scroll'),scroll.x,scroll.y);gl.uniform1f(gl.getUniformLocation(p,'time'),time);gl.uniform1f(gl.getUniformLocation(p,'effects'),effects?1:0);gl.drawArrays(gl.TRIANGLES,0,6);return this.continuousCanvas;
 }
}
