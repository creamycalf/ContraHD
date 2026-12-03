/* Native geometry stays fixed. Only water/foliage interiors move; new distant
 * scenery is permitted in stages 1/5 only, never over live mechanism masks.
 * Reuse unused registration unit 3 and the stage-1 damage unit 7 outside its
 * Boss zone: no extra texture-unit requirement, and no rewrite of room G. */
class LivingCampaignRenderer extends CampaignReliefRenderer {
 constructor(){super();this.atmosphereEnabled=true;this.farEnabled=true;this.farReady={};this.environmentData=new Uint8Array(256*240*4);this.atmosphereStats={};}
 silhouetteSky(seed,w,h){
  const n=w*h,morph=(input,r,expand)=>{
   const tmp=new Uint8Array(n),out=new Uint8Array(n);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=expand?0:1;for(let k=Math.max(0,x-r);k<=Math.min(w-1,x+r);k++)v=expand?Math.max(v,input[y*w+k]):Math.min(v,input[y*w+k]);tmp[y*w+x]=v;}
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){let v=expand?0:1;for(let k=Math.max(0,y-r);k<=Math.min(h-1,y+r);k++)v=expand?Math.max(v,tmp[k*w+x]):Math.min(v,tmp[k*w+x]);out[y*w+x]=v;}return out;
  };
  const fg=morph(morph(seed,3,true),2,false),d=new Uint8Array(n);for(let i=0;i<n;i++)d[i]=fg[i]?0:8;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;d[i]=Math.min(d[i],x?d[i-1]+1:8,y?d[i-w]+1:8);}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;d[i]=Math.min(d[i],x<w-1?d[i+1]+1:8,y<h-1?d[i+w]+1:8);}
  const sky=new Uint8Array(n);for(let i=0;i<n;i++)sky[i]=Math.round(Math.max(0,Math.min(1,(d[i]-.5)/3))*255);return sky;
 }
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  const helpers=`
   uniform float environmentMotion,farScene;
   vec4 environmentMask(){
    vec2 size=vec2(256.,240.),p=uv*size-.5,b=floor(p),f=fract(p);
    vec4 m=texture2D(registration,(floor(uv*size)+.5)/size);
    if(farScene>.5){
     float a=texture2D(registration,(b+.5)/size).b,c=texture2D(registration,(b+vec2(1.5,.5))/size).b;
     float d=texture2D(registration,(b+vec2(.5,1.5))/size).b,e=texture2D(registration,(b+1.5)/size).b;
     m.b=mix(mix(a,c,f.x),mix(d,e,f.x),f.y);
    }return m;
   }
   vec2 livingAt(vec2 at,vec2 low,vec2 high,float original){
    if(environmentMotion<.5||original>.5)return at;
    vec4 m=environmentMask();vec3 c=texture2D(painting,at).rgb;
    float green=smoothstep(.015,.13,c.g-max(c.r,c.b));
    float pine=sceneStage==5.?smoothstep(.12,.36,max(c.r,max(c.g,c.b)))*(1.-smoothstep(.08,.16,c.r-c.b)):0.;
    float leaf=max(green,pine)*m.g;
    vec2 world=origin+uv*vec2(256.,240.);
    float gust=sin(time*1.35+world.x*.018+sin(world.y*.024)*.7);
    vec2 wind=vec2(gust*.95,sin(time*1.1+world.x*.024)*.18)*leaf;
    return clamp(at+wind/referenceSize,(low+.15)/referenceSize,(high-.15)/referenceSize);
   }
   vec3 livingFlow(vec3 art,vec2 at,vec2 low,vec2 high,float original){
    if(environmentMotion<.5||original>.5)return art;
    vec4 m=environmentMask();if(m.r<.003)return art;
    vec3 c=texture2D(painting,at).rgb;float wet=m.r*smoothstep(.015,.14,c.b-max(c.r,c.g*.85));
    if(wet<.003)return art;
    // Two overlapping phases flow continuously in one direction. Each phase
    // is invisible when it wraps, so the waterfall never runs backward or
    // jumps; displacement shrinks before native banks and solid ledges.
    float phase=fract(time*.32),phase2=fract(phase+.5),w=1.-abs(phase*2.-1.);
    vec2 axis=sceneStage==3.?vec2(0.,1.):vec2(1.,0.);
    vec2 lo=(low+.15)/referenceSize,hi=(high-.15)/referenceSize;
    vec3 a=texture2D(painting,clamp(at-axis*(phase-.5)*8.*m.r/referenceSize,lo,hi)).rgb;
    vec3 b=texture2D(painting,clamp(at-axis*(phase2-.5)*8.*m.r/referenceSize,lo,hi)).rgb;
    return mix(art,mix(b,a,w),wet*.72);
   }
   vec3 distantAt(vec2 p){
    // A small overlap at each repeat joins the AI panorama without a snap.
    float x=fract((p.x+origin.x*.20)/512.)*.88;
    float y=clamp(farScene>2.?p.y/200.+.15:p.y/200.+.03,.001,.999);
    vec3 c=texture2D(destroyedPainting,vec2(x,y)).rgb;
    if(x<.12)c=mix(texture2D(destroyedPainting,vec2(x+.88,y)).rgb,c,smoothstep(0.,.12,x));
    return c;
   }
   vec3 livingArt(vec3 art,vec3 sourceColor,float original){
    if(original>.5||(environmentMotion<.5&&farScene<.5))return art;
    vec4 m=environmentMask();vec2 p=uv*vec2(256.,240.),world=origin+p;
    if(environmentMotion>.5){
     float wet=m.r*smoothstep(.02,.14,sourceColor.b-max(sourceColor.r,sourceColor.g*.85));
     // Advect small irregular highlights down waterfalls/across rivers;
     // retain painted foam rather than drawing equally spaced white bars.
     float axis=sceneStage==3.?world.y:world.x;
     float crossAxis=sceneStage==3.?world.x:world.y;
     float stream=sin(axis*.34-time*5.8+sin(crossAxis*.19)*2.1);
     float broken=sin(crossAxis*.61+sin(axis*.06-time)*1.4);
     art*=1.+wet*(stream*.065+broken*stream*.035);
     art+=vec3(.055,.105,.12)*wet*pow(max(0.,stream*broken),5.)*.48;
    }
    if(farScene>.5&&m.b>0.){
     float mask=0.;
     if(farScene<2.){
      float green=1.-smoothstep(.008,.07,sourceColor.g-max(sourceColor.r,sourceColor.b));
      float warm=1.-smoothstep(.015,.07,sourceColor.r-sourceColor.b);
      float forest=1.-smoothstep(1250.,1800.,world.x);
      mask=green*warm*forest*(1.-smoothstep(64.,88.,p.y));
     }else mask=1.-smoothstep(.035,.12,max(sourceColor.r,max(sourceColor.g,sourceColor.b)));
     art=mix(art,distantAt(p),mask*m.b);
    }
    return art;
   }
  `;
  const start='   vec3 registered(';
  if(!source.includes(start))throw Error('v041 registered hook missing');
  source=source.replace(start,helpers+'\n'+start);
  const at='vec2 at=clamp(p,lo+.15,hi-.15)/referenceSize;';
  if(!source.includes(at))throw Error('v041 sample hook missing');
  source=source.replace(at,at+'vec3 environmentSource=original>.5?texture2D(originalPainting,at).rgb:texture2D(painting,at).rgb;at=livingAt(at,lo,hi,original);');
  const end='return sceneRelief(art,at,lo,hi,original);';
  if(!source.includes(end))throw Error('v041 material hook missing');
  source=source.replace(end,'return livingArt(sceneRelief(livingFlow(art,at,lo,hi,original),at,lo,hi,original),environmentSource,original);');
  // Keep v040 byte-equivalent output when this version is disabled. Enhanced
  // motion replaces the earlier whole-category wobble only while enabled.
  source=source.replace('if(effects>.5&&cat==1.)motion=', 'if(effects>.5&&cat==1.&&environmentMotion<.5)motion=');
  source=source.replace('if(effects>.5&&cat==2.)motion=', 'if(effects>.5&&cat==2.&&environmentMotion<.5)motion=');
  source=source.replace('if(effects>.5&&cat==1.)art*=', 'if(effects>.5&&cat==1.&&environmentMotion<.5)art*=');
  return source;
 }
 async init(){
  await super.init();if(!this.gl)return;
  const gl=this.gl;
  this.paintAnalysis={};this.stageOneAnalyses=new Map();
  for(const [stage,image] of [[1,this.unifiedStageOne?.image||this.worldStages[0].image],[1,this.previousStageOne?.image||this.worldStages[0].image],[5,this.worldStages[4].image]]){
   const s=this.worldStages[stage-1];
   const c=document.createElement('canvas');[c.width,c.height]=s.registration.reference;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(image,0,0,c.width,c.height);
   const a={pixels:x.getImageData(0,0,c.width,c.height).data,width:c.width,height:c.height,pack:s.packing};
   if(stage===1){
    const w=c.width,h=c.height,n=w*h,seed=new Uint8Array(n);
    for(let i=0;i<n;i++){const p=i*4,r=a.pixels[p],g=a.pixels[p+1],b=a.pixels[p+2],y=Math.floor(i/w)%240;seed[i]=(g>10&&g-Math.max(r,b)>8)||(y>75&&r>12&&r>g*1.12&&r>b*1.3)?1:0;}
    // Close small dark gaps inside leaves and preserve thin warm trunks.
    // This is a silhouette matte, not rectangular per-column cut-outs.
    a.sky=this.silhouetteSky(seed,w,h);
    this.stageOneAnalyses.set(image,a);
   }
   if(stage===5){
    const n=c.width*c.height,bright=new Uint8Array(n),cluster=new Uint8Array(n);a.pines=new Uint8Array(n);
    for(let i=0;i<n;i++){const p=i*4;bright[i]=Math.max(a.pixels[p],a.pixels[p+1],a.pixels[p+2])>48&&a.pixels[p+2]>a.pixels[p]*.85?1:0;}
    // Nearby snowy branches form clusters; isolated painted stars do not.
    for(let y=2;y<c.height-2;y++)for(let xx=2;xx<c.width-2;xx++){const i=y*c.width+xx;cluster[i]=bright[i]&&bright[i-1]+bright[i+1]+bright[i-c.width]+bright[i+c.width]+bright[i-2]+bright[i+2]+bright[i-2*c.width]+bright[i+2*c.width]>=4?1:0;}
    for(let y=1;y<c.height-1;y++)for(let xx=1;xx<c.width-1;xx++){const i=y*c.width+xx;a.pines[i]=Math.max(cluster[i],cluster[i-1],cluster[i+1],cluster[i-c.width],cluster[i+c.width]);}
    a.sky=this.silhouetteSky(a.pines,c.width,c.height);
   }
   this.paintAnalysis[stage]=a;
  }
  await Promise.all([1,5].map(async stage=>{
   try{
    const image=await this.load('../art/v041-atmosphere/stage-'+stage+'-distant.png');
    const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,texture);
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);this.farReady[stage]={texture,width:image.width,height:image.height};
   }catch(error){this.farReady[stage]={error:String(error)};}
  }));
  const checkbox=document.getElementById('far-scenery');if(checkbox){checkbox.addEventListener('change',()=>{this.farEnabled=checkbox.checked;});if(![1,5].some(s=>this.farReady[s]?.texture)){checkbox.checked=false;checkbox.disabled=true;this.farEnabled=false;}}
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  const N=256*240,meta=this.worldMeta,codes=this.sourceSurface?.codes,tops=this.sourceSurface?.tops,data=this.environmentData;
  data.fill(0);this.environmentActive=!!(this.atmosphereEnabled&&this.terrainEnabled&&[1,3,5].includes(s.stage)&&!boss);
  if(!this.environmentActive){this.atmosphereStats={stage:s.stage,motion:false,far:false,waterPixels:0,foliagePixels:0,farCandidatePixels:0};return;}
  const solid=new Uint8Array(N),water=new Uint8Array(N);let hasWater=false;
  for(let i=0;i<N;i++){
   const cat=meta[i*4+2],y=Math.floor(i/256);solid[i]=codes?.[i]===1||codes?.[i]===3||meta[i*4]!==255||cat>=3||y<24?1:0;
   water[i]=!solid[i]&&cat===1?1:0;if(water[i])hasWater=true;
  }
  const distance=seed=>{
   const d=new Uint8Array(N);for(let i=0;i<N;i++)d[i]=seed[i]?0:16;
   for(let y=0;y<240;y++)for(let x=0;x<256;x++){const i=y*256+x;d[i]=Math.min(d[i],x?d[i-1]+1:16,y?d[i-256]+1:16);}
   for(let y=239;y>=0;y--)for(let x=255;x>=0;x--){const i=y*256+x;d[i]=Math.min(d[i],x<255?d[i+1]+1:16,y<239?d[i+256]+1:16);}return d;
  };
  const near=distance(solid);let insideWater=null;if(hasWater){const outside=new Uint8Array(N);for(let i=0;i<N;i++)outside[i]=water[i]?0:1;insideWater=distance(outside);}
  const analysis=s.stage===1?this.stageOneAnalyses?.get(s.image)||this.paintAnalysis?.[1]:this.paintAnalysis?.[s.stage],texel=(x,y)=>{
   if(!analysis)return -1;const p=analysis.pack,row=Math.max(0,Math.min(p.rows-1,Math.floor(x/p.core))),xx=Math.max(0,Math.min(analysis.width-1,Math.floor(x-row*p.core+p.overlap)));
   return (row*240+y)*analysis.width+xx;
  };
  let wp=0,lp=0,fp=0;
  for(let i=0;i<N;i++){
   if(solid[i])continue;const cat=meta[i*4+2],d=near[i],o=i*4;
   if(water[i]){data[o]=Math.round(Math.max(0,Math.min(insideWater[i]-1,d-2,7))/7*255);if(data[o])wp++;}
   const y=Math.floor(i/256),x=i%256,top=tops?.[x]??240,aboveCrown=Math.max(0,Math.min(1,(top-y-12)/8));
   const pine=s.stage===5?analysis?.pines?.[texel(origin.x+x,y)]||0:1;
   if(cat===2||s.stage===5&&cat===0){data[o+1]=Math.round(Math.max(0,Math.min(d-8,8))/8*255*aboveCrown*pine);if(data[o+1])lp++;}
   // One-way native platforms have collision only at their top, not through
   // the painted rock below. Protect the whole column beneath that top.
   const skyHeight=s.stage===1?148:190;
   const silhouette=[1,5].includes(s.stage)?(analysis?.sky?.[texel(origin.x+x,y)]??0)/255:1;
   const aboveSky=Math.max(0,Math.min(1,(Math.min(top-3,skyHeight)-y)/6))*silhouette;
   if(cat!==1&&[1,5].includes(s.stage)){data[o+2]=Math.round(Math.max(0,Math.min(d-3,5))/5*255*aboveSky);if(data[o+2])fp++;}
   data[o+3]=Math.round(d/16*255);
  }
  this.atmosphereStats={stage:s.stage,motion:!!this.environmentEffects,far:false,waterPixels:wp,foliagePixels:lp,farCandidatePixels:fp,foregroundCoordinateWarp:false};
 }
 bindWholeExtras(ppu,s,boss,origin,art,time,effects){
  const gl=this.gl,p=this.wholeProgram,u=n=>gl.getUniformLocation(p,n);
  // Parent has just uploaded its legacy UV field. The field is unused since
  // v036; replace only this GPU texture with native-screen environment masks.
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,this.wholeTextures[3]);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,240,0,gl.RGBA,gl.UNSIGNED_BYTE,this.environmentData);
  gl.uniform1f(u('environmentMotion'),this.environmentActive&&effects?1:0);
  gl.uniform1f(u('sceneStage'),s.stage);
  const far=!!(this.environmentActive&&this.farEnabled&&this.farReady[s.stage]?.texture&&[1,5].includes(s.stage)&&!boss&&(s.stage!==1||origin.x<1856));
  if(far){gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,this.farReady[s.stage].texture);}
  gl.uniform1f(u('farScene'),far?s.stage:0);this.atmosphereStats.far=far;this.atmosphereStats.farCameraRate=far?.20:0;
 }
 draw(...args){
  this.terrainEnabled=args[7]!==false;this.environmentEffects=args[5];
  const result=super.draw(...args);this.depthStats={...this.depthStats,atmosphere:this.atmosphereStats,independentRearPlane:!!this.atmosphereStats.far};return result;
 }
}
