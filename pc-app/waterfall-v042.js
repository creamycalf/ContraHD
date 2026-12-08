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
   vec3 livingFlow(vec3 art,vec2 at,vec2 low,vec2 high,float original){return art;}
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
  if(!this.environmentActive)return super.bindWholeExtras(...args);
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
  if(!this.environmentActive)return;
  const d=this.environmentData;let foamPixels=0;
  for(let y=0;y<240;y++)for(let x=0;x<256;x++){
   const o=(y*256+x)*4;d[o+1]=0;if(!d[o])continue;
   let down=16;for(let k=1;k<16&&y+k<240;k++)if(!d[((y+k)*256+x)*4]){down=k;break;}
   d[o+1]=Math.round(Math.max(0,(12-down)/12)*d[o]);if(d[o+1])foamPixels++;
  }
  this.atmosphereStats={...this.atmosphereStats,foliagePixels:0,foamPixels,sourceUVDisplacement:0,waterMethod:'advected procedural sheets, droplets and boundary foam',treeMotion:false};
 }
}
