/* First-stage experiment, separately launched. Only observes native state.
 * Foreground UV coordinates stay unwarped; collision-edge pixels stay v036.
 * Only proven rear scenery interiors receive a slower camera projection.
 */
class DepthPreviewRenderer extends WholeCampaignRenderer {
 constructor(){super();this.depthEnabled=true;this.depthMask=new Uint8Array(256*240);this.depthReady=false;this.depthStats={};}
 decorateWholeFragment(source){
  source=source.replace('uniform vec2 origin','uniform sampler2D depthPainting;uniform float depthPreview;uniform vec2 origin');
  const target='vec2 at=clamp(p,lo+.15,hi-.15)/referenceSize;return original>.5?texture2D(originalPainting,at).rgb:texture2D(painting,at).rgb;';
  if(!source.includes(target))throw Error('v037 shader hook no longer matches');
  return source.replace(target,`vec2 at=clamp(p,lo+.15,hi-.15)/referenceSize;
   vec3 previous=original>.5?texture2D(originalPainting,at).rgb:texture2D(painting,at).rgb;
   if(depthPreview<.5||original>.5)return previous;
   vec4 state=texture2D(stateMap,(floor(uv*vec2(256.,240.))+.5)/vec2(256.,240.));
   float category=floor(state.b*255.+.5),encoded=floor(state.g*255.+.5),distanceToEdge=mod(encoded,128.),rearPlane=step(127.5,encoded);
   if(distanceToEdge<1.5||category>=3.)return previous;
   // Direct current-world sampling: never remap or bend the terrain atlas.
   vec3 updated=texture2D(depthPainting,vec2(clamp(at.x,.0005,.9995)*.5,clamp(at.y,.0005,.9995))).rgb;
   // A separate, matched rear atlas contains no foreground platforms. Its
   // camera advances at 22% of the original camera without moving the ledges.
   if(rearPlane>.5&&distanceToEdge>2.){
    float u=clamp((uv.x*256.+origin.x*.22)/1024.,.0005,.9995);
    float y=clamp(uv.y,.001,.999);
    vec3 clearing=texture2D(depthPainting,vec2(.5+u*.5,y*.5)).rgb;
    vec3 forest=texture2D(depthPainting,vec2(.5+u*.5,.5+y*.5)).rgb;
    float zone=smoothstep(1376.,1888.,origin.x+uv.x*256.);
    vec3 rear=mix(clearing,forest,zone);
    float separation=smoothstep(2.,10.,distanceToEdge);
    updated=mix(updated,rear,separation);
    // Restrained aerial perspective, restricted to rear vegetation.
    updated=mix(updated,vec3(.065,.135,.145),.11*separation);
   }
   float blend=smoothstep(1.,6.,distanceToEdge);
   if(category>=3.)blend=0.;
   return mix(previous,updated,blend);`);
 }
 async init(){
  await super.init();if(!this.gl)return;
  try{
   const [image,rear]=await Promise.all(['stage-1-materials.png','stage-1-rear-planes.png'].map(n=>this.load('../art/v037-depth/'+n))),gl=this.gl;
   // Both original PNGs stay intact. Runtime atlas packing uses one sampler,
   // keeping the existing seven plus this one within WebGL's eight-unit floor.
   const w=Math.min(image.width,Math.floor(gl.getParameter(gl.MAX_TEXTURE_SIZE)/2)),atlas=document.createElement('canvas');atlas.width=w*2;atlas.height=w;const ax=atlas.getContext('2d');ax.imageSmoothingQuality='high';ax.drawImage(image,0,0,w,w);ax.drawImage(rear,w,0,w,w);this.depthAtlasSize=[atlas.width,atlas.height];
   this.depthTexture=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,this.depthTexture);
   for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
   gl.useProgram(this.wholeProgram);gl.uniform1i(gl.getUniformLocation(this.wholeProgram,'depthPainting'),7);this.depthReady=true;
  }catch(error){this.depthReady=false;this.depthError=String(error);}
  const checkbox=document.getElementById('depth-preview');
  if(checkbox){
   if(!this.depthReady){checkbox.checked=false;checkbox.disabled=true;this.depthEnabled=false;checkbox.parentElement.append('（未就绪，使用原高清地图）');}
   checkbox.addEventListener('change',()=>{this.depthEnabled=checkbox.checked;});
  }
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  const gl=this.gl,enabled=!!(this.depthEnabled&&this.depthReady&&s.stage===1&&!boss);
  gl.useProgram(this.wholeProgram);gl.uniform1f(gl.getUniformLocation(this.wholeProgram,'depthPreview'),enabled?1:0);
  if(!enabled){this.depthStats={enabled:false};return;}
  gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,this.depthTexture);
  const a=this.depthMask,m=this.worldMeta,edges=this.sourceSurface?.edges,water=this.sourceSurface?.codes;
  let protectedPixels=0,rearPixels=0;
  for(let y=0;y<240;y++)for(let x=0;x<256;x++){
   const i=y*256+x,o=i*4,cat=m[o+2];
   // Original visible collision edges, HUD, moving mechanisms, native sprites
   // and water contacts are immutable even if a generated silhouette drifts.
   const protect=y<18||m[o]!==255||cat>=3||edges?.[i]||water?.[i]===2&&(y<2||water[i-512]!==2);
   a[i]=protect?0:40;if(protect)protectedPixels++;
  }
  // Two-pass city-block distance to protected pixels, in native coordinates.
  for(let y=1;y<240;y++)for(let x=1;x<256;x++){const i=y*256+x;a[i]=Math.min(a[i],a[i-1]+1,a[i-256]+1);}
  for(let y=238;y>=0;y--)for(let x=254;x>=0;x--){const i=y*256+x;a[i]=Math.min(a[i],a[i+1]+1,a[i+256]+1);}
  // Continuous silhouette from the native top-of-ground contour. Per-tile
  // palette/CHR categories would cut a moving vista into 8/32px rectangles.
  // The near cliff painting still covers everything beneath this contour.
  for(let i=0;i<a.length;i++){const x=i%256,y=Math.floor(i/256),rear=y<(this.sourceSurface?.tops[x]??240)-2;m[i*4+1]=a[i]+(rear?128:0);if(rear&&a[i]>2)rearPixels++;}
  this.depthStats={enabled:true,protectedPixels,rearPixels,foregroundWarp:false};
 }
}
