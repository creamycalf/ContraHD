(()=>{
 const original=WholeCampaignRenderer.prototype.draw;
 WholeCampaignRenderer.prototype.draw=function(...args){
  const gl=this.gl;
  if(this instanceof SceneRenderer083){gl.viewport(0,0,1024,960);gl.useProgram(this.wholeProgram);gl.uniform1f(gl.getUniformLocation(this.wholeProgram,'wideWidth083'),0);}
  const result=original.apply(this,args);
  if(!(this instanceof SceneRenderer083)||result!==this.canvas||this.canvas.width===1024)return result;
  const c=this.nativeCrop083??=document.createElement('canvas');c.width=1024;c.height=960;c.getContext('2d').drawImage(this.canvas,0,0,1024,960,0,0,1024,960);return c;
 };
 const output=document.createElement('canvas');output.id='wide-screen';screen.after(output);const x=output.getContext('2d');
 let overlayGPU;
 function overlayProgram(gl){
  if(overlayGPU)return overlayGPU;
  const compile=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;};
  const p=gl.createProgram();gl.attachShader(p,compile(gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=(p+1.)*.5;gl_Position=vec4(p,0.,1.);}'));
  gl.attachShader(p,compile(gl.FRAGMENT_SHADER,'precision highp float;varying vec2 v;uniform sampler2D base,finalFrame;void main(){vec4 a=texture2D(base,v),b=texture2D(finalFrame,v);vec3 d=abs(a.rgb-b.rgb);gl_FragColor=max(d.r,max(d.g,d.b))>2./255.?b:vec4(0.);}'));
  gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  const priorBinding=gl.getParameter(gl.TEXTURE_BINDING_2D);const textures=[0,1].map(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);for(const name of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,name,gl.NEAREST);for(const name of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,name,gl.CLAMP_TO_EDGE);return t;});
  gl.bindTexture(gl.TEXTURE_2D,priorBinding);overlayGPU={program:p,position:gl.getAttribLocation(p,'p'),textures};return overlayGPU;
 }
 function draw(){
  const mode=document.body.dataset.display;
  if(mode!=='wide'){output.hidden=true;screen.style.opacity='1';screen.style.objectFit=mode==='stretch'?'fill':'contain';return;}
  const w=Math.max(1,Math.round(960*innerWidth/innerHeight));if(output.width!==w){output.width=w;output.height=960;}
  output.hidden=false;screen.style.opacity='0';x.fillStyle='#030913';x.fillRect(0,0,w,960);
  const s=renderer.worldStages?.[level];
  if(!nes||!gameplayPresentationActive()||s?.kind!=='horizontal'||w<=1024||!materials||!showHD){const scale=Math.min(w/1024,1);x.drawImage(screen,(w-1024*scale)/2,(960-960*scale)/2,1024*scale,960*scale);return;}
  const gl=renderer.gl,origin=renderer.getOrigin(s,nes.ppu),width=w/4,left=Math.max(0,Math.min(origin.x,s.dimensions[0]-width)),offset=left-origin.x;
  const errors=[];const checkpoint=name=>{const e=gl.getError();if(e)errors.push({name,error:e});};checkpoint("before");const overlay=overlayProgram(gl);checkpoint("program");gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,overlay.textures[0]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,1024,960,0);checkpoint("copy");
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,overlay.textures[1]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,screen);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);checkpoint("upload");
  const nw=Math.ceil(width),meta=new Uint8Array(nw*240*4);
  for(let y=0;y<240;y++)for(let px=0;px<nw;px++){
   const o=(y*nw+px)*4,nativeX=Math.floor(px+offset);meta[o]=255;
   if(nativeX>=0&&nativeX<256&&y>=16){const k=(y*256+nativeX)*4;meta.set(renderer.worldMeta.subarray(k,k+4),o);}
   else{const at=renderer.sourceAt(s,left+px,y,false);if(at)meta[o+3]=at.map.pals[at.index]/4;}
  }
  if(renderer.canvas.width!==w)renderer.canvas.width=w;
  const p=renderer.wholeProgram;gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,960);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,renderer.wholeQuad);gl.enableVertexAttribArray(renderer.wholePosition);gl.vertexAttribPointer(renderer.wholePosition,2,gl.FLOAT,false,0,0);
  for(let i=0;i<7;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,renderer.wholeTextures[i]);}
  gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,nw,240,0,gl.RGBA,gl.UNSIGNED_BYTE,meta);
  gl.uniform1f(gl.getUniformLocation(p,'wideWidth083'),width);gl.uniform1f(gl.getUniformLocation(p,'wideOffset083'),offset);
  gl.drawArrays(gl.TRIANGLES,0,6);checkpoint("scene");
  gl.useProgram(overlay.program);gl.viewport(Math.round(-offset*4),0,1024,960);gl.bindBuffer(gl.ARRAY_BUFFER,renderer.wholeQuad);gl.enableVertexAttribArray(overlay.position);gl.vertexAttribPointer(overlay.position,2,gl.FLOAT,false,0,0);
  overlay.textures.forEach((t,i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(gl.getUniformLocation(overlay.program,i?'finalFrame':'base'),i);});
  const blending=gl.isEnabled(gl.BLEND);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.drawArrays(gl.TRIANGLES,0,6);if(!blending)gl.disable(gl.BLEND);checkpoint("overlay");x.drawImage(renderer.canvas,0,0);
  gl.useProgram(p);
  gl.uniform1f(gl.getUniformLocation(p,'wideWidth083'),0);gl.viewport(0,0,1024,960);
  window.wideAudit083={stage:level+1,sharedShader:true,visibleWidth:width,foregroundDifferenceOnGPU:true,errors,glError:gl.getError()};
 }
 const previous=paint;paint=function(){const r=previous();draw();return r;};window.drawWide083=draw;
 campaignReady059.then(()=>{const select=$('display-fit');select.innerHTML='<option value="wide">统一宽屏场景</option><option value="original">完整原比例</option><option value="stretch">拉伸铺满</option>';select.value='wide';document.body.dataset.display='wide';select.onchange=()=>{document.body.dataset.display=select.value;campaign059.profile.settings.displayFit=select.value;campaign059.persist(false);paint();};});
 window.addEventListener('resize',()=>paint());
})();
