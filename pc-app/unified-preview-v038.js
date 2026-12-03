/* One world-space painting pair. No rear-plane replacement, preserved old
 * grass band, distance-map blending or independently moving background.
 * The native core alone still selects every live/destroyed mechanism state. */
class UnifiedPreviewRenderer extends WholeCampaignRenderer {
 constructor(){super();this.depthEnabled=true;this.depthReady=false;this.depthStats={};}
 decorateWholeFragment(source){
  source=source.replace('uniform vec2 origin','uniform sampler2D destroyedPainting;uniform float unifiedBossDamage;uniform vec2 origin');
  const target='vec2 at=clamp(p,lo+.15,hi-.15)/referenceSize;return original>.5?texture2D(originalPainting,at).rgb:texture2D(painting,at).rgb;';
  if(!source.includes(target))throw Error('Unified material shader hook no longer matches');
  return source.replace(target,`vec2 at=clamp(p,lo+.15,hi-.15)/referenceSize;
   vec3 clean=texture2D(painting,at).rgb,full=texture2D(originalPainting,at).rgb;
   vec3 art=original>.5?full:clean;
   if(unifiedBossDamage>.5){
    float encoded=floor(texture2D(stateMap,(floor(uv*vec2(256.,240.))+.5)/vec2(256.,240.)).g*255.+.5);
    if(encoded>0.){
     // Native erased armor reveals a recessed passable machine cavity, not
     // rectangular forest cards. No intact hull or collider is restored.
     clean=texture2D(destroyedPainting,at).rgb;if(original<.5)art=clean;
     float distanceToBreak=(encoded-128.)/4.;vec2 world=origin+uv*vec2(256.,240.);
     float irregular=sin(world.x*1.73+cos(world.y*.91)*2.)*.8+sin(world.y*2.31)*.55;
     // Only surviving metal is cut inward. Already-erased source cells stay
     // scenery, with a little soot at their edge; no solid part is restored.
     if(original>.5&&distanceToBreak>0.){
      float coverage=smoothstep(.2,3.5,distanceToBreak+irregular);
      float charred=1.-smoothstep(1.,6.,distanceToBreak);
      vec3 metal=full*mix(vec3(1.),vec3(.28,.23,.18),charred);
      art=mix(clean,metal,coverage);
     }else if(original<.5&&distanceToBreak<0.)art*=mix(.66,1.,smoothstep(0.,4.,-distanceToBreak));
    }
   }return art;`);
 }
 async init(){
  await super.init();if(!this.gl)return;
  const s=this.worldStages[0];this.previousStageOne={image:s.image,originalImage:s.originalImage};
  try{
   const [image,originalImage,destroyedImage]=await Promise.all(['stage-1-clean.png','stage-1-master.png','stage-1-destroyed.png'].map(n=>this.load('../art/v038-unified/'+n)));
   this.unifiedStageOne={image,originalImage};const gl=this.gl;this.destroyedTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,this.destroyedTexture);
   for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,destroyedImage);gl.useProgram(this.wholeProgram);gl.uniform1i(gl.getUniformLocation(this.wholeProgram,'destroyedPainting'),7);this.depthReady=true;
  }catch(error){this.depthError=String(error);this.depthReady=false;}
  const checkbox=document.getElementById('depth-preview');
  if(checkbox){
   if(!this.depthReady){checkbox.checked=false;checkbox.disabled=true;this.depthEnabled=false;checkbox.parentElement.append('（未就绪，使用已有高清地图）');}
   checkbox.addEventListener('change',()=>{this.depthEnabled=checkbox.checked;});
  }
 }
 draw(...args){
  const enabled=!!(this.depthReady&&this.depthEnabled&&args[2]===0&&args[7]!==false),s=this.worldStages?.[0];
  if(s){const art=enabled?this.unifiedStageOne:this.previousStageOne;if(art&&s.image!==art.image){Object.assign(s,art);this.boundPainting=null;}}
  this.depthStats={enabled,independentRearPlane:false,oldEdgeBand:false,foregroundWarp:false};
  if(this.destroyedTexture){this.gl.activeTexture(this.gl.TEXTURE7);this.gl.bindTexture(this.gl.TEXTURE_2D,this.destroyedTexture);}
  return super.draw(...args);
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  const gl=this.gl,u=gl.getUniformLocation(this.wholeProgram,'unifiedBossDamage');gl.useProgram(this.wholeProgram);gl.uniform1f(u,0);
  if(!this.depthStats.enabled||s.stage!==1||origin.x<2944)return;
  const expected=new Uint8Array(256*240),alive=new Uint8Array(256*240),dead=new Uint8Array(256*240),m=this.worldMeta;
  for(let y=16;y<240;y+=8)for(let x=0;x<256;x+=8){
   if(origin.x+x<3200)continue;
   const src=this.sourceAt(s,origin.x+x,y,false);if(!src)continue;const r=this.sourceRecords[src.map.recs[src.index]];
   if(r?.config!==13||!this.liveLayerConfigs.get(13)?.continuousIds.has(r.id))continue;
   for(let yy=y;yy<Math.min(240,y+8);yy++)for(let xx=x;xx<Math.min(256,x+8);xx++)expected[yy*256+xx]=1;
  }
  let erased=0;
  for(let i=0;i<expected.length;i++)if(expected[i]){const cat=m[i*4+2];if(cat===5)alive[i]=1;else if(cat===0&&m[i*4]===255){dead[i]=1;erased++;}}
  if(!erased){this.depthStats.erasedBossPixels=0;return;}
  const distance=seed=>{
   const a=new Uint8Array(seed.length);for(let i=0;i<a.length;i++)a[i]=seed[i]?0:16;
   for(let y=0;y<240;y++)for(let x=0;x<256;x++){const i=y*256+x;a[i]=Math.min(a[i],x?a[i-1]+1:16,y?a[i-256]+1:16);}
   for(let y=239;y>=0;y--)for(let x=255;x>=0;x--){const i=y*256+x;a[i]=Math.min(a[i],x<255?a[i+1]+1:16,y<239?a[i+256]+1:16);}return a;
  };
  const toDead=distance(dead),toAlive=distance(alive);
  for(let i=0;i<expected.length;i++)if(alive[i])m[i*4+1]=128+Math.min(16,toDead[i])*4;else if(dead[i])m[i*4+1]=128-Math.min(16,toAlive[i])*4;
  gl.uniform1f(u,1);this.depthStats.erasedBossPixels=erased;this.depthStats.damageEdge='inward-only, native erasure driven';
 }
}
