/* Optional ROM-mask snow painting and independently anchored tree sprites. */
(()=>{
 const proto=SceneRenderer086.prototype,init=proto.init,fragment=proto.decorateWholeFragment,extras=proto.bindWholeExtras,draw=proto.draw;
 proto.init=async function(){await init.call(this);this.snowMask={ready:false};};
 proto.loadSnowMask=async function(){
  if(this.snowMask.loading)return this.snowMask.loading;
  return this.snowMask.loading=(async()=>{try{
   const base='../art/snow-mask-candidate/',[painting,trees,anchors,sprites]=await Promise.all([this.load(base+'terrain.webp'),this.load(base+'trees.png'),fetch(base+'anchors.json').then(r=>r.json()),fetch(base+'sprites.json').then(r=>r.json())]);
   const gl=this.gl;if(Math.max(painting.width,painting.height)>gl.getParameter(gl.MAX_TEXTURE_SIZE)||gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS)<8)throw Error('设备纹理尺寸不足');
   const prior=gl.getParameter(gl.TEXTURE_BINDING_2D),texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,trees);gl.bindTexture(gl.TEXTURE_2D,prior);
   Object.assign(this.snowMask,{ready:true,painting,texture,anchors,sprites,original:this.snowOriginal062,composed:this.snowComposed062});
  }catch(e){this.snowMask.error=e.message;}return this.snowMask;})();
 };
 proto.decorateWholeFragment=function(source){
  source=fragment.call(this,source).replace('uniform float wideWidth083,','uniform float snowMaskEnabled;uniform sampler2D snowTrees;uniform vec4 snowRects[8],snowUV[8];uniform float snowFrameTime;uniform float wideWidth083,');
  source=source.replace('vec3 art;float original=', 'if(snowMaskEnabled>.5&&sceneStage==5.)motion=vec2(0.);vec3 art;float original=');
  const hook='    float pal=floor(m.a*255.+.5);';
  if(!source.includes(hook))throw Error('Snow shader hook missing');
  return source.replace(hook,`if(snowMaskEnabled>.5&&sceneStage==5.&&(cat<3.||cat==5.)){
   vec2 sp=p+origin;
   for(int i=0;i<8;i++){
    vec4 r=snowRects[i];vec2 t=(sp-r.xy)/max(r.zw,vec2(.001));
    // Horizontal displacement vanishes at the bottom anchor.
    t.x+=effects*.012*sin(snowFrameTime*1.2+r.x*.017)*pow(1.-clamp(t.y,0.,1.),2.);
    if(r.z>0.&&t.x>=0.&&t.x<=1.&&t.y>=0.&&t.y<=1.){vec4 a=texture2D(snowTrees,snowUV[i].xy+t*snowUV[i].zw);art=mix(art,a.rgb,a.a);}
   }
   if(effects>.5){vec2 flake=vec2(mod(sp.x+snowFrameTime*3.,23.),mod(sp.y-snowFrameTime*11.+floor(sp.x/23.)*7.,31.));float a=(1.-smoothstep(.25,.85,length(flake-vec2(11.,15.))))*.55;art=mix(art,vec3(.84,.92,1.),a);}
  }
`+hook);
 };
 proto.bindWholeExtras=function(ppu,s,boss,origin,...args){
  extras.call(this,ppu,s,boss,origin,...args);const gl=this.gl,p=this.wholeProgram,u=n=>gl.getUniformLocation(p,n),data=this.snowMask,enabled=!!(data?.ready&&window.campaign059?.profile?.settings?.snowMask&&s.stage===5&&!boss);
  gl.uniform1f(u('snowMaskEnabled'),enabled?1:0);gl.uniform1f(u('snowFrameTime'),typeof frame==='number'?frame/60:0);gl.uniform1i(u('snowTrees'),7);
  // Unit 7 already belongs to depth/damage/far scenery. Reuse it ONLY for
  // candidate snow, whose distant background is already in the painting.
  if(enabled){const active=gl.getParameter(gl.ACTIVE_TEXTURE);gl.uniform1f(u('farScene'),0);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,data.texture);gl.activeTexture(active);}
  const rects=new Float32Array(32),uvs=new Float32Array(32);
  if(enabled){data.anchors.filter(a=>a.x>origin.x-96&&a.x<origin.x+900).slice(0,8).forEach((a,i)=>{const sprite=data.sprites[a.variant],w=Math.min(a.width,sprite.width),h=Math.min(a.height,sprite.height);rects.set([a.x-w/2,a.y-h,w,h],i*4);uvs.set(sprite.uv,i*4);});}
  gl.uniform4fv(u('snowRects[0]'),rects);gl.uniform4fv(u('snowUV[0]'),uvs);this.snowMaskAudit={enabled,ready:!!data?.ready,error:data?.error,frame:typeof frame==='number'?frame:0,anchors:enabled?data.anchors.length:0};
 };
 proto.draw=function(...args){
  const data=this.snowMask,on=!!(data?.ready&&window.campaign059?.profile?.settings?.snowMask);
  if(data?.ready){this.snowOriginal062=on?data.painting:data.original;this.snowComposed062=on?data.painting:data.composed;}
  return draw.apply(this,args);
 };
 // Installed after the game has created its settings/persistence controller.
 window.installSnowMaskOption=()=>campaignReady059.then(()=>{
  const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.id='snow-mask';input.checked=!!campaign059.profile.settings.snowMask;
  label.append(input,document.createTextNode(' 雪原遮罩材质与独立树（候选）'));$('settings-menu').querySelector('.settings').append(label);
  const load=async()=>{if(input.checked){await renderer.loadSnowMask();if(!renderer.snowMask.ready){input.checked=false;toast(renderer.snowMask.error);}}campaign059.profile.settings.snowMask=input.checked;campaign059.persist(false);paint();};input.onchange=load;if(input.checked)load();
 });
})();
