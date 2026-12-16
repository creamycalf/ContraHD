/* Reuse the installed hangar painting. Coordinates are in the atlas at 1/8 size.
   Cache only the two static states. The native nametable still owns the switch. */
(()=>{
 const surface=(width,height)=>Object.assign(document.createElement('canvas'),{width,height});
 function hatch(atlas,open){
  const c=surface(164,336),g=c.getContext('2d');
  g.scale(4,4);g.translate(4,10);
  const metal=(u,v,w,h,x,y,a,b)=>g.drawImage(atlas.compact?(u<512?atlas.door:atlas.compact):atlas,(u%512)*8+(atlas.compact?0:u>=512?4096:0),v*8-(atlas.compact?2048:0),w*8,h*8,x,y,a,b);
  const shade=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
  const halo=(x,y,r,colors)=>{
   const l=g.createRadialGradient(x,y,0,x,y,r);
   colors.forEach((c,i)=>l.addColorStop(i/(colors.length-1),c));
   shade(x-r,y-r,r*2,r*2,l);
  };
  // Recess runs behind the jambs. A second, smaller doorway gives the open state depth.
  // Local origin (188,112). Seat the assembly between the two wall columns.
  // The sloping deck occludes both states, including the last step of the walk.
  g.beginPath();g.moveTo(-4,-10);g.lineTo(37,-10);g.lineTo(37,70.5);
  g.lineTo(16,70.5);g.lineTo(-4,61);g.closePath();g.clip();
  shade(-4,-10,41,84,'#070b09');
  metal(540,428,4,31,-4,-10,4,83);
  metal(540,428,4,31,32,-10,4,83);
  metal(578,416,28,12,0,-10,32,10);
  shade(0,-10,32,10,'#080d0ead');
  if(open){
   metal(163,322,31,33,1,0,30,71);
   shade(3,4,26,61,'#000504a0');
   for(let i=0;i<4;i++)metal(551,513,24,3,3,60+i*3,26,1+i*.25);
  }else{
   // Scored steel leaf, patinated lower armour and inset service ribs.
   metal(579,415,29,103,1,0,30,73);
   for(let i=0;i<3;i++){
    metal(559,412,18,25,4,32+i*12,24,12);
    shade(4,32+i*12,24,12,'#190e09a6');
    metal(540,521,14,12,11,33+i*12,10,10);
   }
   const grad=g.createLinearGradient(0,0,32,0);
   ['#010403ec','#05080622','#00000042','#06090600','#000000fa'].forEach((v,i)=>grad.addColorStop(i/4,v));
   shade(1,0,30,73,grad);
   // Riveted compression collar. Compensate for the wider projection of the wall.
   g.save();g.translate(16,14.5);g.scale(.685,1);
   halo(0,1,16,['#000','#020100','#090504','#0000']);
   g.fillStyle='#130e09';g.beginPath();g.arc(0,0,13.6,0,2*Math.PI);g.fill();
   for(let i=0;i<12;i++){
    g.rotate(Math.PI/6);g.save();
    g.beginPath();g.moveTo(-3.5,-13);g.lineTo(3.1,-13);g.lineTo(2,-7);g.lineTo(-2,-7);g.closePath();g.clip();
    metal(527,421,9,10,-3.4,-13,6.8,6);
    metal(539,415,3,15,-3,-13,6,1);
    metal(559,412,3,4,-1.1,-12,2.2,2.2);
    shade(-4,-13,8,6,'#130f1066');g.restore();
   }
   halo(0,0,9,['#ffebb1','#ff992e','#ed3a0d','#aa1c02','#460c03','#090504','#09070800']);
   halo(-1,-2,4,['#fffedc','#ffba4366','#ff8c0000']);
   halo(0,0,15,['#ff692147','#ed390e24','#ff360000']);
   g.restore();
  }
  for(const flip of [false,true]){
   g.save();if(flip){g.translate(32,0);g.scale(-1,1)}
   metal(527,412,9,89,-1,-1,4,74);
   metal(539,413,3,44,2,0,1.5,73);
   for(const y of [-1,30,63])metal(527,412,9,8,-1,y,5,8);
   shade(-1,-1,5,74,'#12090050');g.restore();
  }
  metal(516,511,27,5,-1,-2,34,4);
  metal(516,511,27,5,-4,-10,41,3);
  metal(513,508,26,4,-1,68,34,3);
  const shadow=g.createLinearGradient(0,58,0,71);
  shadow.addColorStop(0,'#03060900');shadow.addColorStop(1,'#010405b0');
  shade(-4,58,41,13,shadow);
  // Share the wall's horizontal courses and bronze highlights.
  for(const y of [-7,28,51]){
   metal(527,412,9,8,-3,y,6,7);metal(527,412,9,8,29,y,6,7);
  }
  return c;
 }
 const proto=SceneRenderer088.prototype;
 window.hangar112=(r,x,open)=>{
  const atlas=r.worldStages[6].image;
  if(!r.trialScenes?.enabled||atlas.width!==4896||atlas.height!==4320){
   if(!r.hatchFallback114){
    r.hatchFallback114=Promise.all(['4096-2048','4096-4096','0-2048'].map(n=>r.load('../art/new-art-trial/stage-7/'+n+'.webp'))).then(([a,b,d])=>{
     const compact=surface(800,2272),g=compact.getContext('2d');
     g.drawImage(a,0,0);g.drawImage(b,0,2048);
     const proxy={compact,door:d};
     r.altDoor114=[hatch(proxy,false),hatch(proxy,true)];
    }).catch(e=>window.doorError114=String(e));
   }
   if(!r.altDoor114)return false;
   x.drawImage(r.altDoor114[Number(open)],184,102,41,84);return true;
  }
  if(r.hatch112?.atlas!==atlas)r.hatch112={atlas};
  const part=r.hatch112[open]??=hatch(atlas,open);
  x.drawImage(part,184,102,41,84);window.hatchAudit112={open,core:[204,129],material:'hangar'};return true;
 };
 // The upper spawners retain their native poses. Lose the square tile rim and
 // shade their undersides where they overlap the heart's vascular tissue.
 const membranes=new WeakMap();
 window.membrane112=img=>{
  if(membranes.has(img))return membranes.get(img);
  const c=surface(128,128),g=c.getContext('2d');
  g.drawImage(img,0,0);const px=g.getImageData(0,0,128,128),p=px.data;
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const o=(y*128+x)*4,dx=(x-64)/64;
   const top=11+14*dx*dx+4*Math.sin(x*.13);
   const edge=Math.min((y-top)/15,(127-y)/22,x/13,(127-x)/13);
   p[o+3]*=Math.max(0,Math.min(1,edge));
   p[o]*=.92;p[o+1]*=.76;p[o+2]=p[o+2]*.95+p[o]*.19;
  }
  g.putImageData(px,0,0);membranes.set(img,c);return c;
 };
 window.roots112=(r,x,heart)=>{
  const a=r.heartArteries066;
  x.save();x.translate(heart.x*4,heart.y*4);
  // Let the main vessels turn under the wall. Use the continuous edge of
  // the actual composite, including the current pulse, not tiled strips.
  // Source tendrils have naturally tapering alpha. Turn the free ends into
  // the wall instead of ending all of them at x=224.
  for(const [y,angle,scale] of [[-80,.32,.51],[71,-.38,.57],[298,.5,.49]]){
   x.save();x.globalAlpha*=.78;x.translate(224,y);x.rotate(angle);x.scale(-scale,scale);
   x.drawImage(a,0,46,260,195,-242,-90,260,195);x.restore();
  }
  x.restore();
 };
 const decorate=proto.decorateWholeFragment;
 proto.decorateWholeFragment=function(src){
  const s=decorate.call(this,src);
  const hook='vec2 livingAt(vec2 at,vec2 low,vec2 high,float original){return at;}';
  if(!s.includes(hook))throw Error('Missing foliage sample hook');
  // Only shade the lit metal already present in the native bridge cells.
  // Destroyed spans show sky or water, neither has the warm steel highlight.
  const graded=s.replace(/void\s+main\s*\(\s*(?:void)?\s*\)/,'void scene114()')+`
   void main(){
    scene114();
    vec2 q=origin+uv*vec2(256.,240.);
    if(sceneStage!=1.)return;
    // The left jamb crosses the boundary of the original 32px
    // mechanism cell. Its bottom and the connecting grass belong
    // to the intact plate, including under the opened passage.
    if(breeze112!=0.&&q.x>=3008.&&q.x<3248.&&q.y>=176.){
     vec2 at=(q+vec2(-2432.,720.))/960.;
     if(q.y>=206.)gl_FragColor.rgb=trialPainting(at).rgb*globalFade;
     else if(q.x>=3216.&&q.x<3232.)gl_FragColor.rgb=texture2D(originalPainting,at).rgb*globalFade;
    }
    // Expose the clean r6 plate through black negative space around the
    // rotating cell. Keep the central recess and opaque moving detail.
    if(breeze112!=0.&&q.x>=2176.&&q.x<2208.&&q.y>=48.&&q.y<80.){
     vec2 edge=abs(q-vec2(2192.,64.));
     vec3 c=gl_FragColor.rgb;
     float outside=smoothstep(8.,12.,max(edge.x,edge.y));
     float matte=1.-smoothstep(.012,.067,max(c.r,max(c.g,c.b)));
     vec2 at=(q+vec2(-1600.,480.))/960.;
     gl_FragColor.rgb=mix(c,trialPainting(at).rgb*globalFade,matte*outside);
    }
    // Attenuate only the repeated silver columns. Leave the opening moon,
    // shoreline and the separate animated water pass intact.
    float bridgeDist=min(abs(q.x-832.),abs(q.x-1120.));
    float fortDist=min(abs(q.x-3040.),abs(q.x-3120.));
    float reflection=max((1.-smoothstep(22.,54.,bridgeDist))*smoothstep(144.,162.,q.y),
                         (1.-smoothstep(14.,32.,fortDist))*smoothstep(221.,226.,q.y));
    if(reflection>0.){
     vec3 water=gl_FragColor.rgb;
     float light=dot(water,vec3(.21,.72,.07));
     float gain=1./(1.+max(0.,light-.09)*6.5);
     gl_FragColor.rgb=mix(water,water*gain*vec3(.58,.82,1.)+vec3(.0,.022,.05),reflection*smoothstep(.04,.32,light));
    }
    if(q.y<112.||q.y>=144.)return;
    if(!((q.x>=768.&&q.x<896.)||(q.x>=1056.&&q.x<1184.)))return;
    vec3 c=gl_FragColor.rgb;
    float lit=smoothstep(.22,.63,c.g)*smoothstep(.01,.09,c.r-c.b);
    float l=dot(c,vec3(.28,.58,.14));
    float rib=mod(q.x-(q.y-112.)*.42,8.);
    float bevel=.8+.26*smoothstep(.15,.8,rib)-.47*smoothstep(7.,7.9,rib);
    vec3 steel=vec3(.48,.61,.72)*l*bevel;
    steel+=vec3(.22,.25,.27)*smoothstep(.75,.96,l)*(.5+.5*cos(q.y*2.4));
    gl_FragColor.rgb=mix(c,steel,lit);
   }`;
  return graded.replace(hook,`
   uniform float breeze112,windTime112;
   float grove112(vec2 p,vec4 box){
    vec2 d=min(p-box.xy,box.zw-p);
    return smoothstep(0.,5.,min(d.x,d.y));
   }
   vec2 livingAt(vec2 at,vec2 low,vec2 high,float original){
    // Local cap corrections measured in world pixels, independent of
    // stretch and actor projection. Keep mechanical overlay coordinates.
    if(breeze112!=0.&&original<.5){
     vec2 pos=origin+uv*vec2(256.,240.);
     float cap=1.-smoothstep(4.,12.,abs(pos.y-208.));
     if(sceneStage==6.)at.y+=cap*2.*smoothstep(1900.,1960.,pos.x)/referenceSize.y;
     if(sceneStage==3.&&origin.y==0.)at.y-=cap*.75/referenceSize.y;
    }
    // The painted snow ridges sit below their native contact rows.
    // Register only the immediate cap, tapering out before the river.
    if(sceneStage==5.&&breeze112!=0.&&original<.5){
     float y=uv.y*240.+origin.y;
     float dy=2.*(1.-smoothstep(4.,14.,abs(y-112.)))+
              4.5*(1.-smoothstep(5.,15.,abs(y-144.)))+
              3.5*(1.-smoothstep(4.,14.,abs(y-176.)));
     at.y+=dy/referenceSize.y;
     // Round the short right lip of the second pine shelf into the last
     // supported stride, tapering to zero above the cap and below the rock.
     float x=origin.x+uv.x*256.;
     float lip=(1.-smoothstep(6.,31.,abs(x-1507.)))*(1.-smoothstep(8.,32.,abs(y-103.)));
     at+=vec2(-7.,2.)*lip/referenceSize;
    }
    if(breeze112<.5||original>.5)return at;
    vec2 w=origin+uv*vec2(256.,240.);
    float strength=0.,tip=0.;
    if(sceneStage==5.){
     vec2 p=at*vec2(576.,810.);
     float h=mod(p.y,135.);
     // Exclude the snow line, mountains, truck and river. Bounds follow the
     // six overlapping atlas strips. Phase is continuous across their joins.
     float trees=grove112(p,vec4(130,12,338,84))+
      grove112(p,vec4(202,136,263,192))+grove112(p,vec4(294,136,373,192))+
      grove112(p,vec4(52,312,128,352))+grove112(p,vec4(308,329,461,370))+
      grove112(p,vec4(448,279,576,370))+grove112(p,vec4(0,410,132,505))+
      grove112(p,vec4(120,457,286,505))+grove112(p,vec4(426,451,503,490))+
      grove112(p,vec4(486,406,576,464))+grove112(p,vec4(0,541,68,599))+
      grove112(p,vec4(63,604,161,640))+grove112(p,vec4(265,605,339,640))+
      grove112(p,vec4(345,552,456,623))+grove112(p,vec4(514,540,576,590))+
      grove112(p,vec4(0,675,91,736))+grove112(p,vec4(93,682,232,757))+
      grove112(p,vec4(232,726,265,774))+grove112(p,vec4(398,675,482,733));
     tip=1.-smoothstep(25.,103.,h);
     vec3 pine=trialPainting(at).rgb;
     float ice=smoothstep(.04,.23,pine.b-pine.r+.14*pine.g);
     strength=min(1.,trees)*tip*tip*.86*ice*(1.-smoothstep(70.,94.,w.y));
    }
    if(strength<.005)return at;
    float gust=sin(windTime112*1.65-w.x*.029+sin(w.y*.037))+.34*sin(windTime112*3.2-w.x*.065);
    float flutter=sin(windTime112*4.6+w.y*.36-w.x*.24);
    vec2 d=vec2(gust+flutter*.08*tip,0.)*strength;
    return clamp(at+d/referenceSize,(low+.15)/referenceSize,(high-.15)/referenceSize);
   }`);
 };
 const bind=proto.bindWholeExtras;
 proto.bindWholeExtras=function(...args){
  bind.apply(this,args);
  const stage=args[1].stage,enabled=!!(effects&&this.trialScenes?.enabled&&stage===5&&!window.disableBreeze112);
  this.gl.uniform1f(this.gl.getUniformLocation(this.wholeProgram,'breeze112'),enabled?1:([1,3,5,6].includes(stage)&&this.trialScenes?.enabled?-1:0));
  this.gl.uniform1f(this.gl.getUniformLocation(this.wholeProgram,'windTime112'),clock+(window.windOffset112||0));
  window.breezeAudit112={stage,enabled};
 };
})();

// Preserve the original pipes and wall. Rectify only the new door insert.
(()=>{
 const art=new Image();art.src='../art/scene-v123/hangar.png';
 const init=SceneRenderer088.prototype.init;
 SceneRenderer088.prototype.init=async function(...args){
  await Promise.all([init.apply(this,args),art.decode().catch(()=>{})]);
 };
 const prior=window.matchBands111;
 window.matchBands111=function(atlas,packing,stage){
  prior(atlas,packing,stage);
  if(stage===7&&atlas.width>1088)paintGate123(atlas,packing);
 };
 window.paintGate123=function(atlas,packing){
  if(atlas.hangar123||!art.naturalWidth)return;
  const c=document.createElement('canvas');c.width=262;c.height=292;
  const g=c.getContext('2d');
  for(let i=0;i<262;i++){
   const t=i/261,u=t<.34?t*.64/.34:t<.66?.64+(t-.34)*.55:.816+(t-.66)*.184/.34;
   const x=1200+262*u,top=467-98*u,base=680+45*u,mid=top+.44*(base-top);
   g.drawImage(art,x,top,1,mid-top,i,0,1,104);
   g.drawImage(art,x,mid,1,base-mid,i,104,1,188);
  }
  const a=atlas.getContext('2d'),k=atlas.width/(packing.core+2*packing.overlap);
  a.save();a.scale(k,k);a.translate(768,720);
  a.drawImage(c,184,102,41,72);
  // Continue the neighbouring tread across the threshold.
  a.drawImage(atlas, (768+135)*k,(720+173)*k,43*k,12*k,182,173,43,12);
  a.restore();
  atlas.hangar123=true;
 };
 window.openGate123=function(x){
  x.save();x.transform(41/262,0,0,72/292,184,102);
  x.beginPath();x.rect(19,28,180,253);x.clip();
  x.fillStyle='#060a09';x.fillRect(19,28,180,253);
  // Reuse the recess and deck from the same painting.
  x.drawImage(art,1238,493,60,146,19,28,51,253);
  x.drawImage(art,1250,493,34,146,169,28,30,253);
  x.drawImage(art,1000,677,190,34,19,253,180,28);
  const deep=x.createLinearGradient(19,0,199,0);
  ['#09090733','#030606cc','#050809','#040807ee','#1b17114d'].forEach((c,i)=>deep.addColorStop(i/4,c));
  x.fillStyle=deep;x.fillRect(19,28,180,253);
  x.restore();
 };
})();
