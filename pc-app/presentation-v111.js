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
   ctx.translate(px-vx,py);ctx.rotate(.011*wind);
   const base=bx-px;
   for(let i=0;i<bw;i+=8){
    const d=Math.min(1,Math.abs(base+i+4)/(bw*.46));
    const bend=d*d*(1.6*Math.sin(t*1.65-px*.002+i*.015)+.45*Math.sin(t*2.9-px*.003+i*.03));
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
  for(const [dx,w] of [[12,98],[104,104],[198,92],[282,85],[515,63]]){
   patch(345+dx%90,610,dx,925,w,35,5);
  }
  patch(115,566,198,885,88,43,6);
  patch(302,624,500,882,66,42,5);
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
  // Match the waterline and moonlit jungle just inside the original fortress.
  // Mirror the adjacent dark shoreline, never the moon reflection.
  x.save();x.translate(1536*4,0);x.scale(-1,1);
  for(let i=0;i<32;i++){
   x.globalAlpha=Math.min(1,(32-i)/13);
   x.drawImage(source,(767-i)*4,940*4,4,80,(767-i)*4,940*4,4,80);
  }
  x.restore();
  patch(372,824,756,824,25,79,10);
  // Join the grass and rock ledge up to the base of the fortress.
  patch(678,916,749,916,53,26,6);
  // Feather the forest boundary without extending into the wall or palm trunks.
  for(let i=0;i<18;i++){
   x.globalAlpha=(18-i)/18;
   x.drawImage(source,(768+i)*4,720*4,4,114*4,(767-i)*4,720*4,4,114*4);
  }
  x.globalAlpha=1;
  registerGrass111(out);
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
