/* Material detail is fixed in native world coordinates. No terrain, silhouette,
 * sprite, state or source-art coordinate is displaced. The extra swatches are
 * packed beside the full painting so the WebGL 1 eight-sampler limit remains.
 * These are relief approximations, not a replacement for actual 3D geometry. */
class DetailedCampaignRenderer extends CinematicCampaignRenderer {
 constructor(){super();this.detailEnabled=false;this.detailReady=false;this.detailPackCache=new WeakMap();}
 async init(){
  await super.init();if(!this.gl)return;
  this.hangarFloorKeys=new Set();this.alienCapKeys=new Set();
  for(const record of this.sourceRecords){
   record.tiles.forEach((id,k)=>{
    const pal=(record.palette>>(((k>>2)>=2?2:0)+((k&3)>=2?1:0))*2&3)*4;
    if(record.config===6&&[81,82,157].includes(id)&&pal===0)this.hangarFloorKeys.add(record.hashes[k]+'/'+pal);
    if(record.config===7&&[2,3,18,19].includes(id)&&pal===4)this.alienCapKeys.add(record.hashes[k]+'/'+pal);
   });
  }
  // The alternate floor cap c06-68 is an original native background recipe,
  // absent from the initial-world topology snapshot but present in the source
  // HD recipe catalogue. Use its exact CHR/palette, not tile numbers alone.
  for(const list of this.stageAtlases[6].recipes.values())for(const record of list){
   if(record.config!==6||record.id!==104)continue;
   record.tiles.forEach((id,k)=>{const pal=(record.palette>>(((k>>2)>=2?2:0)+((k&3)>=2?1:0))*2&3)*4;if([80,81,82,157].includes(id)&&pal===0)this.hangarFloorKeys.add(record.hashes[k]+'/'+pal);});
  }
  const animatedCaps=await fetch('../art/v011-campaign/reference/animated-tile-records.json').then(r=>r.json());
  for(const r of animatedCaps)if(r.stage===8&&[2,3,18,19].includes(r.tile)&&r.palette===4)this.alienCapKeys.add(r.hash+'/'+r.palette);
  try{
   this.detailImage=await this.load('../art/v044-surfaces/material-detail-atlas.png');
   this.detailReady=true;
  }catch(error){this.detailError=String(error);}
  const control=document.getElementById('surface-detail');
  if(control){control.checked=false;control.disabled=!this.detailReady;control.addEventListener('change',()=>{this.detailEnabled=control.checked;});}
 }
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  // Pack the full-state painting: the clean scenery, destruction plate and
  // live mechanism base retain byte-exact sampling, including their shadows.
  source=source.replaceAll('texture2D(originalPainting,','detailFull(');
  const helpers=`
   uniform float detailPacked,detailOn;
   uniform vec2 detailSourcePixels,detailAtlasPixels;
   vec4 detailFull(vec2 at){
    if(detailPacked<.5)return texture2D(originalPainting,at);
    vec2 q=clamp(at,.5/detailSourcePixels,1.-.5/detailSourcePixels);
    return texture2D(originalPainting,vec2(q.x*.5,q.y));
   }
   vec3 detailSwatch(vec2 world,float cell){
    // Mirror repeat is continuous at both ends; a two-pixel inset prevents
    // bleeding from adjacent atlas cells. This never offsets the source art.
    vec2 t=1.-abs(mod(world/vec2(136.,91.),2.)-1.);
    vec2 inset=vec2(2.)/detailAtlasPixels*vec2(2.,4.);
    t=mix(inset,1.-inset,t);
    vec2 grid=vec2(mod(cell,2.),floor(cell/2.));
    vec2 atlas=(grid+t)/vec2(2.,4.);
    return texture2D(originalPainting,vec2(.5+atlas.x*.5,atlas.y)).rgb;
   }
   float detailHeight(vec2 world,float cell){return dot(detailSwatch(world,cell),vec3(.2126,.7152,.0722));}
   // Keep the original mineral color treatment independent of the rejected
   // repeating texture layer. This changes RGB only, with no source offsets.
   vec3 mineralStageOne106(vec3 c,vec2 p,float cat,float nativeArt){
    if(sceneStage!=1.||nativeArt<.99||p.y<24.||cat==3.||cat==4.||cat==5.||cat==6.)return c;
    vec4 env=environmentMask();float lum=sceneLuma(c);
    float green=smoothstep(.006,.115,c.g-max(c.r,c.b)),blue=smoothstep(.005,.10,c.b-c.r);
    float mask=smoothstep(.055,.19,lum)*(1.-clamp(env.r*3.,0.,1.))*(1.-green)*(1.-blue)*(1.-smoothstep(.05,.34,env.b));
    float warm=smoothstep(.025,.15,c.r-c.b)*(1.-green);
    vec3 neutral=mix(vec3(lum),c,.25)*vec3(.96,.99,1.04);
    return mix(c,mix(c,neutral,warm*.85),mask);
   }
   vec3 tactileScene(vec3 c,vec2 p,float cat,float nativeArt){
    if(detailOn<.5)return mineralStageOne106(c,p,cat,nativeArt);
    if(nativeArt<.99||p.y<24.||cat==3.||cat==4.||cat==6.)return c;
    vec4 env=environmentMask();
    float lum=sceneLuma(c),green=smoothstep(.006,.115,c.g-max(c.r,c.b));
    float blue=smoothstep(.005,.10,c.b-c.r);
    bool industrial=sceneStage==2.||sceneStage==4.||sceneStage==6.||sceneStage==7.;
    float metal=industrial?1.:0.;
    float cell=sceneStage-1.;
    if(sceneStage==1.&&cat==5.){cell=1.;metal=1.;}
    float snow=sceneStage==5.?smoothstep(.30,.66,lum)*(1.-green):0.;
    float wet=clamp(env.r*3.,0.,1.);
    float mask=smoothstep(.055,.19,lum)*(1.-wet);
    if(sceneStage==1.)mask*=metal>.5?1.:(1.-green)*(1.-blue);
    if(sceneStage==3.)mask*=(1.-green)*(1.-blue);
    if(sceneStage==5.){mask*=1.-green;cell=snow>.38?4.:2.;}
    if(sceneStage==8.)mask*=1.-green*.65;
    // Air and distant imagery never acquire foreground rock grain.
    if(!industrial&&cat!=5.)mask*=1.-smoothstep(.05,.34,env.b);
    vec2 world=origin+p;
    float h=detailHeight(world,cell);
    float l=detailHeight(world-vec2(.65,0.),cell),r=detailHeight(world+vec2(.65,0.),cell);
    float t=detailHeight(world-vec2(0.,.65),cell),b=detailHeight(world+vec2(0.,.65),cell);
    float coarse=(l+r+t+b)*.25;
    float grain=clamp((h-coarse)*2.6,-.23,.17);
    vec3 normal=normalize(vec3(-(r-l)*1.65,-(b-t)*1.65,1.));
    vec3 key=normalize(vec3(-.42,-.62,.78));
    float response=clamp(1.+(dot(normal,key)-key.z)*1.35,.68,1.20);
    float strength=metal>.5?.17:snow>.38?.36:.58;
    response=mix(1.,response,metal>.5?.23:snow>.38?.40:.70);
    vec3 base=c;
    // Replace the oily golden cast of natural cliffs with a cooler mineral
    // body while retaining the source painting's large facets and lighting.
    if(sceneStage==1.||sceneStage==3.){
     float warm=smoothstep(.025,.15,c.r-c.b)*(1.-green)*(1.-metal);
     vec3 neutral=mix(vec3(lum),c,.25)*vec3(.96,.99,1.04);
     base=mix(c,neutral,warm*.85);
    }
    vec3 outColor=base*(response+grain*strength);
    vec3 halfway=normalize(key+vec3(0.,0.,1.));
    float spec=max(0.,pow(max(0.,dot(normal,halfway)),32.)-pow(halfway.z,32.));
    outColor+=base*spec*(metal*.43+snow*.13);
    return mix(c,clamp(outColor,0.,1.),mask);
   }
  `;
  source=source.replace('   vec3 registered(',helpers+'\n   vec3 registered(');
  // Helpers need to precede the inherited sceneSample/livingFlow functions.
  const start=source.indexOf('   uniform float detailPacked');
  const end=source.indexOf('   vec3 registered(',start);
  const block=source.slice(start,end);source=source.slice(0,start)+source.slice(end);
  // detailFull itself has no dependency. tactileScene depends on inherited
  // helpers and is kept immediately before registered; move only texture shim.
  const split=block.indexOf('   vec3 detailSwatch');
  const shim=block.slice(0,split),rest=block.slice(split);
  const firstFunction=source.indexOf('   uniform float reliefOn');
  source=source.slice(0,firstFunction)+shim+source.slice(firstFunction);
  source=source.replace('   vec3 registered(',rest+'\n   vec3 registered(');
  const body='vec3 art=original>.5?full:clean;';
  if(!source.includes(body))throw Error('v044 continuous body mask hook changed');
  source=source.replace(body,`if(detailOn>.5&&sceneStage==8.){
    float coverage=clamp((detailFull(at).a*255.-128.)/127.,0.,1.);
    float edge=texture2D(stateMap,(floor(uv*vec2(256.,240.))+.5)/vec2(256.,240.)).g*255./64.;
    coverage*=smoothstep(0.,3.,edge);
    full=mix(clean,full,coverage);
   }
   `+body);
  const hook='    gl_FragColor=vec4(art,1.);';
  if(!source.includes(hook))throw Error('v044 final surface hook changed');
  return source.replace(hook,'    art=tactileScene(art,p,cat,m.r);\n'+hook);
 }
 packDetail(image){
  let canvas=this.detailPackCache.get(image);if(canvas)return canvas;
  const w=image.width,h=image.height;
  if(w*2>this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE)||h>this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE))return null;
  canvas=document.createElement('canvas');canvas.width=w*2;canvas.height=h;
  const x=canvas.getContext('2d');x.drawImage(image,0,0);x.drawImage(this.detailImage,w,0,w,h);
  // The alien full/clean paintings have different purple backgrounds around
  // their red mouth. A silhouette matte removes that rectangular background
  // card; enclosed dark mouth cavities remain opaque. Original files are kept.
  if(image===this.worldStages?.[7]?.originalImage){
   const data=x.getImageData(0,0,w,h),p=data.data,n=w*h,solid=new Uint8Array(n),outside=new Uint8Array(n),queue=new Int32Array(n);let tail=0;
   for(let i=0;i<n;i++){const o=i*4;solid[i]=p[o]>p[o+2]*1.12+4&&p[o]>p[o+1]*1.17+3?1:0;}
   const add=i=>{if(!solid[i]&&!outside[i]){outside[i]=1;queue[tail++]=i;}};
   for(let i=0;i<w;i++){add(i);add((h-1)*w+i);}for(let i=0;i<h;i++){add(i*w);add(i*w+w-1);}
   for(let head=0;head<tail;head++){const i=queue[head],xx=i%w;if(xx)add(i-1);if(xx<w-1)add(i+1);if(i>=w)add(i-w);if(i<n-w)add(i+w);}
   const distance=new Uint8Array(n);for(let i=0;i<n;i++)distance[i]=outside[i]?0:4;
   for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=y*w+xx;distance[i]=Math.min(distance[i],xx?distance[i-1]+1:4,y?distance[i-w]+1:4);}
   for(let y=h-1;y>=0;y--)for(let xx=w-1;xx>=0;xx--){const i=y*w+xx;distance[i]=Math.min(distance[i],xx<w-1?distance[i+1]+1:4,y<h-1?distance[i+w]+1:4);const t=Math.min(1,distance[i]/3);p[i*4+3]=128+Math.round(t*t*(3-2*t)*127);}
   x.putImageData(data,0,0);
  }
  this.detailPackCache.set(image,canvas);return canvas;
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  if(!this.detailEnabled||!this.detailReady||!this.reliefActive||boss||![7,8].includes(s.stage))return;
  const base=ppu.f_bgPatternTable?256:0,hashes=Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix)),m=this.worldMeta,hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();
  const eligibleTiles=new Uint8Array(1024),keys=s.stage===7?this.hangarFloorKeys:this.alienCapKeys;
  for(let id=0;id<256;id++)for(let pal=0;pal<4;pal++)eligibleTiles[id+pal*256]=keys.has(hashes[id]+'/'+pal*4)?1:0;
  let restored=0;
  for(let y=24;y<240;y++)for(let x=0;x<256;x++){
   const i=y*256+x,o=i*4,j=y*320+x+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j];
   if(!eligibleTiles[id+pal*64])continue;
   const wx=origin.x+x,map=s.maps[Math.floor(wx/256)],index=(y>>3)*32+((wx&255)>>3);if(!map)continue;
   const r=this.sourceRecords[map.recs[index]];
   // Only the observed hangar floor transition and unchanged alien ground
   // caps are scenery. Never apply this to claws, mouths, eyes or erasers.
   if(s.stage===7?!(r?.config===6&&r.id===17&&[80,81,82,157].includes(id)&&pal===0):!(r?.config===7&&[2,3,18,19].includes(id)&&pal===4&&id===map.ids[index]&&pal===map.pals[index]))continue;
   const owner=ppu.pixrendered[i]&255;if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
   if(m[o]!==255||m[o+2]!==0){m[o]=255;m[o+2]=0;restored++;}
  }
  if(s.stage===8){
   // Native body regions alone define this inward feather; no red tissue is
   // restored in an erased cell or extended into neighbouring empty space.
   const d=new Uint8Array(256*240);for(let i=0;i<d.length;i++)d[i]=m[i*4+2]===5?4:0;
   for(let y=0;y<240;y++)for(let x=0;x<256;x++){const i=y*256+x;d[i]=Math.min(d[i],x?d[i-1]+1:4,y?d[i-256]+1:4);}
   for(let y=239;y>=0;y--)for(let x=255;x>=0;x--){const i=y*256+x;d[i]=Math.min(d[i],x<255?d[i+1]+1:4,y<239?d[i+256]+1:4);if(m[i*4+2]===5)m[i*4+1]=d[i]*64-1;}
  }
  this.seamStats={stage:s.stage,restoredPixels:restored,method:'canonical native CHR + palette + source record; no state writes'};
 }
 bindWholeExtras(ppu,s,boss,origin,art,time,effects){
  super.bindWholeExtras(ppu,s,boss,origin,art,time,effects);
  const gl=this.gl,u=n=>gl.getUniformLocation(this.wholeProgram,n);
  const active=!!(this.detailEnabled&&this.detailReady&&this.reliefActive);
  const original=art.originalImage||art.image;
  const packed=active?this.packDetail(original):null;
  const target=packed||original;
  // Parent may just have rebound an unpacked painting after a room/stage
  // change. Track the exact source identity as well as the packed object.
  if(this.detailBoundTarget!==target||this.detailBoundArt!==art||this.detailBoundSource!==original){
   gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,this.wholeTextures[4]);
   // A stage change already installed the unpacked texture in the parent.
   // Re-upload only for a packed atlas or an in-place detail toggle.
   if(packed||!this.rawBound115)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,target);
   this.detailBoundTarget=target;this.detailBoundArt=art;this.detailBoundSource=original;
  }
  gl.uniform1f(u('detailPacked'),packed?1:0);gl.uniform1f(u('detailOn'),packed?1:0);
  gl.uniform2f(u('detailSourcePixels'),original.width,original.height);
  gl.uniform2f(u('detailAtlasPixels'),this.detailImage?.width||1,this.detailImage?.height||1);
  this.detailStats={enabled:!!packed,stage:s.stage,sourceUVDisplacement:0,samplers:8,packedWidth:target.width,packedHeight:target.height,sourceWidth:original.width,sourceHeight:original.height};
 }
 draw(...args){const result=super.draw(...args);this.depthStats={...this.depthStats,surfaces:this.detailStats};return result;}
}
