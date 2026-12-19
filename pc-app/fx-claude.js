/* Environment effects (Claude): stage 1 crowns+river, 2/4 electric barriers, 3 waterfall, 5 snow, 6 energy.
   2026-12-10 first version; 2026-12-12 all stages.
   Own canvas between the GL backdrop and the actor layers, screen-blended,
   display resolution, file masks only, no UV warp, frozen with the game clock. */
(()=>{
 const FX=window.fxClaude={enabled:true,audit:{}};
 const back=renderer.canvas;
 const layer=document.createElement('canvas');layer.id='fx-claude';
 Object.assign(layer.style,{position:'absolute',pointerEvents:'none',zIndex:'0',mixBlendMode:'normal'});
 layer.hidden=true;back.after(layer);
 const ctx=layer.getContext('2d');
 const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>i.decode().then(()=>ok(i),()=>ok(i));i.onerror=()=>no(Error('fx load '+src));i.src=src;});
 const rng=seed=>()=>(seed=(seed*1664525+1013904223)>>>0)/4294967296;

 // Tileable vertical water strands, drawn once.
 function strands(w,h,count,seed,minLen,maxLen,minA,maxA){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),r=rng(seed);
  for(let i=0;i<count;i++){
   const sx=r()*w,len=minLen+r()*(maxLen-minLen),sy=r()*h,wd=.7+r()*2.4,a=minA+r()*(maxA-minA);
   for(const oy of [-h,0,h])for(const ox of [-w,0,w]){
    const y0=sy+oy,g=x.createLinearGradient(0,y0,0,y0+len);
    g.addColorStop(0,'rgba(215,240,255,0)');g.addColorStop(.3,`rgba(232,248,255,${a})`);g.addColorStop(.75,`rgba(225,245,255,${a*.55})`);g.addColorStop(1,'rgba(215,240,255,0)');
    x.fillStyle=g;x.fillRect(sx+ox,y0,wd,len);
   }
  }
  return c;
 }

 // Tileable vertically-stretched value noise -> soft water sheets/streaks.
 // gx,gy: lattice cells across the tile (gx >> gy gives long vertical streaks).
 function sheets(w,h,gx,gy,seed,lo,gain,tint){
  const r=rng(seed),oct=[[gx,gy,1],[gx*2,gy*2,.5],[gx*4,gy*3,.25]].map(([cx,cy,amp])=>({cx,cy,amp,g:Array.from({length:cx*cy},r)}));
  const sm=t=>t*t*(3-2*t),img=new ImageData(w,h),d=img.data;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let v=0,norm=0;
   for(const o of oct){const fx=x/w*o.cx,fy=y/h*o.cy,x0=Math.floor(fx),y0=Math.floor(fy),tx=sm(fx-x0),ty=sm(fy-y0),
    at=(i,j)=>o.g[((j+o.cy)%o.cy)*o.cx+((i+o.cx)%o.cx)],
    a=at(x0,y0)+(at(x0+1,y0)-at(x0,y0))*tx,b=at(x0,y0+1)+(at(x0+1,y0+1)-at(x0,y0+1))*tx;v+=(a+(b-a)*ty)*o.amp;norm+=o.amp;}
   v/=norm;const a=Math.max(0,Math.min(1,(v-lo)/(1-lo)));const al=Math.pow(a,1.6)*gain,k=(y*w+x)*4;
   d[k]=tint[0];d[k+1]=tint[1];d[k+2]=tint[2];d[k+3]=Math.round(al*255);
  }
  const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(img,0,0);return c;
 }

 // ---------- stage 3 waterfall ----------
 const s3={ready:null,mask:null,tex:null,foam:[],near:null,far:null,pNear:null,pFar:null};
 s3.load=()=>s3.ready??=Promise.all([load('../art/fx-claude/stage3-water-mask-hd.png'),fetch('../art/fx-claude/stage3-foam-hd.json').then(r=>r.json()),load('../art/fx-claude/stage3-water-tex.webp')]).then(([m,f,tex])=>{
  s3.mask=m;s3.foam=f.segments;s3.tex=tex;
  s3.far=sheets(256,768,40,6,11,.5,.55,[210,236,255]);
  s3.near=sheets(256,512,24,5,29,.58,.85,[236,250,255]);
  s3.pFar=ctx.createPattern(s3.far,'repeat');s3.pNear=ctx.createPattern(s3.near,'repeat');
 }).catch(e=>{FX.error=String(e);});
 const hash=(i,k)=>{const v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v);};

 function drawStage3(origin,t){
  if(!s3.mask)return false;
  const top=origin.y*4;
  // 1) the painted water itself flows down: two phases of the water-only
  //    texture slide downward and cross-fade (loops without a jump).
  ctx.globalCompositeOperation='source-over';
  const T=.7,travel=70;
  // B (half a cycle later) underneath at full strength, A on top with a
  // triangle weight; each layer resets only while it is invisible.
  const aA=(t/T)%1,wA=1-Math.abs(1-2*aA);
  for(const [a,alpha]of [[(aA+.5)%1,1],[aA,wA]]){
   const off=a*travel,sy=Math.max(0,top-off);ctx.globalAlpha=alpha;
   ctx.drawImage(s3.tex,0,sy,1024,960,0,sy+off,1024,960);
  }
  // 2) moving bright sheets on top
  ctx.globalCompositeOperation='lighter';
  for(const [p,speed,alpha]of [[s3.pFar,170,.45],[s3.pNear,290,.55]]){
   p.setTransform(new DOMMatrix().translate(0,(t*speed)%4096));
   ctx.globalAlpha=alpha;ctx.fillStyle=p;ctx.fillRect(0,top,1024,960);
  }
  // 3) glints: small bright specks sliding down with the water
  for(let i=0;i<140;i++){
   const gx=hash(i,1)*1024,speed=180+hash(i,2)*160,gy=top+((hash(i,3)*1200+t*speed)%1200)-120,tw=Math.pow(Math.max(0,Math.sin(t*5+i*1.7)),6);
   if(tw<.05)continue;const r=1.5+hash(i,4)*2.5;ctx.globalAlpha=.9*tw;ctx.fillStyle='#f4fcff';ctx.fillRect(gx-r*.4,gy-r*2.2,r*.8,r*4.4);
  }
  ctx.globalAlpha=1;
  // keep only real water
  ctx.globalCompositeOperation='destination-in';
  ctx.drawImage(s3.mask,0,top,1024,960,0,top,1024,960);
  ctx.globalCompositeOperation='source-over';
  // splash foam and mist at the foot of separate falls
  for(const [si,s]of s3.foam.entries()){
   if(s.y<top-60||s.y>top+1020)continue;
   const width=s.x1-s.x0,n=Math.min(90,Math.max(10,Math.round(width/5)));
   // churning foam band right on the splash line
   for(let i=0;i<n;i++){
    const life=(t*(1.1+hash(i,si+9)*.8)+hash(i,si+1))%1,px=s.x0+hash(i,si+2)*width,r=5+hash(i,si+4)*9+life*6,a=.42*Math.sin(life*Math.PI);
    const g=ctx.createRadialGradient(px,s.y-3,0,px,s.y-3,r);g.addColorStop(0,`rgba(250,254,255,${a})`);g.addColorStop(1,'rgba(240,250,255,0)');
    ctx.fillStyle=g;ctx.fillRect(px-r,s.y-3-r,r*2,r*2);
   }
   for(let i=0;i<n;i++){
    const life=(t*(.9+hash(i,si)*.7)+hash(i,si+7))%1,px=s.x0+hash(i,si+3)*width+Math.sin((t+i)*2.3)*3;
    const rise=life*(16+hash(i,si+5)*34),r=3+life*10,a=.5*(1-life)*(life<.12?life/.12:1);
    const g=ctx.createRadialGradient(px,s.y-rise,0,px,s.y-rise,r);
    g.addColorStop(0,`rgba(245,252,255,${a})`);g.addColorStop(1,'rgba(235,248,255,0)');
    ctx.fillStyle=g;ctx.fillRect(px-r,s.y-rise-r,r*2,r*2);
   }
   const cx=(s.x0+s.x1)/2,rw=width/2+26,pulse=.10+.04*Math.sin(t*1.7+si);
   ctx.save();ctx.translate(cx,s.y-18);ctx.scale(rw,30);
   const m=ctx.createRadialGradient(0,0,0,0,0,1);m.addColorStop(0,`rgba(225,242,255,${pulse})`);m.addColorStop(1,'rgba(225,242,255,0)');
   ctx.fillStyle=m;ctx.fillRect(-1,-1,2,2);ctx.restore();
  }
  return true;
 }

 const canvas2=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
 const blob=(r,rgb)=>{const c=canvas2(r*2,r*2),x=c.getContext('2d'),g=x.createRadialGradient(r,r,0,r,r,r);g.addColorStop(0,`rgba(${rgb},1)`);g.addColorStop(.45,`rgba(${rgb},.55)`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(0,0,r*2,r*2);return c;};

 // ---------- stage 1: palm crowns + river ----------
 // The r6 runtime painting is a crown-free plate with 37 crowns composited at 4x
 // (tools/prepare-stage1-r6-runtime.py). tools/fx-claude/build-stage1.py rebuilds each crown's
 // alpha and the crown-free plate behind it. Crown colour is copied every frame from the GL
 // output itself (the scene shader grades the painting); the plate is matched to the GL output
 // by a per-channel gain measured on the ring just outside each crown.
 const s1={crowns:[],ready:null};
 s1.load=()=>s1.ready??=Promise.all([fetch('../art/fx-claude/stage1-canopy.json').then(r=>r.json()),load('../art/fx-claude/stage1-crown.png'),load('../art/fx-claude/stage1-patch.webp'),load('../art/fx-claude/stage1-halo.png'),load('../art/fx-claude/stage1-water.png'),fetch('../art/fx-claude/stage1-shore.json').then(r=>r.json())]).then(([spec,crown,patch,halo,water,shore])=>{
  Object.assign(s1,{crownImg:crown,patchImg:patch,haloImg:halo,water,shore:shore.points});
  const pw=32,ph=28,a=canvas2(pw,ph).getContext('2d',{willReadFrequently:true}),b=canvas2(pw,ph).getContext('2d',{willReadFrequently:true});
  for(const c of spec.crowns){if(!c.use)continue;const [cx,cy]=c.cell,[,,bw,bh]=c.box;
   a.clearRect(0,0,pw,ph);a.drawImage(crown,cx,cy,bw,bh,0,0,pw,ph);b.clearRect(0,0,pw,ph);b.drawImage(halo,cx,cy,bw,bh,0,0,pw,ph);
   const A=a.getImageData(0,0,pw,ph).data,B=b.getImageData(0,0,pw,ph).data,ring=new Float32Array(pw*ph);let n=0;
   for(let i=0;i<pw*ph;i++){const w=(B[i*4+3]/255)*(1-A[i*4+3]/255);ring[i]=w>.5?w:0;if(ring[i])n++;}
   b.clearRect(0,0,pw,ph);b.drawImage(patch,cx,cy,bw,bh,0,0,pw,ph);const Q=b.getImageData(0,0,pw,ph).data,q=[0,0,0];
   for(let i=0;i<pw*ph;i++){const w=ring[i];if(w)for(let k=0;k<3;k++)q[k]+=Q[i*4+k]*w;}
   s1.crowns.push({...c,ring,ringCount:n,patchSum:q,gain:null,gainAt:-99,jump:0,seed:c.id*1.618});}
  const m=canvas2(water.width,water.height).getContext('2d',{willReadFrequently:true});m.drawImage(water,0,0);const md=m.getImageData(0,0,water.width,water.height).data,r=rng(77),gl=[];
  for(let i=0;i<20000&&gl.length<900;i++){const x=Math.floor(r()*water.width),y=Math.floor(r()*water.height);if(md[(y*water.width+x)*4]>200&&md[(Math.min(239,y+2)*water.width+x)*4]>200)gl.push([x,y,r(),r()]);}
  s1.glints=gl.sort((p,q)=>p[0]-q[0]);
  s1.shore.sort((p,q)=>p[0]-q[0]);
  s1.wave1=dashes(512,256,150,101,.55);s1.wave2=dashes(512,256,110,203,.75);
  s1.foam=(()=>{const c=canvas2(24,6),x=c.getContext('2d'),g=x.createLinearGradient(0,0,24,0);g.addColorStop(0,'rgba(245,252,255,0)');g.addColorStop(.3,'rgba(245,252,255,.95)');g.addColorStop(.7,'rgba(245,252,255,.95)');g.addColorStop(1,'rgba(245,252,255,0)');x.fillStyle=g;x.beginPath();x.ellipse(12,3,12,2.2,0,0,Math.PI*2);x.fill();return c;})();s1.spark=blob(6,'250,254,255');
  s1.tmp=canvas2(256,224);s1.pat=canvas2(256,224);s1.add=canvas2(256,224);s1.wl=canvas2(1024,960);
  s1.probeA=canvas2(32,28).getContext('2d');
 }).catch(e=>{FX.error=String(e);});
 // tileable thin horizontal ripple highlights, like the painted water lines
 function dashes(w,h,count,seed,amax){
  const c=canvas2(w,h),x=c.getContext('2d'),r=rng(seed);
  for(let i=0;i<count;i++){const len=10+r()*38,th=1.2+r()*1.6,px=r()*w,py=r()*h,a=.25+r()*amax;
   for(const ox of [-w,0,w])for(const oy of [-h,0,h]){const g=x.createLinearGradient(px+ox,0,px+ox+len,0);g.addColorStop(0,'rgba(215,236,255,0)');g.addColorStop(.5,`rgba(235,247,255,${a})`);g.addColorStop(1,'rgba(215,236,255,0)');x.fillStyle=g;x.fillRect(px+ox,py+oy,len,th);}}
  return c;
 }
 const lowerBound=(arr,x)=>{let lo=0,hi=arr.length;while(lo<hi){const m=(lo+hi)>>1;arr[m][0]<x?lo=m+1:hi=m;}return lo;};

 function probeGain(c,gx,gy,gw,gh){
  const A=s1.probeA,q=c.patchSum;
  if(c.ringCount<20)return null;
  A.clearRect(0,0,32,28);A.drawImage(back,gx,gy,gw,gh,0,0,32,28);
  const P=A.getImageData(0,0,32,28).data,s=[0,0,0];
  for(let i=0;i<896;i++){const w=c.ring[i];if(!w)continue;for(let k=0;k<3;k++)s[k]+=P[i*4+k]*w;}
  return s.map((v,k)=>Math.max(.25,Math.min(1.8,(v+8)/(q[k]+8))));
 }

 function drawCrowns(origin,t,phase){
  const sx=back.width/1024,sy=back.height/960,vx=origin.x*4,vy=origin.y*4;let drawn=0,probed=false;
  for(const c of s1.crowns){
   const [bx,by,bw,bh]=c.box;if(bx+bw<vx||bx>vx+1024)continue;
   // only crowns fully inside the drawn backdrop (their pixels are copied from it)
   const gx=Math.floor((bx-vx)*sx),gy=Math.floor((by-vy)*sy),gw=Math.ceil((bx+bw-vx)*sx)-gx,gh=Math.ceil((by+bh-vy)*sy)-gy,[cx,cy]=c.cell;
   const inside=gx>=0&&gx+gw<=back.width&&gy>=0&&gy+gh<=back.height;
   if((!c.gain||phase-c.gainAt>=60||phase<c.gainAt)&&!probed){if(inside){probed=true;const g=probeGain(c,gx,gy,gw,gh);if(g){c.jump=c.gain?Math.max(...g.map((v,k)=>Math.abs(v-c.gain[k]))):0;c.gain=c.gain&&c.jump<.08?c.gain.map((v,k)=>v*.5+g[k]*.5):g;}}c.gainAt=phase;}
   if(!c.gain)continue;
   // calm the sway while the grading changes (fades, flashes) or at the screen edge
   const edge=Math.min(1,Math.max(0,Math.min(gx,back.width-gx-gw)/(24*sx))),calm=(c.jump>.08?0:1)*edge;
   if(calm<=0)continue;
   // work at backdrop pixel resolution so the copied crown stays exactly as sharp as the backdrop
   const W=Math.ceil(gw),H=Math.ceil(gh);for(const cv of [s1.tmp,s1.pat,s1.add])if(cv.width<W||cv.height<H){cv.width=Math.max(cv.width,W);cv.height=Math.max(cv.height,H);}
   const tx=s1.tmp.getContext('2d'),px=s1.pat.getContext('2d'),ax=s1.add.getContext('2d'),g=c.gain.map(v=>Math.min(1,v));
   tx.globalCompositeOperation='source-over';tx.clearRect(0,0,W,H);tx.drawImage(back,gx,gy,gw,gh,0,0,gw,gh);
   // plate = exact backdrop outside the crown, graded crown-free painting under the crown
   px.globalCompositeOperation='source-over';px.clearRect(0,0,W,H);px.drawImage(s1.tmp,0,0);
   ax.globalCompositeOperation='source-over';ax.clearRect(0,0,W,H);ax.drawImage(s1.patchImg,cx,cy,bw,bh,0,0,gw,gh);
   ax.globalCompositeOperation='multiply';ax.fillStyle=`rgb(${g.map(v=>Math.round(v*255))})`;ax.fillRect(0,0,gw,gh);
   ax.globalCompositeOperation='destination-in';ax.drawImage(s1.crownImg,cx,cy,bw,bh,0,0,gw,gh);ax.globalCompositeOperation='source-over';
   px.drawImage(s1.add,0,0);
   tx.globalCompositeOperation='destination-in';tx.drawImage(s1.crownImg,cx,cy,bw,bh,0,0,gw,gh);tx.globalCompositeOperation='source-over';
   ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(s1.pat,0,0,gw,gh,gx,gy,gw,gh);
   // small rotation about the trunk top + frond tips bobbing (stronger away from the trunk)
   const [pvx,pvy]=c.pivot,cw=c.crown[2],e=c.seed;
   const theta=calm*(.042*Math.sin(t*1.25+e)+.018*Math.sin(t*2.9+e*2.3)),bobA=calm*3.2;
   const qx=(pvx-vx)*sx,qy=(pvy-vy)*sy,step=Math.max(8,Math.round(8*sx));
   ctx.translate(qx,qy);ctx.rotate(theta);
   for(let x0=0;x0<gw;x0+=step){
    const mid=(gx+x0+step/2-qx)/sx,d=Math.min(1,Math.abs(mid)/(cw*.5)),bob=bobA*sy*Math.pow(d,1.6)*Math.sin(t*2.1+e*1.7+Math.abs(mid)*.012);
    const w=Math.min(step+1,gw-x0);ctx.drawImage(s1.tmp,x0,0,w,gh,gx+x0-qx,gy-qy+bob,w,gh);
   }
   ctx.restore();drawn++;
  }
  return drawn;
 }

 function drawRiver(origin,t){
  const vx=origin.x*4,vy=origin.y*4,W=s1.wl,x=W.getContext('2d');
  x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,1024,960);
  // two ripple layers drift in opposite directions and breathe out of phase -> shimmering surface
  for(const [img,speed,phase,dy]of [[s1.wave1,-16,0,0],[s1.wave2,11,2.1,37]]){
   const p=x.createPattern(img,'repeat');p.setTransform(new DOMMatrix().translate(-vx+t*speed,dy+Math.sin(t*.6+phase)*3));
   x.globalAlpha=.32+.22*Math.sin(t*1.7+phase);x.fillStyle=p;x.fillRect(0,0,1024,960);
  }
  x.globalAlpha=1;const i0=lowerBound(s1.glints,origin.x-4);
  for(let i=i0;i<s1.glints.length&&s1.glints[i][0]<origin.x+260;i++){
   const [gx,gy,h1,h2]=s1.glints[i],tw=Math.pow(Math.max(0,Math.sin(t*(2.2+h2*2.5)+h1*40)),10);if(tw<.04)continue;
   const px=(gx-origin.x)*4+((t*6*(h2-.5))%8),py=(gy-origin.y)*4,w=6+h1*10;x.globalAlpha=.85*tw;x.drawImage(s1.spark,px-w,py-2.5,w*2,5);
  }
  x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=true;
  x.drawImage(s1.water,origin.x,origin.y,256,240,0,0,1024,960);
  x.globalCompositeOperation='source-over';const j0=lowerBound(s1.shore,origin.x-3);
  for(let i=j0;i<s1.shore.length&&s1.shore[i][0]<origin.x+259;i++){
   const [sx,sy,nx,ny]=s1.shore[i];if(!ny||sx%2)continue;
   const wave=Math.sin(t*2.4-sx*.21+sy*.13),a=.7*Math.pow(Math.max(0,wave),1.8);if(a<.04)continue;
   const push=(.5+wave)*3,px=(sx-origin.x+.5)*4+nx*push,py=(sy-origin.y+.5)*4+ny*push,len=10+6*wave;
   x.globalAlpha=a;x.drawImage(s1.foam,px-len/2,py-1.5,len,3);
  }
  x.globalAlpha=1;
  ctx.drawImage(W,vx,vy);
 }

 function drawStage1(origin,t,phase){
  if(!s1.tmp)return false;
  drawRiver(origin,t);
  FX.audit.crowns=drawCrowns(origin,t,phase);
  return true;
 }

 // ---------- stages 2/4: electric barriers ----------
 // Same native detection as environment-restore.js (CHR 252..255, palette 4); the barrier's own
 // flicker stays native. Adds a breathing glow, pulses running along it, arcs and post sparks.
 const elec={glowB:blob(16,'110,210,255'),glowR:blob(16,'255,150,110'),spark:blob(5,'250,255,255')};
 function barrierRuns(){
  const ppu=nes.ppu,base=ppu.f_bgPatternTable?256:0,rows=new Map();
  for(let y=120;y<176;y+=8)for(let x=32;x<224;x+=8){
   const j=y*320+x+32,id=ppu.bgTileContext[j],pal=ppu.bgAttrContext[j];
   if(id<252||id>255||pal!==4)continue;
   const tile=ppu.ptTile[base+id],pts=[];
   for(let dx=0;dx<8;dx++){let yy=0,n=0;for(let dy=0;dy<8;dy++){const v=tile.pix[dy*8+dx],color=ppu.imgPalette[pal+v],peak=Math.max(color&255,color>>8&255,color>>16&255);if(v&&peak>150){yy+=dy+.5;n++;}}if(n)pts.push([x+dx+.5,y+yy/n]);}
   if(pts.length>1){const k=y>>3;(rows.get(k)??rows.set(k,[]).get(k)).push(...pts);}
  }
  return [...rows.values()].map(r=>r.sort((a,b)=>a[0]-b[0]));
 }
 function drawElectric(origin,t,phase){
  if(renderer.wholeStats?.boss)return false;
  const runs=barrierRuns();FX.audit.barriers=runs.length;if(!runs.length)return false;
  const blue=level===1,glow=blue?elec.glowB:elec.glowR,core=blue?'rgba(190,240,255,':'rgba(255,215,190,';
  ctx.setTransform(layer.width/256,0,0,layer.height/240,0,0);
  for(const [ri,run]of runs.entries()){
   const x0=run[0][0],x1=run[run.length-1][0],len=Math.max(1,x1-x0),yMid=run.reduce((s,p)=>s+p[1],0)/run.length;
   const breathe=.42+.16*Math.sin(t*9+ri)+.1*Math.sin(t*23.7+ri*2);
   ctx.globalAlpha=breathe;for(let x=x0;x<=x1;x+=6)ctx.drawImage(glow,x-9,yMid-9,18,18);
   for(let k=0;k<3;k++){const pos=((t*(70+k*23)+k*len/3+ri*31)%(len+20))-10;if(pos<0||pos>len)continue;const p=run[Math.round(pos/len*(run.length-1))];
    ctx.globalAlpha=.9;ctx.drawImage(glow,p[0]-8,p[1]-8,16,16);ctx.globalAlpha=1;ctx.drawImage(elec.spark,p[0]-3,p[1]-3,6,6);ctx.drawImage(elec.spark,p[0]-6,p[1]-1.2,12,2.4);}
   const r=rng(phase*977+ri*131+1),arcs=r()<.55?1+Math.floor(r()*2):0;
   ctx.lineCap='round';ctx.lineJoin='round';
   for(let a=0;a<arcs;a++){
    let px=x0+r()*len,py=yMid;const steps=2+Math.floor(r()*3),dir=r()<.5?-1:1;
    ctx.beginPath();ctx.moveTo(px,py);for(let s=0;s<steps;s++){px+=(r()-.5)*6;py+=dir*(.8+r()*1.4);ctx.lineTo(px,py);}
    ctx.globalAlpha=1;ctx.strokeStyle=core+'.35)';ctx.lineWidth=1.8;ctx.stroke();ctx.strokeStyle=core+'.95)';ctx.lineWidth=.6;ctx.stroke();
    ctx.globalAlpha=.8;ctx.drawImage(elec.spark,px-2,py-2,4,4);
   }
   for(const ex of [x0,x1]){const f=Math.pow(Math.max(0,Math.sin(t*13+ex)),4);ctx.globalAlpha=.3+.6*f;ctx.drawImage(glow,ex-5,yMid-5,10,10);}
  }
  ctx.globalAlpha=1;return true;
 }

 // ---------- stage 5: wind-driven snow ----------
 const snow={layers:[[140,.55,.45,.35,26,.22],[70,.75,.75,.7,42,.5],[24,.85,1.15,1.15,66,.95]].map(([n,a,r,par,fall,sway],li)=>{const g=rng(500+li);return {a,r,par,fall,sway,flakes:Array.from({length:n},()=>[g(),g(),g(),g()])};}),flake:(()=>{const c=canvas2(16,16),x=c.getContext('2d'),g=x.createRadialGradient(8,8,0,8,8,8);g.addColorStop(0,'rgba(248,252,255,1)');g.addColorStop(.45,'rgba(240,247,255,.9)');g.addColorStop(1,'rgba(235,244,255,0)');x.fillStyle=g;x.fillRect(0,0,16,16);return c;})(),mist:null};
 // ---------- stage 5: open-water pool + striped ice river ----------
 // Masks come from the native complete-world reference (tools/fx-claude/build-stage5.py):
 // R = open pool, G = striped ice river. Only masked pixels change; the painting is not warped.
 const s5={ready:null};
 s5.load=()=>s5.ready??=load('../art/fx-claude/stage5-water.png').then(img=>{
  const W=img.width,H=img.height,c=canvas2(W,H),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);const d=x.getImageData(0,0,W,H);
  const mk=ch=>{const m=canvas2(W,H),mx=m.getContext('2d'),o=mx.createImageData(W,H);for(let i=0;i<W*H;i++){o.data[i*4]=o.data[i*4+1]=o.data[i*4+2]=255;o.data[i*4+3]=d.data[i*4+ch];}mx.putImageData(o,0,0);return m;};
  s5.pool=mk(0);s5.ice=mk(1);
  const r=rng(55),gl=[];for(let i=0;i<60000&&gl.length<1400;i++){const px=Math.floor(r()*W),py=Math.floor(r()*H),k=(py*W+px)*4;if(d.data[k]>200||d.data[k+1]>200)gl.push([px/2,py/2,r(),r(),d.data[k]>200?1:0]);}
  s5.glints=gl.sort((a,b)=>a[0]-b[0]);
  s5.rip1=dashes(512,256,170,311,.6);s5.rip2=dashes(512,256,120,313,.8);s5.streak=dashes(1024,256,60,317,.5);
  s5.spark=blob(6,'240,250,255');s5.wl=canvas2(1024,960);s5.wl2=canvas2(1024,960);
 }).catch(e=>{FX.error=String(e);});
 function drawIce5(origin,t){
  if(!s5.wl)return;
  const vx=origin.x*4,vy=origin.y*4;
  const layer5=(W,mask,passes)=>{const x=W.getContext('2d');x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,1024,960);
   for(const [img,speed,base,amp,ph,dy,sy]of passes){const p=x.createPattern(img,'repeat');p.setTransform(new DOMMatrix().translate(-vx+t*speed,dy+Math.sin(t*.5+ph)*2).scale(1,sy));x.globalAlpha=Math.max(0,base+amp*Math.sin(t*1.6+ph));x.fillStyle=p;x.fillRect(0,0,1024,960);}
   return x;};
  // open water: two ripple layers drifting against each other + twinkles
  const a=layer5(s5.wl,s5.pool,[[s5.rip1,-18,.36,.2,0,0,1],[s5.rip2,13,.3,.2,2.2,29,1]]);
  // ice river: slow long sheen streaks flowing one way, very soft
  const b=layer5(s5.wl2,s5.ice,[[s5.streak,-34,.6,.15,0,0,.7],[s5.rip1,-52,.42,.14,1.3,11,.6],[s5.rip2,-21,.3,.12,2.6,23,.8]]);
  const i0=lowerBound(s5.glints,origin.x-4);
  for(let i=i0;i<s5.glints.length&&s5.glints[i][0]<origin.x+260;i++){
   const [gx,gy,h1,h2,isPool]=s5.glints[i],tw=Math.pow(Math.max(0,Math.sin(t*(1.8+h2*2.4)+h1*40)),12);if(tw<.04)continue;
   const X=isPool?a:b,px=(gx-origin.x)*4,py=(gy-origin.y)*4,w=isPool?6+h1*10:4+h1*6;X.globalAlpha=(isPool?.85:.7)*tw;X.drawImage(s5.spark,px-w,py-2.5,w*2,5);
  }
  for(const [x,m]of [[a,s5.pool],[b,s5.ice]]){x.globalAlpha=1;x.globalCompositeOperation='destination-in';x.imageSmoothingEnabled=true;x.drawImage(m,origin.x*2,origin.y*2,512,480,0,0,1024,960);x.globalCompositeOperation='source-over';}
  ctx.drawImage(s5.wl,vx,vy);ctx.drawImage(s5.wl2,vx,vy);
 }
 function drawStage5(origin,t){
  drawIce5(origin,t);
  ctx.setTransform(layer.width/1024,0,0,layer.height/960,0,0);
  const wind=38+22*Math.sin(t*.23)+14*Math.sin(t*.71);
  for(const L of snow.layers){
   ctx.globalAlpha=L.a;
   for(const [u,v,s,ph]of L.flakes){
    const speed=.8+s*.5,x=((u*1150+t*wind*L.par*speed-origin.x*4*L.par+Math.sin(t*1.3*speed+ph*6)*L.sway*14)%1150+1150)%1150-60,y=((v*1040+t*L.fall*speed*(1+L.par)-origin.y*4*L.par)%1040+1040)%1040-40,rr=L.r*4*(.7+s*.6);
    ctx.drawImage(snow.flake,x-rr,y-rr,rr*2,rr*2);
   }
  }
  const g=(t*.09)%1,ga=Math.pow(Math.max(0,Math.sin(g*Math.PI)),2)*.13;
  if(ga>.01){snow.mist??=(()=>{const c=canvas2(512,128),x=c.getContext('2d'),r=rng(9);for(let i=0;i<70;i++){const px=90+r()*332,py=40+r()*48,rr=20+r()*30,gr=x.createRadialGradient(px,py,0,px,py,rr);gr.addColorStop(0,'rgba(235,243,255,.5)');gr.addColorStop(1,'rgba(235,243,255,0)');x.fillStyle=gr;x.fillRect(px-rr,py-rr,rr*2,rr*2);}
   // soft edges on all sides so the band never shows a cut line
   x.globalCompositeOperation='destination-in';const fx=x.createLinearGradient(0,0,512,0);fx.addColorStop(0,'rgba(0,0,0,0)');fx.addColorStop(.25,'#000');fx.addColorStop(.75,'#000');fx.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=fx;x.fillRect(0,0,512,128);const fy=x.createLinearGradient(0,0,0,128);fy.addColorStop(0,'rgba(0,0,0,0)');fy.addColorStop(.3,'#000');fy.addColorStop(.7,'#000');fy.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=fy;x.fillRect(0,0,512,128);x.globalCompositeOperation='source-over';return c;})();
   const mx=-600+g*2300-((origin.x*4*.6)%400);ctx.globalAlpha=ga;ctx.drawImage(snow.mist,mx,600,1200,300);}
  ctx.globalAlpha=1;return true;
 }

 // ---------- frame driver ----------
 const handlers={0:drawStage1,1:drawElectric,2:drawStage3,3:drawElectric,4:drawStage5};
 const assets={0:s1,2:s3,4:s5},fresh={0:()=>({crowns:[]}),2:()=>({foam:[]}),4:()=>({})};
 function keepOnly(lv){
  for(const [k,o]of Object.entries(assets)){
   if(+k===lv){o.load();continue;}
   for(const c of Object.values(o))if(c instanceof HTMLCanvasElement){c.width=c.height=0;}
   const load=o.load;for(const key of Object.keys(o))delete o[key];Object.assign(o,fresh[k](),{ready:null,load});
  }
 }
 let keptLevel=-1;
 let lastKey='';
 function sync(){
  const want=FX.enabled&&effects&&started&&nes&&gameplayPresentationActive()&&handlers[level]&&!back.hidden;
  if(!want){if(!layer.hidden){layer.hidden=true;lastKey='';}return;}
  if(keptLevel!==level){keptLevel=level;keepOnly(level);}
  if(layer.width!==back.width||layer.height!==back.height){layer.width=back.width;layer.height=back.height;lastKey='';}
  const st=back.style,ls=layer.style;
  for(const k of ['left','right','top','bottom','width','height','objectFit','inset'])if(ls[k]!==st[k])ls[k]=st[k];
  const origin=renderer.getOrigin(renderer.worldStages[level],nes.ppu),phase=Math.floor(clock*30),key=level+':'+origin.x+':'+origin.y+':'+phase+':'+layer.width;
  if(key===lastKey){if(layer.hidden)layer.hidden=false;return;}
  lastKey=key;
  ctx.setTransform(1,0,0,1,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.clearRect(0,0,layer.width,layer.height);
  // canvas pixels per 4x-native unit; world anchored by translate
  ctx.setTransform(layer.width/1024,0,0,layer.height/960,-origin.x*4*layer.width/1024,-origin.y*4*layer.height/960);
  FX.audit={stage:level+1,origin,phase,canvas:[layer.width,layer.height]};
  const ok=handlers[level](origin,phase/30,phase);
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  layer.hidden=!ok;FX.audit.drawn=ok;
 }
 const prior=paint;paint=function(){const r=prior();try{sync();}catch(e){FX.error=String(e.stack||e);layer.hidden=true;}return r;};
 (window.stageResourcePreparers106??=[]).push(async stage=>{keptLevel=stage-1;keepOnly(stage-1);if(stage===1)await s1.ready;if(stage===5)await s5.ready;if(stage===3){await s3.ready;
  // warm the mask and patterns on the GPU behind the loading screen
  const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d');x.drawImage(s3.mask,0,0,64,64);x.fillStyle=s3.pNear;x.fillRect(0,0,64,64);x.getImageData(0,0,1,1);}});
})();
