(()=>{
 const original=WholeCampaignRenderer.prototype.draw;
 WholeCampaignRenderer.prototype.draw=function(...args){
  const gl=this.gl;
  const stretch=document.body.dataset.display==='stretch',box=screen.parentElement,ratio=(box.clientWidth||1280)/(box.clientHeight||720),rasterHeight=Math.min(window.mobileHeight130||Infinity,Math.max(240,Math.round((box.clientHeight||720)*(devicePixelRatio||1)))),rasterWidth=Math.round(Math.min(ratio,21/9)*rasterHeight);
  this.stretchRaster106=stretch?{width:rasterWidth,height:rasterHeight}:null;
  if(stretch&&(this.canvas.width!==rasterWidth||this.canvas.height!==rasterHeight)){this.canvas.width=rasterWidth;this.canvas.height=rasterHeight;}
  if(!stretch&&!window.wideBackgroundOnly088&&(this.canvas.width!==1024||this.canvas.height!==960)){this.canvas.width=1024;this.canvas.height=960;}
  if(this instanceof SceneRenderer083){gl.viewport(0,0,1024,960);gl.useProgram(this.wholeProgram);gl.uniform1f(gl.getUniformLocation(this.wholeProgram,'wideWidth083'),0);}
  const result=original.apply(this,args);
  if(window.wideBackgroundOnly088||stretch)return result;
  if(!(this instanceof SceneRenderer083)||result!==this.canvas||this.canvas.width===1024)return result;
  const c=this.nativeCrop083??=document.createElement('canvas');c.width=1024;c.height=960;c.getContext('2d').drawImage(this.canvas,0,0,1024,960,0,0,1024,960);return c;
 };
 const output=document.createElement('canvas');output.id='wide-screen';screen.after(output);const x=output.getContext('2d');
 const backdrop=renderer.canvas;backdrop.id='wide-background';backdrop.hidden=true;backdrop.setAttribute('aria-hidden','true');
 Object.assign(backdrop.style,{position:'absolute',inset:'0',width:'100%',height:'100%',maxWidth:'none',pointerEvents:'none',objectFit:'contain',zIndex:'0'});screen.before(backdrop);
 output.style.zIndex='1';output.style.background='transparent';
 // Export the visible compositor layers only when explicitly requested.
 // Gameplay never reads the whole GL frame back into the2D foreground.
 const nativeExport=output.toDataURL.bind(output);output.toDataURL=function(...args){if(backdrop.hidden)return nativeExport(...args);const c=document.createElement('canvas');c.width=output.width;c.height=output.height;const cx=c.getContext('2d');cx.drawImage(backdrop,0,0,output.width,output.height);cx.drawImage(output,0,0);return c.toDataURL(...args);};
 let overlayGPU,metaCache;
 const texturesToSave=8;
 function saveGL(gl){
  const active=gl.getParameter(gl.ACTIVE_TEXTURE),textures=[];
  for(let i=0;i<texturesToSave;i++){gl.activeTexture(gl.TEXTURE0+i);textures.push(gl.getParameter(gl.TEXTURE_BINDING_2D));}
  gl.activeTexture(active);
  return {active,textures,program:gl.getParameter(gl.CURRENT_PROGRAM),buffer:gl.getParameter(gl.ARRAY_BUFFER_BINDING),framebuffer:gl.getParameter(gl.FRAMEBUFFER_BINDING),viewport:gl.getParameter(gl.VIEWPORT),clearColor:gl.getParameter(gl.COLOR_CLEAR_VALUE),flip:gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL),blend:gl.isEnabled(gl.BLEND),srcRGB:gl.getParameter(gl.BLEND_SRC_RGB),dstRGB:gl.getParameter(gl.BLEND_DST_RGB),srcAlpha:gl.getParameter(gl.BLEND_SRC_ALPHA),dstAlpha:gl.getParameter(gl.BLEND_DST_ALPHA)};
 }
 function restoreGL(gl,s){
  for(let i=0;i<s.textures.length;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,s.textures[i]);}
  gl.activeTexture(s.active);gl.useProgram(s.program);gl.bindBuffer(gl.ARRAY_BUFFER,s.buffer);gl.bindFramebuffer(gl.FRAMEBUFFER,s.framebuffer);gl.viewport(...s.viewport);gl.clearColor(...s.clearColor);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,s.flip);gl.blendFuncSeparate(s.srcRGB,s.dstRGB,s.srcAlpha,s.dstAlpha);s.blend?gl.enable(gl.BLEND):gl.disable(gl.BLEND);
 }
 function audit(branch,extra={}){window.wideAudit083={stage:level+1,branch,sharedShader:false,fullWorldSimulation:false,errors:[],...extra};}

 function overlayProgram(gl){
  if(overlayGPU)return overlayGPU;
  const compile=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};
  const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=(p+1.)*.5;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(p,compile(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform sampler2D base,finalFrame;void main(){vec4 c=texture2D(finalFrame,v);gl_FragColor=vec4(c.rgb*c.a,c.a);}'));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const priorBinding=gl.getParameter(gl.TEXTURE_BINDING_2D);const textures=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const name of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,name,gl.NEAREST);for(const name of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,name,gl.CLAMP_TO_EDGE);return t;});
  gl.bindTexture(gl.TEXTURE_2D,priorBinding);overlayGPU={program:p,position:gl.getAttribLocation(p,'p'),textures};return overlayGPU;
 }
 function draw(){
  window.projectionSidesAudit=null;const mode=document.body.dataset.display;
  if(mode==='stretch'){
   const nativeFrame=!nes||!gameplayPresentationActive()||!showHD||!materials;
   output.hidden=true;backdrop.hidden=nativeFrame;
   screen.style.opacity=nativeFrame?'1':'0';screen.style.objectFit='fill';
   audit(nativeFrame?'stretch-native-transition':'scene-stretch-native-background');return;
  }
  if(mode!=='wide'){audit('original');output.hidden=true;backdrop.hidden=true;screen.style.opacity='1';screen.style.objectFit='contain';return;}
  const w=Math.max(1,Math.round(960*(screen.parentElement.clientWidth||innerWidth)/(screen.parentElement.clientHeight||innerHeight)));if(output.width!==w){output.width=w;output.height=960;}
  output.hidden=false;screen.style.opacity='0';x.clearRect(0,0,w,960);
  const s=renderer.worldStages?.[level];
  if(!nes||!gameplayPresentationActive()||s?.kind!=='horizontal'||w<=1024||!materials||!showHD){backdrop.hidden=true;x.fillStyle='#030913';x.fillRect(0,0,w,960);audit(!nes?'no-session':!gameplayPresentationActive()?'transition':s?.kind!=='horizontal'?'unsupported-projection':w<=1024?'narrow':'hd-disabled');if(nes&&gameplayPresentationActive()&&s?.kind!=='horizontal')window.drawProjectionSides?.(x,w,960,level);const scale=Math.min(w/1024,1);x.drawImage(screen,(w-1024*scale)/2,(960-960*scale)/2,1024*scale,960*scale);return;}
  backdrop.hidden=false;
  const gl=renderer.gl,origin=renderer.getOrigin(s,nes.ppu),width=w/4,left=Math.max(0,Math.min(origin.x,s.dimensions[0]-width)),offset=left-origin.x;
  const saved=null;
  try{
  const errors=[];const checkpoint=name=>{if(!window.CONTRA_RENDER_DIAGNOSTICS)return;const e=gl.getError();if(e)errors.push({name,error:e});};checkpoint("before");  const nw=Math.ceil(width);if(!metaCache||metaCache.length!==nw*240*4)metaCache=new Uint8Array(nw*240*4);const meta=metaCache;meta.fill(0);const metaWords=new Uint32Array(meta.buffer),nativeWords=new Uint32Array(renderer.worldMeta.buffer);
  const firstCell=Math.floor(left/16),cellColumns=Math.ceil((left+nw)/16)-firstCell,fallback=new Uint8Array(cellColumns*15*2);
  for(let y=0;y<15;y++)for(let c=0;c<cellColumns;c++){const wx=(firstCell+c)*16,at=renderer.sourceAt(s,wx,y*16,false),o=(y*cellColumns+c)*2;if(at){fallback[o]=at.map.pals[at.index]/4;fallback[o+1]=renderer.wideWorld.terrain(level,wx,y*16)??0;}}
  for(let cy=0;cy<15;cy++)for(let c=0;c<cellColumns;c++){
   const at=(cy*cellColumns+c)*2,value=(fallback[at]<<24)|(fallback[at+1]===2?1<<16:0)|255,lo=Math.max(0,Math.ceil((firstCell+c)*16-left)),hi=Math.min(nw,Math.ceil((firstCell+c+1)*16-left));
   for(let y=cy*16;y<(cy+1)*16;y++)metaWords.fill(value,y*nw+lo,y*nw+hi);
  }
  const destination=Math.max(0,Math.ceil(-offset)),nativeStart=Math.max(0,Math.floor(destination+offset)),copyWidth=Math.max(0,Math.min(256-nativeStart,nw-destination));
  for(let y=16;y<240;y++)metaWords.set(nativeWords.subarray(y*256+nativeStart,y*256+nativeStart+copyWidth),y*nw+destination);
  // Rasterize the background at actual display pixels instead of rendering
  // a 960px-tall surface only to shrink it to720px. Foreground coordinates and
  // original60Hz simulation stay unchanged; high-DPI retains up to native4x.
  const displayHeight=Math.min(window.mobileHeight130||960,Math.max(240,Math.round((screen.parentElement.clientHeight||innerHeight)*(devicePixelRatio||1)))),displayWidth=Math.round(w*displayHeight/960);
  if(renderer.canvas.width!==displayWidth)renderer.canvas.width=displayWidth;if(renderer.canvas.height!==displayHeight)renderer.canvas.height=displayHeight;
  const p=renderer.wholeProgram;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,displayWidth,displayHeight);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,renderer.wholeQuad);gl.enableVertexAttribArray(renderer.wholePosition);gl.vertexAttribPointer(renderer.wholePosition,2,gl.FLOAT,false,0,0);
  for(let i=0;i<7;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,renderer.wholeTextures[i]);}
  renderer.rows145?.delete(renderer.wholeTextures[1]);renderer.rows145?.delete(renderer.wholeTextures[3]);
  gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,nw,240,0,gl.RGBA,gl.UNSIGNED_BYTE,meta);
  const environment=window.buildWideEnvironment083?.(renderer,s,origin,left,nw,meta);
  if(environment){gl.activeTexture(gl.TEXTURE3);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,nw,240,0,gl.RGBA,gl.UNSIGNED_BYTE,environment);}
  gl.uniform1f(gl.getUniformLocation(p,'wideWidth083'),width);gl.uniform1f(gl.getUniformLocation(p,'wideOffset083'),offset);
  gl.drawArrays(gl.TRIANGLES,0,6);checkpoint("scene");
  // Commit one continuous wide scene, then source-selected full mechanism
  // cells, then transparent actors/effects. No opaque native-width card.
  audit('horizontal-scene',{sharedShader:true,visibleWidth:width});window.beforeWorldOverlay095?.();
  if(renderer.mechanismWorldView106&&renderer.mechanismOverlay066)x.drawImage(renderer.mechanismOverlay066,0,0);
  x.drawImage(window.nativeForeground088,-offset*4-(window.nativeActorPadding106||0),0);
  gl.useProgram(p);
  gl.uniform1f(gl.getUniformLocation(p,'wideWidth083'),0);gl.viewport(0,0,1024,960);
  audit('horizontal-scene',{sharedShader:true,visibleWidth:width,explicitForegroundAlpha:true,compositorLayers:true,foregroundUpload:false,errors,glError:window.CONTRA_RENDER_DIAGNOSTICS?gl.getError():null});
  }finally{if(saved)restoreGL(gl,saved);else{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(renderer.wholeProgram);gl.bindBuffer(gl.ARRAY_BUFFER,renderer.wholeQuad);gl.viewport(0,0,1024,960);gl.activeTexture(gl.TEXTURE0);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.disable(gl.BLEND);}}
 }
 const previous=paint;paint=function(){const r=previous();draw();return r;};window.drawWide083=draw;
 campaignReady059.then(()=>{const select=$('display-fit');select.innerHTML='<option value="wide">宽屏视野</option><option value="original">完整原比例</option>';select.value=campaign059.profile.settings.displayFit==='original'?'original':'wide';document.body.dataset.display=select.value;select.onchange=()=>{document.body.dataset.display=select.value;campaign059.profile.settings.displayFit=select.value;campaign059.persist(false);paint();};});
 window.addEventListener('resize',()=>paint());
})();
