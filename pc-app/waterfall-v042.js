/* Moving water is synthesized in world coordinates. The source painting is
 * always sampled at its fixed registered UV: no water/tree/terrain warping.
 * Only native water interiors receive the new film; actors stay in front. */
class FlowingWaterRenderer extends LivingCampaignRenderer {
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  const start=source.indexOf('   vec2 livingAt('),end=source.indexOf('   vec3 distantAt(',start);
  if(start<0||end<0)throw Error('v042 fixed-coordinate water hook missing');
  source=source.slice(0,start)+`
   float waterHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float waterNoise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(waterHash(i),waterHash(i+vec2(1.,0.)),f.x),mix(waterHash(i+vec2(0.,1.)),waterHash(i+1.),f.x),f.y);
   }
   float waterDetail(vec2 p){return waterNoise(p)*.57+waterNoise(p*2.13+7.2)*.28+waterNoise(p*4.27+31.6)*.15;}
   vec2 livingAt(vec2 at,vec2 low,vec2 high,float original){return at;}
   vec3 livingFlow(vec3 art,vec2 at,vec2 low,vec2 high,float original){
    if(environmentMotion<.5||original>.5)return art;
    vec4 m=environmentMask();if(m.r<.003)return art;
    vec3 c=texture2D(painting,at).rgb;
    float blue=smoothstep(-.025,.075,c.b-c.r)*smoothstep(-.015,.095,c.b-c.g*.88);
    float wet=m.r*blue;if(wet<.003)return art;
    vec2 world=origin+uv*vec2(256.,240.);
    vec2 q=sceneStage==3.?world:world.yx;
    // All water features travel positively down the fall (or along a river).
    // Different sheets have different velocities; nothing oscillates back.
    float speed=sceneStage==3.?72.:23.;
    float a=waterDetail(vec2(q.x*.19,(q.y-time*speed)*.044));
    float b=waterDetail(vec2(q.x*.42+18.,(q.y-time*speed*1.31)*.085));
    float deep=waterDetail(vec2(q.x*.075,(q.y-time*speed*.63)*.023));
    float threads=smoothstep(.32,.74,a)*(.60+.40*b);
    float broken=smoothstep(.46,.73,b)*smoothstep(.32,.67,a);
    vec3 film=mix(vec3(.055,.19,.27),vec3(.20,.48,.60),deep);
    film=mix(film,vec3(.64,.84,.89),threads*.85);
    film+=vec3(.23,.28,.29)*broken;
    // Small entrained droplets fall faster than the water sheet. Their
    // hashed births and lengths avoid repeated horizontal stripes.
    vec2 cells=vec2(q.x/3.7,(q.y-time*speed*1.65)/15.);
    vec2 cell=floor(cells),f=fract(cells);float h=waterHash(cell);
    float drop=(1.-smoothstep(.018,.07,abs(f.x-(.2+h*.6))))*(1.-smoothstep(.1,.42,abs(f.y-.5)))*step(.76,h);
    film+=vec3(.19,.23,.24)*drop;
    // At a native water boundary the sheet breaks into churning foam/mist.
    float churn=waterDetail(vec2(q.x*.20-time*1.7,q.y*.19-time*7.));
    float foam=m.g*smoothstep(.29,.72,churn);
    film=mix(film,vec3(.65,.82,.82),foam*.65);
    // Retain the painted fall's large-scale lighting and contact shadows.
    // A completely opaque flat curtain reads as a second pasted layer.
    film=mix(film,art,.35);
    return mix(art,film,wet*.94);
   }
  `+source.slice(end);
  const a=source.indexOf('    if(environmentMotion>.5){',source.indexOf('   vec3 livingArt(')),b=source.indexOf('    if(farScene>.5',a);
  if(a<0||b<0)throw Error('v042 old highlight hook missing');
  source=source.slice(0,a)+source.slice(b);
  // Earlier category-wide water and foliage offsets must stay off even
  // when the new environment checkbox is disabled.
  source=source.replaceAll('&&environmentMotion<.5)motion=','&&false)motion=');
  source=source.replaceAll('&&environmentMotion<.5)art*=','&&false)art*=');
  source=source.replace('sceneRelief(livingFlow(art,at,lo,hi,original),at,lo,hi,original)','livingFlow(sceneRelief(art,at,lo,hi,original),at,lo,hi,original)');
  // Interpolate coverage within native water cells, retaining zero coverage
  // in every protected native cell. Far scenery keeps the previous matte.
  source=source.replace('    if(farScene>.5){',`    if(m.r>0.){
     vec2 v=(b+.5)/size;
     vec2 ab=texture2D(registration,v).rg,cd=texture2D(registration,v+vec2(1.,0.)/size).rg;
     vec2 ef=texture2D(registration,v+vec2(0.,1.)/size).rg,gh=texture2D(registration,v+vec2(1.,1.)/size).rg;
     m.rg=mix(mix(ab,cd,f.x),mix(ef,gh,f.x),f.y);
    }
    if(farScene>.5){`);
  return source;
 }
 bindWholeExtras(...args){
  const d=this.environmentData,codes=this.sourceSurface?.codes;
  // Protect the full two-native-pixel square around every solid edge,
  // including diagonal corners that the parent's Manhattan distance misses.
  if(codes)for(let y=0;y<240;y++)for(let x=0;x<256;x++){
   const o=(y*256+x)*4;if(!d[o])continue;let protectedEdge=false;
   for(let dy=-2;dy<=2&&!protectedEdge;dy++)for(let dx=-2;dx<=2;dx++){
    const xx=x+dx,yy=y+dy;if(xx<0||xx>=256||yy<0||yy>=240)continue;
    if(codes[yy*256+xx]===1||codes[yy*256+xx]===3){protectedEdge=true;break;}
   }
   if(protectedEdge)d[o]=d[o+1]=0;
  }
  // Later native-state repairs also write this mask. Apply protection at
  // upload time, after those repairs, rather than in the parent builder.
  return super.bindWholeExtras(...args);
 }
 buildWholeState(...args){
  super.buildWholeState(...args);
  const d=this.environmentData;let foamPixels=0;
  for(let y=0;y<240;y++)for(let x=0;x<256;x++){
   const o=(y*256+x)*4;d[o+1]=0;if(!d[o])continue;
   let down=16;for(let k=1;k<16&&y+k<240;k++)if(!d[((y+k)*256+x)*4]){down=k;break;}
   d[o+1]=Math.round(Math.max(0,(12-down)/12)*d[o]);if(d[o+1])foamPixels++;
  }
  this.atmosphereStats={...this.atmosphereStats,foliagePixels:0,foamPixels,sourceUVDisplacement:0,waterMethod:'advected procedural sheets, droplets and boundary foam',treeMotion:false};
 }
}
