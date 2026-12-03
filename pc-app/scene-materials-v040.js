/* Scene-local relief lighting, not a displaced or independently scrolling image.
 * Existing paintings, native silhouettes, destruction and UVs stay unchanged.
 * Luminance-derived relief is a presentation approximation, not new geometry. */
class CampaignReliefRenderer extends UnifiedPreviewRenderer {
 constructor(){
  super();this.reliefEnabled=true;this.reliefStats={};
  this.sceneProfiles=[
   {name:'jungle',key:[1.08,1.01,.86],fill:[.66,.84,.88],relief:1.5,gloss:.16,air:.09},
   {name:'base-one',key:[.92,1.02,1.12],fill:[.68,.78,1.02],relief:1.1,gloss:.52,air:.055},
   {name:'waterfall',key:[.94,1.05,1.08],fill:[.58,.82,.96],relief:1.75,gloss:.28,air:.105},
   {name:'base-two',key:[1.08,.96,.88],fill:[.67,.79,.94],relief:1.2,gloss:.48,air:.05},
   {name:'snow',key:[.91,1.02,1.14],fill:[.57,.77,1.04],relief:1.25,gloss:.2,air:.065},
   {name:'energy',key:[1.08,.99,.86],fill:[.57,.79,1.0],relief:1.45,gloss:.55,air:.07},
   {name:'hangar',key:[1.12,.99,.79],fill:[.58,.79,.92],relief:1.4,gloss:.5,air:.07},
   {name:'alien',key:[1.08,.88,1.04],fill:[.65,.62,.96],relief:1.65,gloss:.3,air:.075}
  ];
 }
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  const helpers=`
   uniform float reliefOn,sceneStage,reliefStrength,sceneGloss,sceneAir;
   uniform vec3 sceneKey,sceneFill;
   uniform vec4 sceneFlash0,sceneFlash1;
   float sceneLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
   vec3 sceneSample(vec2 at,vec2 lo,vec2 hi,float original){
    at=clamp(at,lo,hi);
    if(unifiedBossDamage>.5&&original<.5){
     float damage=texture2D(stateMap,(floor(uv*vec2(256.,240.))+.5)/vec2(256.,240.)).g;
     if(damage>0.)return texture2D(destroyedPainting,at).rgb;
    }
    return original>.5?texture2D(originalPainting,at).rgb:texture2D(painting,at).rgb;
   }
   float sceneHeight(vec2 at,vec2 lo,vec2 hi,float original){
    return sqrt(max(.001,sceneLuma(sceneSample(at,lo,hi,original))));
   }
   vec3 sceneRelief(vec3 c,vec2 at,vec2 low,vec2 high,float original){
    if(reliefOn<.5)return c;
    vec2 lo=(low+.15)/referenceSize,hi=(high-.15)/referenceSize;
    vec2 dx=vec2(1.15,0.)/referenceSize,dy=vec2(0.,1.15)/referenceSize;
    float h=sceneHeight(at,lo,hi,original);
    float l=sceneHeight(at-dx,lo,hi,original),r=sceneHeight(at+dx,lo,hi,original);
    float t=sceneHeight(at-dy,lo,hi,original),b=sceneHeight(at+dy,lo,hi,original);
    // Two scales avoid embossing every painted grain into a sharp ridge.
    float wl=sceneHeight(at-dx*3.,lo,hi,original),wr=sceneHeight(at+dx*3.,lo,hi,original);
    float wt=sceneHeight(at-dy*3.,lo,hi,original),wb=sceneHeight(at+dy*3.,lo,hi,original);
    float lum=sceneLuma(c),green=smoothstep(.01,.14,c.g-max(c.r,c.b));
    float blue=smoothstep(.025,.20,c.b-c.r),purple=smoothstep(.025,.20,c.b-c.g);
    float metal=sceneStage==2.||sceneStage==4.||sceneStage==6.||sceneStage==7.?1.:original*.75;
    float water=sceneStage==3.?blue:0.;
    float relief=reliefStrength*mix(1.,.55,green)*mix(1.,.3,water);
    vec2 slope=vec2((r-l)*.65+(wr-wl)*.35,(b-t)*.65+(wb-wt)*.35);
    vec3 n=normalize(vec3(-slope*relief*2.15,1.));
    vec3 key=normalize(vec3(-.42,-.62,.78));
    float ndl=dot(n,key),flatResponse=key.z;
    float volume=clamp(1.+(ndl-flatResponse)*1.25,.62,1.18);
    float cavity=clamp((wl+wr+wt+wb)*.25-h-.055,0.,.3);
    float ao=1.-cavity*mix(.85,1.15,metal);
    float nearSurface=smoothstep(.065,.34,lum);
    // Existing dark recesses receive cool indirect light; silhouettes remain
    // dark and intact. No new screen rectangle, rear card or depth warp.
    vec3 indirect=mix(sceneFill,sceneKey,nearSurface*.78+.12);
    float saturation=sceneStage==3.?.86:sceneStage==8.?.94:.96;
    vec3 albedo=mix(vec3(lum),c,saturation);
    vec3 outColor=albedo*indirect*volume*ao;
    float roughness=mix(.8,.37,metal);roughness=mix(roughness,.30,water);
    vec3 halfLight=normalize(key+vec3(0.,0.,1.));
    float highlight=pow(max(0.,dot(n,halfLight)),mix(12.,42.,1.-roughness));
    // Remove the flat response, retaining only relief-facing reflection.
    float flatHighlight=pow(halfLight.z,mix(12.,42.,1.-roughness));
    outColor+=sceneKey*max(0.,highlight-flatHighlight)*sceneGloss*mix(.25,1.,metal+water)*nearSurface;
    float air=sceneAir*(1.-nearSurface)*smoothstep(.012,.12,lum);
    outColor=mix(outColor,sceneFill*.105,air);
    if(sceneStage==8.)outColor+=vec3(.025,.003,.035)*purple*lum;
    return clamp(outColor,vec3(0.),vec3(1.));
   }
   vec3 sceneFlash(vec3 c,vec2 p,vec4 light){
    float falloff=1.-smoothstep(0.,light.z,length((p-light.xy)*vec2(1.,1.15)));
    // Multiplicative illumination cannot reveal erased cells or black voids.
    return c*(1.+vec3(1.,.46,.16)*falloff*falloff*light.w);
   }
  `;
  const hook='}return art;';
  if(!source.includes(hook))throw Error('v040 unified relief hook no longer matches');
  source=source.replace('   vec3 registered(',helpers+'\n   vec3 registered(');
  source=source.replace(hook,'}return sceneRelief(art,at,lo,hi,original);');
  const final='    gl_FragColor=vec4(art,1.);';
  if(!source.includes(final))throw Error('v040 final lighting hook no longer matches');
  return source.replace(final,`    if(reliefOn>.5){
     // Live mechanisms were composed after the painting. Share the ambient
     // light without changing their native alpha, animation or silhouette.
     if(cat==3.||cat==4.||cat==6.)art*=mix(sceneFill,sceneKey,.78);
     art=sceneFlash(sceneFlash(art,p,sceneFlash0),p,sceneFlash1);
    }
    gl_FragColor=vec4(art,1.);`);
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  const gl=this.gl,p=this.wholeProgram,u=name=>gl.getUniformLocation(p,name),profile=this.sceneProfiles[s.stage-1];
  const active=!!(this.reliefActive&&profile);gl.useProgram(p);gl.uniform1f(u('reliefOn'),active?1:0);
  if(!active)return;
  gl.uniform1f(u('sceneStage'),s.stage);gl.uniform3f(u('sceneKey'),...profile.key);gl.uniform3f(u('sceneFill'),...profile.fill);
  gl.uniform1f(u('reliefStrength'),profile.relief);gl.uniform1f(u('sceneGloss'),profile.gloss);gl.uniform1f(u('sceneAir'),profile.air);
  const flashes=[];
  if(this.sceneEffects&&typeof actors!=='undefined')for(let e=2;e<26;e++){
   const pose=ContraJP.getEntity(ppu,e);if(!pose)continue;
   const sprite=actors.resolveEnemy(ppu.nes,pose,e-10);
   if(!actors.isBlast(sprite))continue;
   flashes.push({x:pose.x+pose.w/2,y:pose.y+pose.h/2,radius:Math.max(28,Math.min(68,pose.w*2)),power:[57,58].includes(sprite.code)?.06:.20});
  }
  flashes.sort((a,b)=>b.power-a.power);
  for(let i=0;i<2;i++){const f=flashes[i];gl.uniform4f(u('sceneFlash'+i),f?.x||0,f?.y||0,f?.radius||1,f?.power||0);}
  this.reliefStats={enabled:true,stage:s.stage,profile:profile.name,originalCoordinates:true,independentRearPlane:false,foregroundWarp:false,flashCount:Math.min(2,flashes.length),boss};
 }
 draw(...args){
  this.reliefActive=!!(this.reliefEnabled&&this.depthEnabled&&this.depthReady&&args[7]!==false);
  this.sceneEffects=args[5];this.reliefStats={enabled:false};
  const result=super.draw(...args);
  this.depthStats={...this.depthStats,enabled:this.reliefActive,stage:args[2]+1,relief:this.reliefStats,independentRearPlane:false,foregroundWarp:false};
  return result;
 }
}
