/* Presentation only: native movement, damage, hit boxes and entity timing stay read-only. */
class RefinedCampaignRenderer extends CorrectedCampaignRenderer {
 async init(){
  const start=performance.now();await super.init();
  try{
   const image=await this.load('../art/v046-guardian/stage-3-guardian-original.png'),s=this.worldStages[2],old=s.originalImage;
   // Retain the registered old contour so dark new steel is never cut out by
   // a bronze-colour key. Only material inside the existing boss can change.
   const packed=super.packDetail(old),w=old.width,h=old.height;
   if(!packed)throw Error('Guardian contour texture unavailable');
   const contour=packed.getContext('2d').getImageData(0,0,w,h);
   const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(old,0,0);
   const base=x.getImageData(0,0,w,h);x.drawImage(image,0,0,w,h);const fresh=x.getImageData(0,0,w,h),a=base.data,b=fresh.data;
   let changed=0;
   for(let yy=0;yy<h*391/1355;yy++)for(let xx=0;xx<w/3;xx++){
    const o=(yy*w+xx)*4,t=Math.max(0,(contour.data[o+3]-128)/127);
    if(!t)continue;for(let k=0;k<3;k++)a[o+k]=Math.round(a[o+k]*(1-t)+b[o+k]*t);changed++;
   }
   x.putImageData(base,0,0);this.guardianContour=contour;this.guardianDesignedImage=c;s.originalImage=c;
   this.guardianRedesign={ready:true,changedPixels:changed,sourceDimensions:[image.width,image.height],nativeGeometryUnchanged:true};
  }catch(e){this.guardianRedesign={ready:false,error:String(e)};}
  this.refinementReady=true;this.refinementInitMs=performance.now()-start;
 }
 packDetail(image){
  const cached=this.detailPackCache?.get(image);if(cached)return cached;
  const c=super.packDetail(image);
  if(c&&image===this.guardianDesignedImage&&this.guardianContour){
   const x=c.getContext('2d'),w=image.width,h=image.height,im=x.getImageData(0,0,w,h);
   for(let i=3;i<im.data.length;i+=4)im.data[i]=this.guardianContour.data[i];
   x.putImageData(im,0,0);
  }
  return c;
 }
 load(src){this.decodedImages??=new Map();let p=this.decodedImages.get(src);if(!p){p=super.load(src).catch(e=>{this.decodedImages.delete(src);throw e});this.decodedImages.set(src,p);}return p;}
 decorateWholeFragment(source){
  source=super.decorateWholeFragment(source);
  // Previously this entire expensive lighting/water tree was inlined in each
  // overlapping atlas lookup (up to eleven times). Blend fixed source samples
  // first, then shade once at the primary source coordinate. No UV displacement.
  const old='return livingArt(livingFlow(sceneRelief(art,at,lo,hi,original),at,lo,hi,original),environmentSource,original);';
  if(!source.includes(old))throw Error('v046 single lighting hook missing');
  source=source.replace('   vec3 registered(', '   vec2 primaryAt,primaryLo,primaryHi;vec3 primarySource;float primaryOriginal;bool primarySeen;\n   vec3 registered(');
  source=source.replace(old,'if(!primarySeen){primarySeen=true;primaryAt=at;primaryLo=lo;primaryHi=hi;primaryOriginal=original;primarySource=environmentSource;}return art;');
  source=source.replace('void main(){vec2 p=', 'void main(){primarySeen=false;vec2 p=');
  const post='art=livingArt(livingFlow(sceneRelief(art,primaryAt,primaryLo,primaryHi,primaryOriginal),primaryAt,primaryLo,primaryHi,primaryOriginal),primarySource,primaryOriginal);';
  source=source.replace('    float pal=floor(m.a*255.+.5);','    '+post+'\n    float pal=floor(m.a*255.+.5);');
  source=source.replace('    if(cat==3.){','    vec3 stateUnderlay=art;\n    if(cat==3.){');
  const palette='if(original>.5)art*=pal<1.?layerTint0:pal<2.?layerTint1:pal<3.?layerTint2:layerTint3;';
  if(!source.includes(palette))throw Error('Guardian native palette hook missing');
  source=source.replace(palette,`if(original>.5){
    vec3 tint=pal<1.?layerTint0:pal<2.?layerTint1:pal<3.?layerTint2:layerTint3;
    // Preserve native fades below; indexed green/yellow is not a material
    // albedo for steel. Bound only the intact guardian's legacy hue cast.
    if(sceneStage==3.&&cat==5.&&m.g>.77&&m.g<.80)tint=mix(vec3(1.),clamp(tint,vec3(.80),vec3(1.20)),.18);
    art*=tint;
   }`);
  source=source.replace('art=tactileScene(art,p,cat,m.r);','if(!(sceneStage==3.&&cat==5.&&m.g>.77&&m.g<.80))art=tactileScene(art,p,cat,m.r);');
  // The redesigned PBR-style material retains its authored colour/roughness;
  // no global bronze recolouring may flatten it back into the previous look.
  source=source.replace('    gl_FragColor=vec4(art,1.);',`if(sceneStage==8.&&cat==3.&&m.g>.785&&m.g<.792)art=mix(art,stateUnderlay,.90);
   gl_FragColor=vec4(art,1.);`);
  source=source.replace('float speed=sceneStage==3.?72.:23.;','float speed=sceneStage==3.?72.:34.;');
  source=source.replace('film=mix(film,art,.35);','film=mix(film,art,sceneStage==1.?.23:.35);');
  return source;
 }
 buildWholeState(ppu,s,boss,origin){
  super.buildWholeState(ppu,s,boss,origin);
  if(s.stage===3&&origin.y<192&&this.reliefActive){
   const ids=new Set([0x35,0x36,0x37,0x38,0x39,0x3a,0x3b,0x3c,0x3d,0x3e,0x70,0x71,0x41,0x42,0x43,0x44,0x45,0x46,0x22,0x10,2,3,0x30,0x31,0x32,0x33,0x34,0x6f]);let n=0;
   for(let y=24;y<240&&origin.y+y<192;y++)for(let x=0;x<256;x++){const o=(y*256+x)*4;if(this.worldMeta[o]!==255||this.worldMeta[o+2]!==5)continue;const src=this.sourceAt(s,x,origin.y+y,false),r=src&&this.sourceRecords[src.map.recs[src.index]];if(r?.config===14&&ids.has(r.id)){this.worldMeta[o+1]=200;n++;}}
   this.guardianFinishPixels=n;
  }
  if(s.stage!==8||boss||!this.reliefActive)return;
  const base=ppu.f_bgPatternTable?256:0,m=this.worldMeta,groups=new Map(),hashes=Array.from({length:256},(_,i)=>this.hash(ppu.ptTile[base+i].pix)),blankHash=this.hash(new Uint8Array(64));
  const hidden=ppu.hdEntitySet?.()||new Set(),hud=ppu.hdSpriteIndices?.()||new Set();
  for(let y=24;y<240;y+=1)for(let x=0;x<256;x+=1){
   const src=this.sourceAt(s,origin.x+x,origin.y+y,false);if(!src)continue;
   const r=this.sourceRecords[src.map.recs[src.index]],policy=this.liveLayerConfigs.get(r?.config);
   if(!policy?.continuousIds.has(r?.id))continue;
   const key=Math.floor((origin.x+x)/32)+'/'+Math.floor((y-16)/32)+'/'+r.id;
   let g=groups.get(key);if(!g){g={pixels:[],nativeForeground:0,erased:0,cx:Math.floor((origin.x+x)/32),cy:Math.floor((y-16)/32)};groups.set(key,g);}
   const i=y*256+x,j=y*320+x+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j];g.pixels.push(i);
   const k=(((src.yy-16)%32)>>3)*4+((src.xx%32)>>3),uv=ppu.bgUVContext[j];
   const expected=r.hashes[k]!==blankHash,actual=ppu.ptTile[base+id].pix[uv];
   const same=id===src.map.ids[src.index]&&pal===src.map.pals[src.index]&&hashes[id]===r.hashes[k];
   if(expected&&actual&&same)g.nativeForeground++;
   if(expected&&!same&&!actual)g.erased++;
  }
  let cleaned=0,deadCells=0;
  for(const g of groups.values()){
   // Unchanged empty cells must not resurrect a painting after the last
   // actual foreground pixel in its native mechanism cell has disappeared.
   if(g.nativeForeground)continue;
   if(!g.erased){const near=[...groups.values()].filter(n=>n!==g&&Math.abs(n.cx-g.cx)<=2&&Math.abs(n.cy-g.cy)<=2);if(near.some(n=>n.nativeForeground)||!near.some(n=>n.erased))continue;}
   deadCells++;
   for(const i of g.pixels){const owner=ppu.pixrendered[i]&255;if(owner<65&&!hidden.has(ppu.entityOwners?.[owner])&&!hud.has(owner))continue;const o=i*4;if([5,3,4].includes(m[o+2])){m[o]=255;m[o+1]=0;m[o+2]=0;cleaned++;}}
  }
  let releasedNeck=0;
  if(deadCells)for(let y=24;y<240;y++)for(let x=0;x<256;x++){
   const i=y*256+x,o=i*4;if(m[o]!==255||m[o+2]!==5)continue;const src=this.sourceAt(s,origin.x+x,y,false),r=src&&this.sourceRecords[src.map.recs[src.index]];if(r?.config!==7||r.id!==105)continue;
   const cx=Math.floor((origin.x+x)/32),cy=Math.floor((y-16)/32),near=[...groups.values()].filter(g=>Math.abs(g.cx-cx)<=2&&Math.abs(g.cy-cy)<=2);
   if(near.some(g=>g.nativeForeground)||!near.some(g=>g.erased))continue;
   if([1,3].includes(this.sourceSurface?.codes?.[i]))continue;
   const j=y*320+x+32,v=ppu.ptTile[base+ppu.bgTileContext[j]].pix[ppu.bgUVContext[j]];
   // Neck 105 remains a native tile-selected shape after the mouth is gone;
   // it must no longer sample the complete painted head, which spills a horn
   // into this neighbouring cell. Retain every actual source foreground pixel.
   m[o+1]=v?201:0;m[o+2]=v?3:0;releasedNeck++;
  }
  this.erasureStats={deadCells,cleanedPixels:cleaned,releasedNeckPixels:releasedNeck,sourceStateOnly:true};
 }
}

class RefinedCampaignActors extends StateVisibleCampaignActors {
 resolveEnemy(nes,p,slot,...args){const s=super.resolveEnemy(nes,p,slot,...args);return s&&nes.cpu.mem[0x30]===2&&slot>=0&&nes.cpu.mem[0x528+slot]===19?{...s,rockInactive:!!(nes.cpu.mem[0x598+slot]&128)}:s;}
 paletteArt(s,ppu){
  const art=super.paletteArt(s,ppu);
  if(s.rockInactive){this.dormantRocks??=new Map();const key=s.index+'/'+art.sx+'/'+art.sy+'/'+[...ppu.sprPalette].join(',');let c=this.dormantRocks.get(key);if(!c){c=document.createElement('canvas');c.width=art.sw;c.height=art.sh;const x=c.getContext('2d');x.drawImage(art.image,art.sx,art.sy,art.sw,art.sh,0,0,c.width,c.height);x.globalCompositeOperation='source-atop';x.fillStyle='rgba(12,23,26,.30)';x.fillRect(0,0,c.width,c.height);this.dormantRocks.set(key,c);}return{image:c,sx:0,sy:0,sw:c.width,sh:c.height};}
  if(ppu.nes.cpu.mem[0x30]!==2||s.config!==2||![121,122,123].includes(s.code))return art;
  this.polishedJoints??=new WeakMap();let c=this.polishedJoints.get(art.image);if(!c){c=document.createElement('canvas');c.width=art.sw;c.height=art.sh;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(art.image,art.sx,art.sy,art.sw,art.sh,0,0,c.width,c.height);const im=x.getImageData(0,0,c.width,c.height),a=im.data;for(let i=0;i<a.length;i+=4){const l=(a[i]+a[i+1]+a[i+2])/3,t=Math.max(0,(l-125)/130),h=t*t*31;a[i]=Math.min(255,a[i]*1.04+h);a[i+1]=Math.min(255,a[i+1]+h*1.2);a[i+2]=Math.min(255,a[i+2]+h*1.55);}x.putImageData(im,0,0);this.polishedJoints.set(art.image,c);}return{image:c,sx:0,sy:0,sw:c.width,sh:c.height};
 }
}

class RefinedCampaignParticles extends DreadCampaignParticles {
 paint(ctx,stage,time,camera,nes,surface,renderer){
  time=renderer.presentationTime??time;super.paint(ctx,stage,time,camera,nes,surface,renderer);
  this.refinedWeather={stage:stage+1,lamps:0,arcs:0,leaves:0,spores:0,enabled:false};
  if(!this.enabled||!renderer.weatherEnabled||!renderer.cinematicEnabled||nes.cpu.mem[0x2c]!==4||![0,5,6,7].includes(stage)||!renderer.wholeStats)return;
  const origin=renderer.wholeStats.origin,meta=renderer.worldMeta,mod=(v,n)=>(v%n+n)%n;
  this.fxCanvas??=document.createElement('canvas');this.safeCanvas??=document.createElement('canvas');
  const c=this.fxCanvas;if(c.width!==1024){c.width=1024;c.height=960;this.safeCanvas.width=256;this.safeCanvas.height=240;}
  const x=c.getContext('2d'),mx=this.safeCanvas.getContext('2d'),mask=this.mask149??=mx.createImageData(256,240),a=this.words149??=new Uint32Array(mask.data.buffer),codes=surface.codes,edges=surface.edges;
  a.fill(0);for(let yy=28;yy<222;yy++)for(let xx=5;xx<251;xx++){
   const i=yy*256+xx,o=i*4,cat=meta[o+2];if(meta[o]!==255||codes[i]===1||codes[i]===3||edges[i])continue;
   let safe=cat<3;
   if(stage===7&&cat===5){const j=yy*320+xx+32,p=nes.ppu;safe=p.ptTile[(p.f_bgPatternTable?256:0)+p.bgTileContext[j]].pix[p.bgUVContext[j]]===0;}
   if(safe)a[i]=0xffffffff;
  }
  mx.putImageData(mask,0,0);x.clearRect(0,0,1024,960);x.save();
  if(stage>=5){x.fillStyle=stage===7?'rgba(4,2,12,.16)':'rgba(3,9,18,.11)';x.fillRect(0,0,1024,960);}
  const glow=(px,py,r,color,power)=>{const g=x.createRadialGradient(px*4,py*4,0,px*4,py*4,r*4);g.addColorStop(0,color.replace('POWER',String(power)));g.addColorStop(1,color.replace('POWER','0'));x.fillStyle=g;x.fillRect((px-r)*4,(py-r)*4,r*8,r*8);};
  const arc=(px,py,length,seed,power,color)=>{x.save();x.strokeStyle=color;x.shadowColor=color;x.shadowBlur=12;x.globalAlpha=power;x.lineWidth=1.8;x.beginPath();x.moveTo(px*4,py*4);for(let j=1;j<=9;j++)x.lineTo((px+Math.sin(j*2.71+seed+Math.floor(time*18))*2.2)*4,(py+j*length/9)*4);x.stroke();x.globalAlpha*=.55;x.beginPath();x.moveTo(px*4,(py+length*.45)*4);x.lineTo((px+6)*4,(py+length*.72)*4);x.lineTo((px+4)*4,(py+length*.88)*4);x.stroke();x.restore();this.refinedWeather.arcs++;};
  // Stage7 has open black space here. Synthetic lamp housings and their
  // clipped glow formed grey rectangular cards; native mechanisms stay below.
  if(stage===5){
   for(let k=-1;k<5;k++){
    const wx=Math.floor(origin.x/72)*72+k*72+23,px=wx-origin.x,py=35+mod(Math.floor(wx/72)*17,38);if(px<3||px>253)continue;
    const phase=mod(time+wx*.019,3.4),fault=phase<.72,power=fault?(.28+.36*Math.abs(Math.sin(time*19+wx))):.12;
    glow(px,py,27,stage===5?'rgba(110,190,255,POWER)':'rgba(154,203,237,POWER)',power*.35);
    const housing=x.createLinearGradient(0,py*4-7,0,py*4+7);housing.addColorStop(0,'#8797a2');housing.addColorStop(.25,'#29353e');housing.addColorStop(.8,'#0d151e');housing.addColorStop(1,'#526371');x.fillStyle=housing;x.beginPath();x.roundRect(px*4-18,py*4-7,36,14,3);x.fill();x.fillStyle='#07111b';x.fillRect(px*4-14,py*4-3,28,6);x.fillStyle=fault?'#cef2ff':'#7192a0';x.globalAlpha=.58+power*.3;x.shadowColor='#83d4ff';x.shadowBlur=fault?7:1;x.fillRect(px*4-12,py*4-1,24,2.5);x.shadowBlur=0;x.globalAlpha=1;this.refinedWeather.lamps++;
    if(fault){arc(px+3,py+2,15+mod(wx,17),wx,power*.75,'#a6ddff');for(let j=0;j<6;j++){const life=mod(time*1.15+j*.173+wx*.01,1),sx=px+Math.sin(j*9.1+life*2)*life*9,sy=py+4+life*(24+j*2);x.globalAlpha=(1-life)*power*.8;x.fillStyle=j%2?'#b0e4ff':'#f3d2a4';x.fillRect(sx*4,sy*4,1.5,4);}x.globalAlpha=1;}
   }
  }
  if(stage===7){
   for(let k=0;k<6;k++){const px=mod(k*53-origin.x*.55,280)-12,py=45+mod(k*37,130),power=.055+.035*Math.sin(time*1.3+k);glow(px,py,33,'rgba(130,82,174,POWER)',power);}
   for(let k=0;k<64;k++){const px=mod(k*47.3-origin.x*.4+Math.sin(time*.43+k)*5,246)+5,py=mod(k*37.4-time*(1.4+k%4*.4),192)+28;x.globalAlpha=.14+.12*Math.sin(time+k)**2;x.fillStyle=k%5?'#ac8fbd':'#88d1bf';x.beginPath();x.ellipse(px*4,py*4,k%3?1.1:1.7,k%3?1.1:2.3,0,0,Math.PI*2);x.fill();this.refinedWeather.spores++;}x.globalAlpha=1;
   for(let k=0;k<3;k++){const phase=mod(time+k*1.31,4.8);if(phase<.35){const px=mod(Math.floor(origin.x/160)*160+48+k*81-origin.x,256),power=Math.exp(-phase*9)*.38;glow(px,42,45,'rgba(152,122,207,POWER)',power*.22);arc(px,30,49+k*8,k,power,'#b4a0d2');}}
  }
  if(stage===0){
   for(let k=0;k<46;k++){const near=k%3===0,px=mod(k*73.193+time*(near?4.4:2.1)-origin.x*(near?.75:.30)+Math.sin(time*.7+k)*4,246)+5,py=mod(k*39.71+time*(near?9:4.5),192)+28;
    x.save();x.translate(px*4,py*4);x.rotate(time*.7+Math.sin(time+k)*.7+k);x.scale(.3+.7*Math.abs(Math.cos(time*1.2+k)),1);x.globalAlpha=near?.65:.37;x.fillStyle=k%5?'#8ba65a':'#bb9a59';x.beginPath();x.ellipse(0,0,near?5:3.5,near?2:1.4,.35,0,Math.PI*2);x.fill();x.strokeStyle='#ced58b';x.lineWidth=.55;x.beginPath();x.moveTo(-3,0);x.lineTo(3,0);x.stroke();x.restore();this.refinedWeather.leaves++;
   }
  }
  x.restore();x.save();x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=false;x.drawImage(this.safeCanvas,0,0,1024,960);x.restore();ctx.drawImage(c,0,0);
  this.refinedWeather.enabled=true;this.refinedWeather.gameClock=time;this.refinedWeather.protectedByNativeMask=true;
 }
}
