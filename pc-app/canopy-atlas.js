/* Whole-atlas rigid crown sprites, composited before the existing lighting. */
(()=>{
 const proto=SceneRenderer088.prototype,decorate=proto.decorateWholeFragment,init=proto.init,bind=proto.bindWholeExtras;
 window.canopyAtlas106Enabled=!!window.CONTRA_CANOPY_ATLAS_DEFAULT;
 proto.decorateWholeFragment=function(source){
  source=decorate.call(this,source);this.canopyAtlasSupported106=window.canopyAtlas106Enabled&&this.gl.getParameter(this.gl.MAX_TEXTURE_IMAGE_UNITS)>=11;
  if(!this.canopyAtlasSupported106)return source;
  const hook='}if(!primarySeen){';if(!source.includes(hook)){window.canopyAtlasFragmentDiagnostic106=source;throw Error('Canopy registered-sample hook missing');}
  source=source.replace('uniform vec2 origin','uniform sampler2D canopyCrowns106,canopyBacking106,canopyMask106;uniform float canopyAtlasOn106;uniform vec4 canopyCos106,canopySin106,canopyX106,canopyY106;vec3 canopyComposite106(vec3 art,vec2 at);uniform vec2 origin');
  source=source.replace(hook,'}art=canopyComposite106(art,at);environmentSource=canopyComposite106(environmentSource,at);if(!primarySeen){');
  return source+`\nfloat canopyComponent106(vec4 v,float row){return row<.5?v.x:row<1.5?v.y:row<2.5?v.z:v.w;}
vec3 canopyComposite106(vec3 art,vec2 at){
 if(canopyAtlasOn106<.5)return art;
 vec4 mask=texture2D(canopyMask106,at);if(mask.r<.001)return art;
 float row=floor(min(at.y,.999999)*4.);vec2 local=at*960.-vec2(0.,row*240.),pivot=vec2(480.,row<1.5?110.:80.);
 float c=canopyComponent106(canopyCos106,row),s=canopyComponent106(canopySin106,row);vec2 shift=vec2(canopyComponent106(canopyX106,row),canopyComponent106(canopyY106,row));
 vec2 p=local-pivot-shift,q=vec2(c*p.x+s*p.y,-s*p.x+c*p.y)+pivot;vec2 sampleAt=(q+vec2(0.,row*240.))/960.;
 vec4 crown=texture2D(canopyCrowns106,clamp(sampleAt,vec2(0.),vec2(1.)));crown.a*=step(0.,q.x)*step(q.x,960.)*step(0.,q.y)*step(q.y,240.);
 crown.rgb=texture2D(originalPainting,clamp(sampleAt,vec2(0.),vec2(1.))).rgb;vec3 backing=texture2D(canopyBacking106,at).rgb;return mix(art,mix(mix(backing,art,mask.g),crown.rgb,crown.a),mask.r);
}\n`;
 };
 proto.init=async function(...args){
  await init.apply(this,args);if(!this.canopyAtlasSupported106)return;
  try{
   const spec=await fetch('../art/v106-development/canopy-atlas-v1.json').then(r=>r.json()),paths=[spec.crowns,spec.backing,'../art/v106-development/canopy-atlas-mask-v1.png'];
   const images=await Promise.all(paths.map(async p=>createImageBitmap(await fetch(p).then(r=>{if(!r.ok)throw Error(p);return r.blob();}),{premultiplyAlpha:'none'})));
   const gl=this.gl,active=gl.getParameter(gl.ACTIVE_TEXTURE),premult=gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
   const textures=images.map((im,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+8+i);gl.bindTexture(gl.TEXTURE_2D,t);for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);im.close();return t;});
   gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,premult);gl.activeTexture(active);this.canopyAtlasData106={spec,textures,ready:true};
  }catch(e){this.canopyAtlasError106=String(e);}
 };
 proto.bindWholeExtras=function(ppu,s,boss,origin,art,time,effects,...rest){
  bind.call(this,ppu,s,boss,origin,art,time,effects,...rest);if(!this.canopyAtlasSupported106)return;
  const gl=this.gl,u=n=>gl.getUniformLocation(this.wholeProgram,n),data=this.canopyAtlasData106,enabled=!!(data?.ready&&window.canopyAtlas106Enabled&&window.canopy106Enabled!==false&&s.stage===1&&this.depthEnabled&&effects);
  gl.uniform1f(u('canopyAtlasOn106'),enabled?1:0);window.canopyAtlasActive106=enabled;
  if(data?.ready){const active=gl.getParameter(gl.ACTIVE_TEXTURE);for(let i=0;i<3;i++){gl.activeTexture(gl.TEXTURE0+8+i);gl.bindTexture(gl.TEXTURE_2D,data.textures[i]);gl.uniform1i(u(['canopyCrowns106','canopyBacking106','canopyMask106'][i]),8+i);}gl.activeTexture(active);}
  if(enabled){
   const phase=Math.floor(time*60),t=phase/60,c=[],sn=[],x=[],y=[];for(let row=0;row<4;row++){const wave=t*2*Math.PI/[4.8,5.2,4.6,5][row]+row*.91,angle=.65/495*Math.sin(wave);c.push(Math.cos(angle));sn.push(Math.sin(angle));x.push(1.15*Math.sin(wave));y.push(.15*Math.sin(wave*.83));}
   for(const [name,a]of [['canopyCos106',c],['canopySin106',sn],['canopyX106',x],['canopyY106',y]])gl.uniform4fv(u(name),a);
   window.canopyAtlasAudit106={ready:true,enabled:true,phase,rows:4,worldRange:[0,3328],rigid:true,maxTipNative:2,backgroundDisplacement:0,source:'whole-original-atlas-candidate'};
  }
 };
})();
