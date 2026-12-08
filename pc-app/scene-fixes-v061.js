/* Read-only presentation corrections. No foliage sway, texture displacement,
 * new collision, independent gameplay clock, or native-state writes. */
class CampaignPolishRenderer061 extends RefinedCampaignRenderer {
 constructor(){super();this.polishEnabled=true;this.polishStats={};}
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  source=source.replace('uniform vec2 origin','uniform float scenePolish061,dreadLight061;uniform vec2 origin');
  const end='   gl_FragColor=vec4(art,1.);';
  if(!source.includes(end))throw Error('v061 scene lighting hook unavailable');
  source=source.replace(end,`if(dreadLight061>.5&&sceneStage==8.){
    // Light existing wall ridges; never bend the organic painting or alter
    // terrain contours. Native hazards/body cells have zero mask coverage.
    float safe=texture2D(registration,(floor(p)+.5)/vec2(256.,240.)).a;
    vec2 wp=origin+p;
    float breath=.5+.5*sin(time*1.07+sin(wp.x*.019)*.75);
    float ridge=smoothstep(.10,.37,max(art.r,art.b)-art.g*.70);
    float pulse=pow(breath,3.)*ridge;
    vec3 cold=art*vec3(.84,.78,.91);
    cold+=vec3(.071,.003,.031)*pulse;
    art=mix(art,cold,safe*.86);
   }
`+end);
  return source;
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  if(!this.polishEnabled||s.stage!==8)return;
  const a=this.environmentData,m=this.worldMeta,c=this.sourceSurface?.codes,e=this.sourceSurface?.edges;let n=0;
  for(let y=28;y<224;y++)for(let x=5;x<251;x++){const i=y*256+x,o=i*4;
   const safe=m[o]===255&&m[o+2]<3&&c?.[i]!==1&&c?.[i]!==3&&!e?.[i];a[o+3]=safe?255:0;if(safe)n++;
  }
  this.polishStats.alienBackgroundPixels=n;
 }
 bindWholeExtras(ppu,s,boss,origin,art,time,effects,...args){
  super.bindWholeExtras(ppu,s,boss,origin,art,time,effects,...args);
  const gl=this.gl,p=this.wholeProgram;
  gl.uniform1f(gl.getUniformLocation(p,'scenePolish061'),this.polishEnabled?1:0);
  gl.uniform1f(gl.getUniformLocation(p,'dreadLight061'),this.polishEnabled&&effects&&this.weatherEnabled&&this.cinematicEnabled?1:0);
  if([1,5].includes(s.stage)&&this.polishEnabled){
   // One continuous authored snow scene. Never reveal a second vista through
   // 8/32px native palette cells; that creates black / mountain checkerboards.
   gl.uniform1f(gl.getUniformLocation(p,'farScene'),0);
   this.atmosphereStats.far=false;this.atmosphereStats.farCameraRate=0;
  }
  this.polishStats={...this.polishStats,snowSeparateVista:false,foliageSway:false,sourceUVDisplacement:0};
 }
}

class CampaignPolishParticles061 extends RefinedCampaignParticles {
 constructor(){super();this.polishEnabled=true;this.polishWeather={};}
 paint(ctx,stage,time,camera,nes,surface,renderer){
  if(!this.polishEnabled||![5,7].includes(stage)){super.paint(ctx,stage,time,camera,nes,surface,renderer);return;}
  // Retain native fire reflection / ordinary weather, replacing the previous
  // stacked sparse electrical/spore passes with one masked atmosphere layer.
  const stats=this.polishWeather={stage:stage+1,enabled:false,arcs:0,fixtures:0,spores:0,mist:0,lightning:0,clock:renderer.presentationTime??time};
  if(!this.enabled||!renderer.weatherEnabled||!renderer.cinematicEnabled||nes.cpu.mem[0x2c]!==4||!renderer.wholeStats)return;
  time=renderer.presentationTime??time;const origin=renderer.wholeStats.origin,meta=renderer.worldMeta,mod=(a,n)=>(a%n+n)%n;
  this.polishCanvas??=document.createElement('canvas');this.polishMask??=document.createElement('canvas');
  const canvas=this.polishCanvas,maskCanvas=this.polishMask;if(canvas.width!==1024){canvas.width=1024;canvas.height=960;maskCanvas.width=256;maskCanvas.height=240;}
  const x=canvas.getContext('2d'),mx=maskCanvas.getContext('2d'),mask=mx.createImageData(256,240),a=mask.data;
  const safe=(xx,yy)=>{xx=Math.floor(xx);yy=Math.floor(yy);if(xx<5||xx>250||yy<28||yy>223)return false;const i=yy*256+xx,o=i*4;return meta[o]===255&&meta[o+2]<3&&![1,3].includes(surface.codes[i])&&!surface.edges[i];};
  let safePixels=0;
  for(let yy=28;yy<224;yy++)for(let xx=5;xx<251;xx++)if(safe(xx,yy)){const o=(yy*256+xx)*4;a[o]=a[o+1]=a[o+2]=a[o+3]=255;safePixels++;}
  mx.putImageData(mask,0,0);x.clearRect(0,0,1024,960);
  CampaignWeatherParticles.prototype.paint.call(this,x,stage,time,camera,nes,surface,renderer);
  const glow=(px,py,r,color,alpha)=>{const g=x.createRadialGradient(px*4,py*4,0,px*4,py*4,r*4);g.addColorStop(0,`rgba(${color},${alpha})`);g.addColorStop(.22,`rgba(${color},${alpha*.42})`);g.addColorStop(1,`rgba(${color},0)`);x.fillStyle=g;x.fillRect((px-r)*4,(py-r)*4,r*8,r*8);};
  const bolt=(points,color,alpha,width=2.4)=>{x.save();x.lineCap='round';x.lineJoin='round';x.beginPath();points.forEach(([px,py],i)=>i?x.lineTo(px*4,py*4):x.moveTo(px*4,py*4));x.strokeStyle=color;x.globalAlpha=alpha*.22;x.lineWidth=width*4;x.stroke();x.globalAlpha=alpha*.64;x.lineWidth=width*1.8;x.stroke();x.globalAlpha=alpha;x.strokeStyle='#effaff';x.lineWidth=Math.max(1,width*.52);x.stroke();x.restore();};
  if(stage===5){
   // World-anchored overhead junctions. The first faults are already active
   // when a level opens; staggered starts prevent long empty intervals.
   for(let k=Math.floor(origin.x/84)-1;k<=Math.ceil((origin.x+256)/84);k++){
    const wx=k*84+40,px=wx-origin.x,py=31+mod(k*13,19);if(px<10||px>246)continue;
    const phase=mod(time+k*.73,2.65),active=phase<1.38;
    const burst=active?(.54+.26*Math.sin(time*23+k*4)**2):.09;
    x.save();x.strokeStyle='#111b24';x.lineWidth=4.6;x.beginPath();x.moveTo((px-3)*4,(py-8)*4);x.bezierCurveTo((px-6)*4,(py-2)*4,(px+6)*4,(py+3)*4,(px+2)*4,(py+11)*4);x.stroke();
    x.strokeStyle='#65798a';x.lineWidth=1.2;x.stroke();x.fillStyle='#182a36';x.fillRect((px-4)*4,(py-8)*4,8*4,3*4);x.fillStyle=active?'#b9eaff':'#4a687d';x.globalAlpha=.45+burst*.52;x.fillRect((px-3)*4,(py-7.6)*4,6*4,.8*4);x.restore();stats.fixtures++;
    glow(px+2,py+10,25,'88,174,245',burst*.30);
    // Small light-strip reflection on the pipe, never a whole-screen flash.
    glow(px-1,py-5,14,'124,192,223',.035+burst*.09);
    if(active){
     const length=15+mod(k*7,13),points=[[px+2,py+10]];
     for(let j=1;j<=10;j++)points.push([px+2+Math.sin(j*2.3+k+Math.floor(time*18))*2.1,py+10+j*length/10]);
     bolt(points,'#6ebdff',burst,2.8);stats.arcs++;
     bolt([points[3],[px+8,py+length*.55+10],[px+6,py+length*.78+10]],'#78d9ff',burst*.58,1.6);
     for(let j=0;j<9;j++){const age=mod(time*1.3+j*.107+k*.23,1),sx=px+2+Math.sin(j*5.13)*age*12,sy=py+12+age*(27+j*1.8);x.globalAlpha=(1-age)*burst*.78;x.fillStyle=j%3?'#b1e1ff':'#ffdba5';x.fillRect(sx*4,sy*4,1.8,3+age*4);}x.globalAlpha=1;
    }
   }
  }else{
   // Broad, slow pockets of dark crimson/cold mist stay behind hazards.
   // Bright motes are sparse; the wall's wet ridges provide most of the mood.
   for(let k=Math.floor(origin.x/93)-1;k<=Math.ceil((origin.x+256)/93);k++){
    const wx=k*93+41,px=wx-origin.x,py=61+mod(k*31,119),breath=.5+.5*Math.sin(time*1.07+k*1.7);
    glow(px,py,48,'117,9,35',.15+breath*.14);glow(px+9,py+13,28,'95,65,139',.05+breath*.055);
    const fogY=160+Math.sin(time*.23+k)*19,drift=Math.sin(time*.19+k)*9;
    glow(px+drift,fogY,41,'79,74,112',.08+breath*.05);glow(px-19,py+18,30,'0,0,0',.14+breath*.10);stats.mist++;
    // Wet wall droplets: dim, small and well behind the readable fight layer.
    const age=mod(time*.19+k*.37,1),dy=py+age*39;
    x.globalAlpha=(1-age)*.38;x.strokeStyle='#9e4c82';x.lineWidth=1.2;x.beginPath();x.moveTo((px+11)*4,(dy-2.8)*4);x.lineTo((px+11.4)*4,dy*4);x.stroke();x.globalAlpha=1;
   }
   for(let k=0;k<32;k++){
    const px=mod(k*61.73-origin.x*.65+Math.sin(time*.33+k)*3,244)+6,py=mod(k*37.41-time*(2+k%4*.5),190)+29;
    x.globalAlpha=.16+.19*Math.sin(time*.7+k)**2;x.fillStyle=k%5?'#b87e99':'#91bfad';x.beginPath();x.ellipse(px*4,py*4,k%3?1.1:1.7,k%3?1.4:2.4,0,0,Math.PI*2);x.fill();stats.spores++;
   }x.globalAlpha=1;
   const phase=mod(time,5.8),flash=phase<.55?Math.exp(-phase*7)+.40*Math.exp(-Math.pow((phase-.31)/.055,2)):0;
   if(flash>.02){
    const wx=Math.floor(origin.x/180)*180+151,px=wx-origin.x;
    glow(px,57,63,'115,139,205',flash*.17);
    const points=[[px,29]];for(let j=1;j<=11;j++)points.push([px-j*2.5+Math.sin(j*2.71+Math.floor(time*19))*4,29+j*6]);
    bolt(points,'#ab83da',flash*.64,2.5);bolt([points[5],[px+12,77],[px+5,90]],'#a288c2',flash*.30,1.6);stats.lightning++;
   }
  }
  // Hard native mask prevents light/fog from smearing across platform edges,
  // bullets, fixed mechanisms, or the HUD. HD actors are painted afterwards.
  x.save();x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=false;x.drawImage(maskCanvas,0,0,1024,960);x.restore();ctx.drawImage(canvas,0,0);
  stats.enabled=true;stats.safePixels=safePixels;stats.nativeClock=true;stats.foregroundProtected=true;
 }
}
window.scenePolicy061={foliageSway:false,snowSeparateVista:false,nativeRulesUnchanged:true};
