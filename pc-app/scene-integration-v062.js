/* Existing paintings remain fixed. Snow vista is composed once into its
 * continuous clean atlas; electrical faults attach to sampled painted pipes. */
class IntegratedCampaignRenderer062 extends CampaignPolishRenderer061 {
 constructor(){super();this.revisionEnabled=true;this.integrationStats={};}
 async init(){
  await super.init();
  const s=this.worldStages[4],a=this.paintAnalysis[5],w=a.width,h=a.height;
  const image=await this.load('../art/v041-atmosphere/stage-5-distant.png'),far=document.createElement('canvas');far.width=image.width;far.height=image.height;
  const fx=far.getContext('2d',{willReadFrequently:true});fx.drawImage(image,0,0);const f=fx.getImageData(0,0,far.width,far.height).data;
  const c=document.createElement('canvas');c.width=s.image.width;c.height=s.image.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(s.image,0,0);const im=x.getImageData(0,0,c.width,c.height);
  // A top-connected, per-pixel sky matte. Native 8/32px category changes never
  // select the far image, and dark cracks under snow ledges cannot seed it.
  const coverage=this.snowSky062=new Uint8Array(w*h),queue=new Int32Array(w*240),visited=new Uint8Array(w*240);
  const ground=new Uint16Array(s.dimensions[0]).fill(240),limits=s.header.slice(9,12);
  for(const page of s.screens)page.supertiles.forEach((id,k)=>{
   const r=this.sourceRecords[this.sourceLookup.get(page.config+'/'+id)];if(!r)return;
   for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){
    const tile=r.tiles[qy*8+qx*2],code=!tile?0:tile<limits[0]?1:tile<limits[1]?0:tile<limits[2]?2:3;
    if(code!==1&&code!==3)continue;const ox=page.index*256+k%8*32+qx*16,oy=16+Math.floor(k/8)*32+qy*16;
    for(let xx=ox;xx<Math.min(ox+16,ground.length);xx++)ground[xx]=Math.min(ground[xx],oy);
   }
  });
  const groundAt=(row,xx)=>ground[Math.max(0,Math.min(ground.length-1,Math.floor(row*s.packing.core+xx-s.packing.overlap)))];
  const smooth=(lo,hi,v)=>{const t=Math.max(0,Math.min(1,(v-lo)/(hi-lo)));return t*t*(3-2*t);};let composed=0;
  for(let row=0;row<s.packing.rows;row++){
   visited.fill(0);let head=0,tail=0;
   const open=(xx,yy)=>{const o=((row*240+yy)*w+xx)*4;return yy<Math.min(174,groundAt(row,xx)-5)&&Math.max(a.pixels[o],a.pixels[o+1],a.pixels[o+2])<48;};
   const add=(xx,yy)=>{if(xx<0||xx>=w||yy<16||yy>=174)return;const i=yy*w+xx;if(visited[i]||!open(xx,yy))return;visited[i]=1;queue[tail++]=i;};
   for(let xx=0;xx<w;xx++)add(xx,16);
   while(head<tail){const i=queue[head++],xx=i%w,yy=Math.floor(i/w);add(xx-1,yy);add(xx+1,yy);add(xx,yy-1);add(xx,yy+1);}
   for(let yy=17;yy<174;yy++)for(let xx=0;xx<w;xx++){
    const i=(row*240+yy)*w+xx,o=i*4;if(!visited[yy*w+xx])continue;
    const lum=Math.max(a.pixels[o],a.pixels[o+1],a.pixels[o+2]);
    const g=groundAt(row,xx),alpha=(1-smooth(15,45,lum))*smooth(17,27,yy)*(1-smooth(Math.min(156,g-15),Math.min(174,g-5),yy));if(alpha<.01)continue;
    coverage[i]=Math.round(alpha*255);composed++;
   }
  }
  // Composite at the original image resolution. Every unmasked foreground
  // pixel is byte-identical; do not downsample the ice/trees into the matte.
  const tint=[.63,.63,.67],haze=[3,8,15];let preservedForeground=0;
  for(let yy=0;yy<c.height;yy++)for(let xx=0;xx<c.width;xx++){
   const refx=xx/c.width*w,refy=yy/c.height*h,row=Math.floor(refy/240),local=refy-row*240,o=(yy*c.width+xx)*4;
   const cov=coverage[Math.floor(refy)*w+Math.floor(refx)]/255,lum=Math.max(im.data[o],im.data[o+1],im.data[o+2]),alpha=cov*(1-smooth(16,46,lum));
   if(alpha<.001){preservedForeground++;continue;}
   const wx=row*s.packing.core+refx-s.packing.overlap,u=((wx*.00065+.13)%1+1)%1,fy=Math.max(0,Math.min(far.height-1,Math.floor((.08+local/195*.85)*far.height))),fi=(fy*far.width+Math.floor(u*(far.width-1)))*4;
   for(let k=0;k<3;k++)im.data[o+k]=Math.round(im.data[o+k]*(1-alpha)+(f[fi+k]*tint[k]+haze[k])*alpha);
  }
  x.putImageData(im,0,0);this.snowOriginal062=s.image;this.snowComposed062=c;
  // Read the clean pipe painting once on the CPU, never the live GPU canvas.
  const p=this.worldStages[5],pc=document.createElement('canvas');[pc.width,pc.height]=p.registration.reference;const px=pc.getContext('2d',{willReadFrequently:true});px.drawImage(p.image,0,0,pc.width,pc.height);const pa=px.getImageData(0,0,pc.width,pc.height).data;
  const sample=(wx,yy)=>{if(wx<0||wx>=p.dimensions[0]||yy<20||yy>119)return 0;const row=Math.min(p.packing.rows-1,Math.floor(wx/p.packing.core)),xx=Math.floor(wx-row*p.packing.core+p.packing.overlap),o=((row*240+yy)*pc.width+xx)*4;const r=pa[o],g=pa[o+1],b=pa[o+2];return b>65&&b>r*1.25?Math.max(0,b-r*.65-g*.18):0;};
  this.pipeFaults062=[];
  for(let cell=0;cell<p.dimensions[0];cell+=104){let best=null;
   for(let wx=cell+12;wx<Math.min(cell+92,p.dimensions[0]);wx+=2)for(let yy=31;yy<99;yy+=2){
    const value=sample(wx,yy);if(value<48)continue;
    const horizontal=sample(wx-4,yy)+sample(wx+4,yy),vertical=sample(wx,yy-4)+sample(wx,yy+4),supported=Math.max(horizontal,vertical);if(supported<45)continue;
    const score=value+supported*.26-Math.abs(wx-cell-52)*.16;
    if(!best||score>best.score)best={wx,y:yy,axis:horizontal>vertical?[1,0]:[0,1],score};
   }
   if(best)this.pipeFaults062.push(best);
  }
  this.integrationStats={snowComposedPixels:composed,preservedForegroundPixels:preservedForeground,sourceDimensions:[c.width,c.height],pipeFaults:this.pipeFaults062.length,continuousSnowAtlas:true,snowParallax:false,foliageSway:false};
 }
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  source=source.replace('uniform float scenePolish061,','uniform float sceneRevision062;uniform float scenePolish061,');
  // v061's subtle purple grading is replaced by a legible wet crimson wall.
  const a=source.indexOf('if(dreadLight061>.5&&sceneStage==8.){'),b=source.indexOf('   gl_FragColor=vec4(art,1.);',a);
  if(a<0||b<0)throw Error('v062 alien material hook unavailable');
  const previous=source.slice(a,b);
  source=source.slice(0,a)+`if(sceneRevision062>.5&&dreadLight061>.5&&sceneStage==8.){
    // A continuous material hue selects the rear web, instead of cutting the
    // grade at rectangular native collision/HUD cells. Warm flesh stays bright.
    float safe=smoothstep(.025,.145,art.b-art.r);
    vec2 wp=origin+p;float lum=dot(art,vec3(.2126,.7152,.0722));
    float ridge=smoothstep(.12,.39,max(art.r,art.b)-art.g*.65);
    float wave=.5+.5*sin(wp.x*.031+wp.y*.019-time*1.35);
    float pulse=pow(wave,9.)*ridge;
    vec3 wet=art*vec3(.44,.22,.28)+lum*vec3(.33,.09,.19);
    wet+=vec3(.24,.012,.038)*pulse;
    art=mix(art,wet,safe*.95);
   }else `+previous+source.slice(b);
  return source;
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  if(!this.revisionEnabled||s.stage!==5||!this.farEnabled||!this.snowComposed062)return;
  // Only source-proven, top-connected sky can repair a changed blank native
  // background tile. Native sprites, terrain, and machinery stay protected.
  const a=this.paintAnalysis[5],base=ppu.f_bgPatternTable?256:0,hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();let repaired=0;
  for(let y=28;y<174;y++)for(let xx=0;xx<256;xx++){
   const i=y*256+xx,o=i*4;if(this.worldMeta[o]===255||this.worldMeta[o+2]>=3||[1,3].includes(this.sourceSurface.codes[i])||this.sourceSurface.edges[i])continue;
   const owner=ppu.pixrendered[i]&255;if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;
   const wx=origin.x+xx,row=Math.min(a.pack.rows-1,Math.floor(wx/a.pack.core)),ax=Math.floor(wx-row*a.pack.core+a.pack.overlap),n=(row*240+y)*a.width+ax,j=y*320+xx+32;
   if(this.snowSky062[n]>220&&ppu.ptTile[base+ppu.bgTileContext[j]].pix[ppu.bgUVContext[j]]===0){this.worldMeta[o]=255;this.worldMeta[o+2]=0;repaired++;}
  }
  this.integrationStats.skyBlankPixelsRepaired=repaired;
 }
 bindWholeExtras(...args){super.bindWholeExtras(...args);this.gl.uniform1f(this.gl.getUniformLocation(this.wholeProgram,'sceneRevision062'),this.revisionEnabled?1:0);}
 draw(...args){
  const s=this.worldStages?.[4];if(s&&this.snowComposed062){const target=this.revisionEnabled&&this.farEnabled?this.snowComposed062:this.snowOriginal062;if(s.image!==target){s.image=target;this.boundPainting=null;this.detailBoundTarget=null;}}
  return super.draw(...args);
 }
}

class IntegratedCampaignParticles062 extends CampaignPolishParticles061 {
 constructor(){super();this.revisionEnabled=true;}
 paint(ctx,stage,time,camera,nes,surface,renderer){
  if(!this.revisionEnabled||![5,7].includes(stage)){this.integrationWeather={stage:stage+1,enabled:false,arcs:0,fixtures:0,spores:0};super.paint(ctx,stage,time,camera,nes,surface,renderer);return;}
  const stats=this.integrationWeather={stage:stage+1,enabled:false,arcs:0,fixtures:0,spores:0,clock:renderer.presentationTime??time};
  if(!this.enabled||!renderer.weatherEnabled||!renderer.cinematicEnabled||nes.cpu.mem[0x2c]!==4||!renderer.wholeStats)return;
  time=renderer.presentationTime??time;const origin=renderer.wholeStats.origin,meta=renderer.worldMeta,mod=(a,n)=>(a%n+n)%n;
  this.sceneCanvas062??=document.createElement('canvas');this.sceneMask062??=document.createElement('canvas');const c=this.sceneCanvas062,mc=this.sceneMask062;
  if(c.width!==1024){c.width=1024;c.height=960;mc.width=256;mc.height=240;}
  const x=c.getContext('2d'),mx=mc.getContext('2d'),mask=this.mask144??=mx.createImageData(256,240);
  const safe=(px,py)=>{px=Math.floor(px);py=Math.floor(py);if(px<5||px>250||py<28||py>223)return false;const i=py*256+px;return meta[i*4]===255&&meta[i*4+2]<3&&![1,3].includes(surface.codes[i])&&!surface.edges[i];};
  // Safe pixels have a capped Manhattan distance to the nearest excluded pixel.
  // Outside the fixed interior both the distance and the mask stay zero.
  const distance=this.distance144??=new Uint8Array(256*240);
  const rgba=this.rgba144??=new Uint32Array(mask.data.buffer);
  const levels=this.levels144??=Uint32Array.from({length:8},(_,i)=>{
   const t=Math.min(1,i/6);
   return i?0xffffff|(Math.round(t*t*(3-2*t)*255)<<24):0;
  });
  const codes=surface.codes,edges=surface.edges;
  for(let y=28;y<224;y++)for(let i=y*256+5,end=i+246;i<end;i++){
   const code=codes[i],o=i*4;
   distance[i]=meta[o]===255&&meta[o+2]<3&&code!==1&&code!==3&&!edges[i]?
    Math.min(7,distance[i-1]+1,distance[i-256]+1):0;
  }
  for(let y=223;y>=28;y--)for(let i=y*256+250,end=i-246;i>end;i--){
   const d=distance[i];
   if(!d){rgba[i]=0;continue;}
   const v=distance[i]=Math.min(d,distance[i+1]+1,distance[i+256]+1);
   rgba[i]=levels[v];
  }
  mx.putImageData(mask,0,0);x.clearRect(0,0,1024,960);CampaignWeatherParticles.prototype.paint.call(this,x,stage,time,camera,nes,surface,renderer);
  const glow=(px,py,r,color,alpha)=>{const g=x.createRadialGradient(px*4,py*4,0,px*4,py*4,r*4);g.addColorStop(0,`rgba(${color},${alpha})`);g.addColorStop(1,`rgba(${color},0)`);x.fillStyle=g;x.fillRect((px-r)*4,(py-r)*4,r*8,r*8);};
  if(stage===5){
   for(const [index,f]of(renderer.pipeFaults062||[]).entries()){
    const px=f.wx-origin.x,py=f.y;if(!safe(px,py))continue;const [dx,dy]=f.axis,nx=-dy,ny=dx,phase=mod(time+index*.67,2.15),active=phase<.77||phase>1.03&&phase<1.23;
    const power=active?.65+.28*Math.sin(time*31+index)**2:.025;
    // No added wire, fixture, or hanging zigzag: a small crack and discharge
    // hug the actual blue metal found in the existing source painting.
    x.save();x.strokeStyle='rgba(9,15,20,.75)';x.lineWidth=1.8;x.beginPath();x.moveTo((px-nx*1.8)*4,(py-ny*1.8)*4);x.lineTo((px+nx*1.8)*4,(py+ny*1.8)*4);x.stroke();x.restore();stats.fixtures++;
    if(!active)continue;
    glow(px,py,18,'98,181,248',power*.36);glow(px,py,3,'204,235,255',power*.63);
    x.save();x.beginPath();for(let j=0;j<=7;j++){const u=j/7*7-3.5,v=j===0||j===7?0:Math.sin(j*3.2+Math.floor(time*24)+index)*.78;const sx=(px+u*dx+v*nx)*4,sy=(py+u*dy+v*ny)*4;j?x.lineTo(sx,sy):x.moveTo(sx,sy);}x.strokeStyle='#6dc4ff';x.globalAlpha=power*.28;x.lineWidth=7;x.stroke();x.strokeStyle='#dbf6ff';x.globalAlpha=power;x.lineWidth=1.25;x.stroke();x.restore();stats.arcs++;
    for(let j=0;j<11;j++){const age=mod(time*2+j*.081+index*.23,1),sx=px+Math.sin(j*5.3)*age*7,sy=py+age*(9+j*.7);x.globalAlpha=(1-age)*power*.85;x.fillStyle=j%3?'#b8deef':'#f6ba72';x.fillRect(sx*4,sy*4,1.5,2+age*3);}x.globalAlpha=1;
   }
  }else{
   for(let k=Math.floor(origin.x/112)-1;k<=Math.ceil((origin.x+256)/112);k++){
    const px=k*112+49-origin.x,breath=.5+.5*Math.sin(time*.91+k),py=80+mod(k*29,70);
    // Broad fog revealed rectangular native clean-plate cells around fangs.
    // Keep small droplets/spores; the painting supplies the alien lighting.
    for(let j=0;j<4;j++){const age=mod(time*.22+j*.24+k*.17,1),sx=px+j*11-12,sy=42+mod(k*23+j*17,55)+age*57;x.globalAlpha=(1-age)*.48;x.strokeStyle='#ac536c';x.lineWidth=1.5;x.beginPath();x.moveTo(sx*4,(sy-5)*4);x.quadraticCurveTo((sx+.7)*4,(sy-2)*4,sx*4,sy*4);x.stroke();x.fillStyle='#cf7692';x.fillRect(sx*4,sy*4,1.6,2.5);}x.globalAlpha=1;
   }
   for(let k=0;k<20;k++){const px=mod(k*67.7-origin.x*.58+Math.sin(time*.3+k)*4,244)+6,py=mod(k*41.3-time*(2+k%3),190)+29;x.globalAlpha=.2+.15*Math.sin(time+k)**2;x.fillStyle='#ba7887';x.beginPath();x.ellipse(px*4,py*4,1.3,1.8,0,0,Math.PI*2);x.fill();stats.spores++;}x.globalAlpha=1;
  }
  x.save();x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=false;x.drawImage(mc,0,0,1024,960);x.restore();ctx.drawImage(c,0,0);stats.enabled=true;stats.nativeClock=true;stats.foregroundProtected=true;
 }
}
window.scenePolicy062={foliageSway:false,snowVista:'continuous precomposed painting, no tile windows',snowParallax:false,electricity:'sampled existing pipe surfaces, no hanging wires',nativeRulesUnchanged:true};
