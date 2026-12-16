/* Presentation-only registration. Source images and native coordinates stay immutable. */
(()=>{
 const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const load=async name=>{const img=new Image();img.src='../art/fx-claude/stage1-'+name;await img.decode();return img};
 // Read the original r6 edge near each native contact, then move its local strip.
 function registerGrass111(out){
  const original=out;
  const ctx=out.getContext('2d'),pixels=ctx.getImageData(0,0,out.width,out.height).data;
  const samples=[];
  for(const [left,y,right] of window.platforms111||[]){
   for(let row=0;row<4;row++){
    const origin=832*row-64,l=Math.max(left-origin,0),r=Math.min(right-origin,960);
    if(r<=l)continue;
    const Y=(row*240+y)*4;
    const offsets=[];
    for(let x=l;x<r;x++){
     let edge=null,run=0;
     for(let j=-38;j<=12;j++){
      const p=((Y+j)*out.width+x*4+2)*4,R=pixels[p],G=pixels[p+1],B=pixels[p+2];
      run=G>112&&G>1.42*B&&G>.86*R?run+1:0;
      if(run===5){edge=j-4;break}
     }
     offsets.push(edge);
    }
    const valid=offsets.filter(v=>v!==null).sort((a,b)=>a-b);
    // A full ledge moves together. Individual bright leaves must not bend the stone.
    const lowShelf=left===2720&&y===208;
    const shift=lowShelf?58:Math.min(25,Math.max(0,-valid[Math.floor(valid.length*.75)]-2));
    if((lowShelf||valid.length>=(r-l)*.7)&&shift>1&&!(left===3008&&y===208)){
     const top=lowShelf?88:56,height=top+56;
     const start=lowShelf?Math.max(0,l-6):l;
     const strip=canvas((r-start)*4,height),a=strip.getContext('2d');
     a.drawImage(original,start*4,Y-top-shift,strip.width,height,0,0,strip.width,height);
     a.globalCompositeOperation='destination-in';
     for(const [u,v,fade] of [[strip.width,0,14],[0,height,lowShelf?20:32]]){
      const g=a.createLinearGradient(0,0,u,v);
      g.addColorStop(0,'transparent');g.addColorStop(fade/(u+v),'#fff');
      g.addColorStop(1-fade/(u+v),'#fff');g.addColorStop(1,'transparent');
      a.fillStyle=g;a.fillRect(0,0,strip.width,height);
     }
     ctx.drawImage(strip,start*4,Y-top);
    }
    samples.push([left,y,right,row,shift,offsets.filter(v=>v!==null).length]);
   }
  }
  window.grassAudit111=samples;
 }
 window.platforms111=[[1376,80,1888,80],[2048,80,2208,80],[2496,80,2560,80],[32,112,1440,112],[1856,112,2080,112],[2240,112,2304,112],[2464,112,2528,112],[2592,112,2656,112],[3008,112,3136,112],[160,144,256,144],[416,144,480,144],[1600,144,1824,144],[2176,144,2272,144],[2336,144,2400,144],[2624,144,2784,144],[2944,144,3008,144],[3136,144,3168,144],[640,160,736,160],[1504,160,1568,160],[2112,160,2144,160],[2528,160,2560,160],[3040,160,3136,160],[256,176,288,176],[352,176,384,176],[1920,176,1984,176],[2016,176,2080,176],[2368,176,2464,176],[2848,176,2912,176],[3168,176,3200,176],[288,208,352,208],[608,208,672,208],[1408,208,1504,208],[1728,208,1920,208],[2336,208,2368,208],[2496,208,2528,208],[2720,208,2816,208],[3008,208,3248,208]];
 const ready=Promise.all([load('crown.png'),load('patch.webp'),fetch('../art/fx-claude/stage1-canopy.json').then(r=>r.json())]);
 let crowns=[];
 ready.then(([atlas,patch,spec])=>{
  crowns=spec.crowns.map(c=>{
   const [sx,sy]=c.cell,[,,w,h]=c.box,background=canvas(w,h),leaf=canvas(w,h);
   leaf.getContext('2d').drawImage(atlas,sx,sy,w,h,0,0,w,h);
   const a=background.getContext('2d');a.drawImage(patch,sx,sy,w,h,0,0,w,h);
   a.globalCompositeOperation='destination-in';a.drawImage(leaf,0,0);
   return {...c,background,leaf};
  });
 }).catch(e=>window.canopyError111=String(e));
 window.drawLeaves111=(ctx,left,width)=>{
  if(!effects||!renderer.trialScenes?.enabled||!window.fxClaude?.enabled||!crowns.length)return;
  const vx=renderer.wholeStats.origin.x*4,t=clock,visible=[],extra=[];
  ctx.save();ctx.translate(left,0);ctx.scale(width/1024,1);
  for(const c of crowns){
   const [bx,by,bw,bh]=c.box,x=bx-vx,edge=Math.min(x,1024-x-bw);
   if(edge<=-bw)continue;
   visible.push(c.id);
   // Claude handles fully visible crowns. Supply the missing clipped silhouettes.
   if(c.use&&by>=0&&edge>=96)continue;
   const mix=c.use&&by>=0?Math.min(1,(96-edge)/96):1;
   const [px,py]=c.pivot,wind=Math.sin(t*.93-px*.0018)+.26*Math.sin(t*1.83-px*.0029);
   ctx.save();ctx.globalAlpha=mix;ctx.drawImage(c.background,x,by);
   ctx.translate(px-vx,py);ctx.rotate(.048*wind+.012*Math.sin(2.8*t-px*.003));
   const base=bx-px;
   for(let i=0;i<bw;i+=8){
    const d=Math.min(1,Math.abs(base+i+4)/(bw*.46));
    const bend=d*d*(4.6*Math.sin(t*1.65-px*.002+i*.015)+1.25*Math.sin(t*2.9-px*.003+i*.03));
    const w=Math.min(8,bw-i);
    ctx.drawImage(c.leaf,i,0,w,bh,base+i,by-py+bend,w,bh);
   }
   ctx.restore();extra.push(c.id);
  }
  ctx.restore();window.canopyAudit111={visible,extra};
 };
 // Reuse undistorted r6 stone faces locally instead of the stretched lower row.
 window.registerR6111=source=>{
  const out=canvas(source.width,source.height),x=out.getContext('2d');
  x.drawImage(source,0,0);
  function patch(sx,sy,dx,dy,w,h,feather){
   const part=canvas(w*4,h*4),a=part.getContext('2d');
   a.drawImage(source,sx*4,sy*4,w*4,h*4,0,0,w*4,h*4);
   a.globalCompositeOperation='destination-in';
   for(const [u,v] of [[w*4,0],[0,h*4]]){
    const g=a.createLinearGradient(0,0,u,v),r=Math.min(.49,feather*4/(u+v));
    g.addColorStop(0,'transparent');g.addColorStop(r,'black');g.addColorStop(1-r,'black');g.addColorStop(1,'transparent');
    a.fillStyle=g;a.fillRect(0,0,w*4,h*4);
   }
   x.drawImage(part,dx*4,dy*4);
  }
  // The static upper rim at world x=2982 was baked above the moving cell.
  patch(365,618,545,875,33,21,4);
  // Restore only the rock behind the seven recorded cells, in both copies
  // where the same world region straddles an atlas overlap.
  for(const [wx,wy] of [[320,144],[1248,144],[1568,144],[1632,112],[1824,112],[2272,176],[2976,176]]){
   for(let row=0;row<4;row++){
    const u=wx-row*832+64,v=wy+row*240;
    if(u<0||u>=960)continue;
    patch(340+wx%52,610,u-8,v-14,48,23,5);
   }
  }
  // Feather the forest boundary without extending into the wall or palm trunks.
  for(let i=0;i<18;i++){
   x.globalAlpha=(18-i)/18;
   x.drawImage(source,(768+i)*4,720*4,4,114*4,(767-i)*4,720*4,4,114*4);
  }
  x.globalAlpha=1;
  registerGrass111(out);
  rock117(out);
  jungle120(out,source,renderer.worldStages[0].screens);
  return out;
 };
 window.layerSource111=async()=>{await ready;return crowns};
})();
/* Equalize low-frequency lighting on matching overlap bands without moving geometry. */
window.matchBands111=function(surface,pack,stage){
 if(!surface||!pack||pack.kind==='views')return;
 const vertical=pack.kind==='columns',count=vertical?pack.columns:pack.rows;
 const along=vertical?surface.height:surface.width,cross=(vertical?surface.width:surface.height)/count;
 const scale=along/(pack.core+2*pack.overlap),radius=Math.floor(scale*pack.overlap*.85);
 if(!Number.isInteger(cross)||radius<2)return;
 const x=surface.getContext('2d'),stats=[];
 for(let i=1;i<count;i++){
  const bands=[i-1,i].map((page,index)=>{
   const center=Math.round((pack.overlap+(index?0:pack.core))*scale),start=page*cross;
   const args=vertical?[start,center-radius,cross,2*radius]:[center-radius,start,2*radius,cross];
   return {args,data:x.getImageData(...args)};
  });
  const [a,b]=bands.map(o=>o.data.data);
  const sums=[0,0,0];let samples=0;
  for(let p=0;p<a.length;p+=64){
   const delta=Math.max(...sums.map((_,c)=>Math.abs(a[p+c]-b[p+c])));
   if(delta>48||a[p+3]<240||b[p+3]<240)continue;
   for(let c=0;c<3;c++)sums[c]+=b[p+c]-a[p+c];
   samples++;
  }
  const gain=sums.map(n=>Math.max(-10,Math.min(10,n/Math.max(1,samples)/2)));
  stats.push(gain);
  if(Math.max(...gain.map(Math.abs))<.5)continue;
  for(let p=0;p<a.length;p+=4){
   const u=vertical?Math.floor(p/4/cross):p/4%(2*radius);
   const t=1-Math.abs(1-u/radius),weight=t*t*(3-2*t);
   for(let c=0;c<3;c++){const d=gain[c]*weight;a[p+c]+=d;b[p+c]-=d}
  }
  for(const o of bands)x.putImageData(o.data,...o.args.slice(0,2));
 }
 (window.bandAudit111??={})[stage]=stats;
};

// Row 176 opens from left to right. Sample the actual tile row so
// intermediate frames keep the undamaged portion of the facade.
function passage117(ctx,tiles){
 const tile=x=>tiles[176*320+32+x];
 if(tile(144)!==251||tile(152)!==0)return;
 let end=160;
 while(end<256&&tile(end)===0)end+=8;
 ctx.scale(4,4);
 const shadow=ctx.createLinearGradient(0,164,0,192);
 shadow.addColorStop(0,'rgba(2,10,14,0)');
 shadow.addColorStop(.41,'rgba(2,10,14,.95)');
 shadow.addColorStop(1,'#101c20');
 ctx.fillStyle=shadow;ctx.fillRect(144,164,16,28);
 ctx.globalAlpha=.55;ctx.fillRect(160,164,end-160,28);ctx.globalAlpha=1;
 // Use the existing ribbed frame immediately below the fortress core.
 const plate=renderer.worldStages[0].originalImage;
 const rail=ctx.createLinearGradient(0,192,0,200);
 ['#c5b78e','#594934','#292927','#070b0d'].forEach((c,i)=>rail.addColorStop(i/3,c));
 ctx.fillStyle=rail;ctx.fillRect(144,192,end-144,8);
 ctx.globalAlpha=.8;
 for(let j=144;j<end;j+=32){
  const w=Math.min(32,end-j);
  ctx.drawImage(plate,4*(640+147),4*(720+198),w*4,26,j,193,w,6.5);
 }
 ctx.globalAlpha=1;

}

// Cap displacements measured against each native 32-wide cell, including
// both sides of the two packed overlaps. Never move a player or a hazard.
const ledges117=fetch('ledges117.json').then(r=>r.json());
async function registerFalls117(surface){
 if(surface.falls117)return;
 const rows=await ledges117,k=surface.width/768,ctx=surface.getContext('2d');
 const block=document.createElement('canvas');block.width=32*k;block.height=32*k;
 const g=block.getContext('2d');
 for(const [x,y,d] of rows){
  if(!d||Math.abs(d)>7)continue;
  g.drawImage(surface,x*k,(y-12)*k,32*k,32*k,0,0,block.width,block.height);
  // Piecewise linear mapping keeps both ends of the strip fixed.
  const src=[-12,d-2,d+5,20],dst=[-12,-2,5,20];
  for(let i=0;i<3;i++){
   const top=Math.round((y+dst[i])*k),end=Math.round((y+dst[i+1])*k);
   ctx.drawImage(block,0,(12+src[i])*k,block.width,(src[i+1]-src[i])*k,x*k,top,block.width,end-top);
  }
 }
 surface.falls117=true;
}

// Break the bright diagonal repetition in the r6 rock interiors. Keep the
// local colour, texture and silhouette. Use world coordinates across overlaps.
function rock117(surface){
 const c=surface.getContext('2d'),w=surface.width;
 if(w!==3840)return;
 const sample=c.getImageData(350*4,610*4,340,100).data;
 const hash=(x,y)=>{let n=Math.imul(x,1597334677)^Math.imul(y,3812015801);n=Math.imul(n^(n>>>16),2246822519);return ((n^(n>>>13))>>>0)/4294967296};
 for(let row=0;row<4;row++){
  const cliff=cliffBand118(row);
  const img=c.getImageData(0,row*960+360,w,600),a=img.data;
  // Estimate rock coverage over a local footprint so that the old dark
  // diagonal joints disappear with their highlights. Reject grass and sea.
  const stride=w/4,mask=new Uint8Array(stride*150);
  for(let y=0;y<150;y++)for(let x=0;x<stride;x++){
   let hits=0;
   for(let j=Math.max(0,y-4);j<=Math.min(149,y+4);j+=2)for(let i=Math.max(0,x-4);i<=Math.min(stride-1,x+4);i+=2){
    const q=4*((4*j+2)*w+4*i+2);
    if(a[q]>26&&a[q]>=a[q+1]*.97&&a[q+1]>a[q+2]*1.08)hits++;
   }
   mask[y*stride+x]=hits;
  }
  for(let j=0;j<600;j++)for(let i=0;i<w;i++){
   const p=(j*w+i)*4,r=a[p],g=a[p+1],b=a[p+2];
   const fill=Math.min(1,Math.max(0,(mask[(j>>2)*stride+(i>>2)]-3)/10));
   const edge=Math.max(0,Math.min(1,(r*1.18+5-g)/8,(g+3-b)/7));
   const cover=cliff&&fill>=.7&&r<48&&g<50&&b<42?1:edge;
   if(!cover||!fill)continue;
   const x=row*832-64+i/4,y=90+j/4;
   if(x<18||x>3198||x<1376&&y<124||x>1856&&x<2048&&y<124||x>=2208&&x<2496&&y<124||x>=2560&&y<124||x>764&&x<1185&&(x<896||x>1055))continue;
   if(cliff){
    // The old bark has the same warm highlights as the rock. Stop at
    // the individual trunk roots, including the low palms in the gullies.
    if((x>=2205&&x<2232&&y<145)||(x>=2253&&x<2282&&y<113)||
       (x>=2419&&x<2464&&y<164)||
       (x>=2655&&x<2691&&y<145)||(x>=2950&&x<2994&&y<145)||
       (x>=3171&&x<3199&&y<136))continue;
    // Warm mineral coverage is evaluated over a neighbourhood, so the
    // old black diagonal joints do not punch holes in the new cliff.
    const weight=Math.min(1,fill*1.65,cover*1.8,(x-18)/10,(3198-x)/10,(y-90)/6);
    const light=.77+.29*fill;
    const grey=(cliff[p]+cliff[p+1]+cliff[p+2])/3;
    for(let n=0;n<3;n++){
     const value=(cliff[p+n]*.9+grey*.10)*light;
     a[p+n]+=weight*(value+7-a[p+n]);
    }
    continue;
   }
   const u=(x+3*Math.sin(y*.15)+1.1*Math.sin(x*.34+y*.37))/39;
   const v=(y+.11*x+1.8*Math.sin(x*.13)+.4*Math.sin(x*.65))/24;
   let near=10,next=10,shade=0,tx=0,ty=0;
   for(let m=Math.floor(v)-1;m<=Math.floor(v)+1;m++)for(let n=Math.floor(u)-1;n<=Math.floor(u)+1;n++){
    const dx=u-n-.13-.74*hash(n,m),dy=v-m-.13-.74*hash(n+51,m);
    const d=dx*dx+dy*dy;
    if(d<near){next=near;near=d;
     tx=Math.floor(170+80*(hash(n+17,m)-.5)+dx*88);
     ty=Math.floor(50+dy*54);
     shade=.4+.56*hash(n,m+12)-.3*dy-.14*dx}
    else if(d<next)next=d;
   }
   const seam=Math.min(1,(next-near)*6),mix=fill*edge;
   const gain=1+mix*((.23+.77*seam)*shade-1);
   // Sample intact stone faces with independent offsets per facet.
   // Keep the dark boundary, cold forest, surf and grass in the base layer.
   const at=4*(Math.min(99,Math.max(0,ty))*340+Math.min(339,Math.max(0,tx)));

   const f=mix*(.82+.15*Math.min(1,Math.max(0,(y-165)/30)));
   for(let channel=0;channel<3;channel++){
    const local=a[p+channel];
    a[p+channel]=local*gain*(1-f)+f*(sample[at+channel]*.78+local*.14+8)*(.22+.78*seam)*(.32+shade);
   }
  }
  c.putImageData(img,0,row*960+360);
 }
}
// One palette and one brush scale across the entire jungle. Draw only
// the spans intersecting this packed row, including its two overlap gutters.
const cliff118=new Image();
cliff118.src='../art/stage1-layered-redraw/cliff-v119/cliff.png';
const cliffReady118=cliff118.decode().then(()=>true,()=>false);
function cliffBand118(row){
 if(!cliff118.naturalWidth)return null;
 const layer=document.createElement('canvas');layer.width=3840;layer.height=600;
 const g=layer.getContext('2d',{willReadFrequently:true});
 const start=row*832-64;
 const offsets=[8,354,135,422,206,62,298,166,388,95,253,12,336];
 for(let k=0;k<offsets.length;k++){
  const x=(256*k-start)*4;
  if(x>=3840||x+1120<=0)continue;
  g.drawImage(cliff118,0,offsets[k],1536,600,x,0,1120,600);
  if(!k||x+96<=0)continue;
  for(let j=0;j<96;j++){
   g.globalAlpha=1-j/96;
   g.drawImage(cliff118,(1024+j)*1536/1120,offsets[k-1],1536/1120,600,x+j,0,1,600);
  }
  g.globalAlpha=1;
 }
 return g.getImageData(0,0,3840,600).data;
}

// Original 32x32 cells begin at scanline 16. After the last shore,
// exposed forest and solid cliff are mutually exclusive down to line 239.
function jungle120(out,source,screens){
 const ctx=out.getContext('2d'),w=out.width;
 if(w!==3840)return;
 const columns=screens.flatMap(page=>Array.from({length:8},(_,i)=>
  Array.from({length:7},(_,j)=>page.supertiles[8*j+i])));
 const forest=columns.map(col=>col.slice(2).every(id=>id===40));
 const tops=columns.map(col=>16+32*col.findIndex(id=>id===0||id===107));
 const clamp=t=>Math.max(0,Math.min(1,t));
 // Pull the intact r6 canopy below each opening, away from the old
 // bottom-row patches. Use the same world samples in both atlas copies.
 const tmp=document.createElement('canvas');tmp.width=3840;tmp.height=960;
 const g=tmp.getContext('2d');g.drawImage(source,0,-2880);
 const trees=g.getImageData(0,0,w,960).data;
 for(let row=2;row<4;row++){
  const origin=row*832-64;
  const img=ctx.getImageData(0,row*960,w,960),a=img.data;
  const old=a.slice(),cliff=cliffBand118(row);
  if(!cliff)continue;
  for(let i=Math.max(0,(2176-origin)*4);i<Math.min(w,(3248-origin)*4);i++){
   const x=origin+i/4,col=x>>5,ids=columns[col],local=x%32;
   const open=forest[col],top=tops[col];
   const blendFrom=Math.max(tops[col-1],tops[col+1])-10;
   const start=open?Math.min(tops[col-1],tops[col+1])-12:Math.min(132,top);
   const side=forest[col-1]?local:forest[col+1]?32-local:32;
   for(let j=Math.max(360,start*4);j<960;j++){
    const y=j/4,p=4*(j*w+i);
    if(open){
     const t=(y-start)/(240-start);
     const u=2820+(col%3===0?local:32-local)*.72+1.7*Math.sin(col+t*6);
     const v=121+t*77+3*Math.sin(col+local*.14+t*5);
     const q=4*((v*4|0)*w+((u-2432)*4|0));
     const edge=Math.min(local,32-local);
     const depth=clamp((y-blendFrom)/24);
     const green=clamp((old[p+1]-old[p]-3)/12);
     const alpha=clamp((y-start)/20)*Math.max(depth,(1-green)*clamp((edge-1)/5));
     const light=(1-.62*t)*(.48+.52*clamp(Math.min(local,32-local)/6));
     for(let n=0;n<3;n++)a[p+n]+=alpha*(trees[q+n]*light-a[p+n]);
     continue;
    }
    // The palm at the foot of the stairs was painted on a second,
    // non-playable rim. Continue its trunk to the actual y=176 tread.
    if(x>=2400&&x<2464&&y>=132&&y<175){
     const q=p-Math.round(clamp((y-132)/26)*64)*w*4;
     const f=clamp((175-y)/2)*clamp(Math.min(x-2400,2464-x)/2);
     for(let n=0;n<3;n++)a[p+n]+=f*(old[q+n]-a[p+n]);
     continue;
    }
    // Cell 21 starts with the last half of the grass lip, then steel.
    if(ids[6]===21 ? y<206 : y<top||top<0)continue;
    // Replace only the false shoreline and the stray strip above it.
    const id=ids[(y-16)>>5],dy=(y-16)%32;
    const ledge=id===0||id===107?dy:id===4?dy-16:99;
    if(x<3008||y<195){
     // Follow intact treads. Shade the broken vertical edge from
     // the neighbouring cliff texture instead of cutting a square end.
     if(ledge>=-2&&ledge<12||dy>29&&[0,107].includes(ids[((y-16)>>5)+1]))continue;
     const q=p-360*w*4;
     const contour=2+1.3*Math.sin(.29*y+col)+.65*Math.sin(.74*y);
     const light=.35+.65*clamp((side-contour)/4);
     const alpha=ledge>=12?clamp((ledge-12)/3):1;
     const grey=(cliff[q]+cliff[q+1]+cliff[q+2])/3;
     for(let n=0;n<3;n++)a[p+n]+=alpha*((7+1.06*(cliff[q+n]*.9+grey*.1))*light-a[p+n]);
     continue;
    }
    const d=y-208;
    if((ids[6]===0||ids[6]===107||ids[6]===21)&&d>=-2&&d<10){
     const q=4*((144*4+j-208*4)*w+(920+(i%440)));
     for(let n=0;n<3;n++)a[p+n]=old[q+n];
     continue;
    }
    const q=p-360*w*4;
    const shade=1-.45*clamp((y-216)/24);
    const grey=(cliff[q]+cliff[q+1]+cliff[q+2])/3;
    for(let n=0;n<3;n++)a[p+n]=(7+1.06*(cliff[q+n]*.9+grey*.1))*shade;
   }
  }
  ctx.putImageData(img,0,row*960);
 }
}
