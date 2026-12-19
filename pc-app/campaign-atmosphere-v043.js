/* Eight stage-local environments. All geometry and registered source UVs are
 * fixed. Texture 3 alpha carries contact lighting, never collision changes. */
class CinematicCampaignRenderer extends FlowingWaterRenderer {
 constructor(){super();this.cinematicEnabled=true;this.weatherEnabled=true;this.contactStats={};}
 async init(){await super.init();const c=document.getElementById('campaign-weather');if(c)c.addEventListener('change',()=>{this.weatherEnabled=c.checked;});}
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  const helper=`
   uniform float cinematicOn,weatherOn;
   uniform vec4 nativeHeat0,nativeHeat1;
   float contactShade(vec2 p){
    float a=texture2D(registration,(floor(p)+.5)/vec2(256.,240.)).a*255.;
    return a>127.5?(a-128.)/127.:0.;
   }
   vec3 cinematicScene(vec3 c,vec2 p,float cat,float nativeArt){
    if(cinematicOn<.5||nativeArt<.99||p.y<24.||cat>=3.)return c;
    vec4 env=environmentMask();float a=env.a*255.;
    float shade=a>127.5?(a-128.)/127.:0.;
    float air=a<127.5?a/127.:0.;
    float lum=dot(c,vec3(.2126,.7152,.0722));
    // Native ledges cast soft contact shadows into the painted side wall.
    // The warm lip and cool side establish thickness without extruding the
    // silhouette, moving a landing point or displacing an image sample.
    float lip=max(0.,contactShade(p+vec2(0.,3.))-shade)*.16;
    float stone=1.-smoothstep(.02,.15,c.b-c.r);
    float foliage=smoothstep(.025,.17,c.g-max(c.r,c.b));
    c*=1.-shade*.27*mix(.55,1.,stone)*(1.-foliage);
    c+=c*(vec3(1.)-c)*lip*.50*stone*(1.-foliage);
    float dark=1.-smoothstep(.045,.23,max(c.r,max(c.g,c.b)));
    vec3 haze=sceneStage==8.?vec3(.067,.035,.095):sceneFill*.10;
    c=mix(c,haze,air*dark*.20);
    // Broad stable material response gives panels and rock faces volume;
    // no animated bump/normal displacement or full-screen colour card.
    vec3 halfLit=mix(sceneFill,sceneKey,smoothstep(.08,.62,lum));
    c*=mix(vec3(1.),halfLit,sceneStage==2.||sceneStage==4.||sceneStage==6.||sceneStage==7.?.18:.12);
    if(weatherOn>.5){
     float pulse=.5+.5*sin(time*2.1+dot(origin+p,vec2(.018,.007)));
     float blue=smoothstep(.07,.27,c.b-max(c.r,c.g*.85));
     float warm=smoothstep(.07,.32,c.r-c.b);
     if(sceneStage==2.||sceneStage==4.||sceneStage==7.)c+=vec3(.025,.052,.075)*blue*pulse*.60;
     if(sceneStage==6.)c*=1.+vec3(.09,.028,.003)*warm*(.45+.55*pulse);
     if(sceneStage==8.){
      float purple=smoothstep(.03,.20,c.b-c.g);
      c+=vec3(.031,.006,.046)*purple*(.25+.75*pulse);
     }
     if(sceneStage==1.||sceneStage==3.||sceneStage==8.){
      float storm=mod(time,18.)-12.2;
      float flash=storm>=0.&&storm<.68?exp(-storm*12.)+.45*exp(-pow((storm-.31)/.05,2.)):0.;
      float reach=1.-smoothstep(10.,150.,length(p-vec2(166.,67.)));
      c*=1.+(sceneStage==8.?vec3(.13,.05,.20):vec3(.07,.12,.16))*flash*reach;
     }
     for(int i=0;i<2;i++){
      vec4 light=i==0?nativeHeat0:nativeHeat1;
      float f=1.-smoothstep(0.,light.z,length(p-light.xy));
      c*=1.+vec3(1.,.35,.06)*f*f*light.w;
     }
    }
    return clamp(c,0.,1.);
   }
  `;
  const hook='   vec3 registered(';if(!source.includes(hook))throw Error('v043 scene hook missing');
  source=source.replace(hook,helper+'\n'+hook);
  return source.replace('    gl_FragColor=vec4(art,1.);','    art=cinematicScene(art,p,cat,m.r);\n    gl_FragColor=vec4(art,1.);');
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  const data=this.environmentData,codes=this.sourceSurface?.codes,meta=this.worldMeta;let shadowPixels=0,airPixels=0;
  // Parent only builds masks in stages 1/3/5. Here alpha is deliberately
  // filled in every stage, while RGB water/foam/far channels stay intact.
  const shadows=this.shadow144??=Uint8Array.from({length:20},(_,dy)=>{const ramp=Math.min(1,dy/5),fade=Math.max(0,Math.min(1,(20-dy)/6)),shadow=ramp*ramp*(3-2*ramp)*Math.exp(-Math.max(0,dy-5)/6)*fade;return 128+Math.round(shadow*127);});
  const last=this.edges144??=new Int16Array(256);last.fill(-100);
  const enabled=this.cinematicEnabled&&this.reliefActive,air=this.air149??=Uint8Array.from({length:240},(_,dy)=>Math.round(Math.min(1,dy/64)*72));
  for(let y=0;y<240;y++){
   for(let x=0;x<256;x++){
    const i=y*256+x,o=i*4,code=codes?.[i]||0,prev=y?codes?.[i-256]||0:0;
    if(y>=28&&(code===1||code===3)&&prev!==1&&prev!==3)last[x]=y+4;
    data[o+3]=0;if(!enabled||y<24||meta[o]!==255||meta[o+2]>=3)continue;
    const lastEdge=last[x],dy=y-lastEdge;
    if(dy>=1&&dy<20){data[o+3]=shadows[dy];shadowPixels++;}
    else if(code===0||code===2){data[o+3]=lastEdge<0?72:dy<0?0:air[dy];airPixels++;}
   }
  }
  this.contactStats={stage:s.stage,enabled:!!(this.cinematicEnabled&&this.reliefActive),shadowPixels,airPixels,sourceUVDisplacement:0,nativeGeometryUnchanged:true};
 }
 bindWholeExtras(ppu,s,boss,origin,art,time,effects){
  super.bindWholeExtras(ppu,s,boss,origin,art,time,effects);
  const gl=this.gl,u=n=>gl.getUniformLocation(this.wholeProgram,n),active=this.cinematicEnabled&&this.reliefActive;
  gl.uniform1f(u('cinematicOn'),active?1:0);gl.uniform1f(u('weatherOn'),active&&this.weatherEnabled&&effects?1:0);
  const fires=[];
  if(active&&effects&&this.weatherEnabled&&s.stage===6&&typeof actors!=='undefined')for(let e=2;e<26;e++){
   const p=ContraJP.getEntity(ppu,e);if(!p)continue;const pose=actors.resolveEnemy(ppu.nes,p,e-10);
   if(pose&&[191,192,193,194].includes(pose.code)&&/cold-heat-hazards/.test(pose.source))fires.push({x:p.x+p.w/2,y:p.y+p.h/2,r:Math.max(24,p.w*2),power:.19+.035*Math.sin(time*13+e)});
  }
  for(let i=0;i<2;i++){const f=fires[i];gl.uniform4f(u('nativeHeat'+i),f?.x||0,f?.y||0,f?.r||1,f?.power||0);}
  this.contactStats.nativeHeatLights=Math.min(2,fires.length);
 }
 draw(...args){const result=super.draw(...args);this.depthStats={...this.depthStats,cinematic:this.contactStats};return result;}
}

/* Native-state-aware background decoration, composited before every actor.
 * Seeded analytic trajectories use the game's paused native-frame clock. */
class CampaignWeatherParticles extends GentleEnvironmentParticles {
 constructor(){super();this.enabled=true;this.lastWeather={};}
 paint(ctx,stage,time,camera,nes,surface,renderer){
  this.lastWeather={stage:stage+1,enabled:false,leaves:0,snow:0,dust:0,embers:0,mist:0,meteors:0,lightning:0,spores:0,arc:0};
  if(!this.enabled||!renderer.weatherEnabled||!renderer.cinematicEnabled){super.paint(ctx,stage,time,camera,nes,surface,renderer);return;}
  if(nes.cpu.mem[0x2c]!==4||!renderer.wholeStats)return;
  const meta=renderer.worldMeta,env=renderer.environmentData,codes=surface.codes,tops=surface.tops,origin=renderer.wholeStats.origin,mod=(a,n)=>(a%n+n)%n;
  const safe=(x,y,r=1,water=false,sky=false)=>{
   for(let yy=Math.floor(y-r);yy<=Math.ceil(y+r);yy++)for(let xx=Math.floor(x-r);xx<=Math.ceil(x+r);xx++){
    if(xx<5||xx>=251||yy<26||yy>=224)return false;const i=yy*256+xx,o=i*4;
    if(meta[o]!==255||meta[o+2]>=3||codes[i]===1||codes[i]===3)return false;
    if(water){if(!env[o])return false;}
    else if(y+r>tops[xx]-5)return false;
    if(sky&&env[o+2]<100)return false;
   }return true;
  };
  const dot=(x,y,r,color,alpha)=>{ctx.globalAlpha=alpha;ctx.fillStyle=color;ctx.beginPath();ctx.arc(x*4,y*4,r*4,0,Math.PI*2);ctx.fill();};
  const line=(a,b,color,alpha,width=1.1)=>{
   ctx.strokeStyle=color;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a[0]*4,a[1]*4);ctx.lineTo(b[0]*4,b[1]*4);
   ctx.globalAlpha=alpha*.20;ctx.lineWidth=width*3;ctx.stroke();ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.stroke();
  };
  this.lastWeather.enabled=true;ctx.save();ctx.beginPath();ctx.rect(20,104,984,792);ctx.clip();
  // Separate speeds, sizes and camera rates give genuine near/far motion.
  const count=stage===4&&window.fxClaude?.enabled?0:stage===4?66:[0,2].includes(stage)?17:stage===7?18:14;
  for(let i=0;i<count;i++){
   const near=i%3===0,rate=near?.72:.22,snow=stage===4,leaf=[0,2].includes(stage),spore=stage===7;
   const speed=snow?(near?13:6):leaf?(near?7:3):spore?-2.2:-3.4;
   const x=mod(i*73.193+time*(snow?3:leaf?2.5:1.1)-origin.x*rate+Math.sin(time*.65+i*1.9)*(near?5:2),246)+5;
   const y=mod(i*39.71+time*speed-origin.y*rate,198)+26,r=snow?(near?.63:.30):leaf?.8:.26;
   if(!safe(x,y,r+1))continue;
   if(leaf){
    ctx.save();ctx.translate(x*4,y*4);ctx.rotate(Math.sin(time*.9+i)*1.2);ctx.scale(.28+.72*Math.abs(Math.cos(time*1.1+i)),1);ctx.globalAlpha=near?.72:.40;ctx.fillStyle=i%4?'#94aa54':'#b8a361';ctx.beginPath();ctx.moveTo(-4,0);ctx.quadraticCurveTo(0,-3,4,0);ctx.quadraticCurveTo(0,3,-4,0);ctx.fill();ctx.strokeStyle='#d8d29b';ctx.lineWidth=.6;ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(3,0);ctx.stroke();ctx.restore();this.lastWeather.leaves++;
   }else{dot(x,y,r,snow?'#e7f4ff':spore?'#bc88d2':'#d1c6a4',snow?(near?.73:.38):.38);this.lastWeather[snow?'snow':spore?'spores':'dust']++;}
  }
  // Water spray stays in native water interiors; it cannot obscure a ledge.
  if(stage===2)for(let i=0;i<26;i++){
   const x=mod(i*57.31+Math.sin(time*.8+i)*3-origin.x*.7,244)+6,y=mod(i*29.71-time*(3+i%3)-origin.y*.9,188)+30;
   if(!safe(x,y,2.5,true))continue;
   const g=ctx.createRadialGradient(x*4,y*4,0,x*4,y*4,9);g.addColorStop(0,'rgba(206,241,242,.14)');g.addColorStop(1,'rgba(206,241,242,0)');ctx.globalAlpha=1;ctx.fillStyle=g;ctx.fillRect(x*4-9,y*4-9,18,18);this.lastWeather.mist++;
  }
  // A single short meteor is visible only through an existing sky matte.
  if([0,4].includes(stage)){
   const phase=mod(time,22)-2.1;
   if(phase>=0&&phase<1.2)for(let i=0;i<22;i++){
    const t=phase-i*.018,a=[34+t*132,28+t*31],b=[34+(t-.018)*132,28+(t-.018)*31];if(t<.018||!safe(...a,1.3,false,true)||!safe(...b,1.3,false,true))continue;
    line(a,b,stage===4?'#c8eaff':'#d5e2cb',(.62-i/40)*Math.sin(Math.min(1,phase/1.2)*Math.PI),1.15);this.lastWeather.meteors=1;
   }
  }
  // Distant lightning / electrical discharge; no full-screen white flash.
  const phase=mod(time,18)-12.2,flash=phase>=0&&phase<.68?(Math.exp(-phase*12)+.45*Math.exp(-Math.pow((phase-.31)/.05,2))):0;
  if(flash>.015&&[0,2,7].includes(stage)){
   const paths=[[[174,29],[164,47],[173,57],[153,80],[163,76],[143,107]],[[173,57],[189,72],[182,87]]],color=stage===7?'#c2b5ed':'#cae4ef';
   for(const points of paths)for(let j=0;j<points.length-1;j++)for(let k=0;k<14;k++){
    const point=t=>[points[j][0]*(1-t)+points[j+1][0]*t,points[j][1]*(1-t)+points[j+1][1]*t],a=point(k/14),b=point((k+1)/14);
    if(!safe(...a,1.2,stage===2,stage===0)||!safe(...b,1.2,stage===2,stage===0))continue;line(a,b,color,flash*.63,paths.indexOf(points)?0.85:1.2);this.lastWeather.lightning=1;
   }
  }
  if([1,3,6].includes(stage)){
   const p=mod(time,10)-3.4;if(p>=0&&p<.35)for(let k=0;k<24;k++){
    const a=[93+k*.85,42+Math.sin(k*1.8+Math.floor(time*24))*1.7],b=[93+(k+1)*.85,42+Math.sin((k+1)*1.8+Math.floor(time*24))*1.7];
    if(!safe(...a,1.2)||!safe(...b,1.2))continue;line(a,b,'#b1d5f0',Math.sin(p/.35*Math.PI)*.60,.9);this.lastWeather.arc=1;
   }
  }
  // The flame itself remains its exact native HD pose and original clock.
  // Extra sparks exist only while an observed native flame pose is present.
  if(stage===5&&typeof actors!=='undefined')for(let e=2;e<26;e++){
   const p=ContraJP.getEntity(nes.ppu,e);if(!p)continue;const f=actors.resolveEnemy(nes,p,e-10);
   if(!f||![191,192,193,194].includes(f.code)||!/cold-heat-hazards/.test(f.source))continue;
   for(let i=0;i<3;i++){
    const life=mod(time*(.8+i*.1)+i*.31,1),x=p.x+p.w/2+Math.sin(e+i*3+life*6)*(2+life*3),y=p.y-life*15;
    if(!safe(x,y,.7))continue;dot(x,y,.23,'#ffc36d',(1-life)*.48);this.lastWeather.embers++;
   }
  }
  ctx.restore();
 }
}
