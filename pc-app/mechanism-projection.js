/* Transparent mechanism layer only. No game state, clock or collision writes. */
(()=>{
 const backing=document.createElement('canvas');
 window.drawMechanismStretch106=function(context,source,groups,k,width,padding=0){
  const left=(width-1024*k)/2,rects=(groups||[]).map(g=>({...g,l:Math.max(0,g.x*4+padding),t:Math.max(0,g.y*4),r:Math.min(source.width,(g.x+g.w)*4+padding),b:Math.min(source.height,(g.y+g.h)*4)})).filter(g=>g.r>g.l&&g.b>g.t);
  // Overlapping parts belong to one flattened composition. Merge them before
  // copying so neither the artwork nor its antialiased edges draw twice.
  for(let merged=true;merged;){merged=false;outer:for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){const a=rects[i],b=rects[j];if(a.l<b.r&&b.l<a.r&&a.t<b.b&&b.t<a.b){a.l=Math.min(a.l,b.l);a.t=Math.min(a.t,b.t);a.r=Math.max(a.r,b.r);a.b=Math.max(a.b,b.b);rects.splice(j,1);merged=true;break outer;}}}
  if(!rects.length){
   context.drawImage(source,padding,0,1024,960,left,0,1024*k,960);
   window.mechanismStretchAudit106={groups:[],shapeScale:1,padding};return;
  }
  if(backing.width!==source.width||backing.height!==source.height){backing.width=source.width;backing.height=source.height;}
  const b=backing.getContext('2d');b.clearRect(0,0,backing.width,backing.height);b.drawImage(source,0,0);b.globalCompositeOperation='destination-out';b.fillStyle='#fff';for(const g of rects)b.fillRect(g.l,g.t,g.r-g.l,g.b-g.t);b.globalCompositeOperation='source-over';
  context.drawImage(backing,padding,0,1024,960,left,0,1024*k,960);
  const audit=[];
  for(const g of rects){const dx=left+g.anchor*4*k+g.l-padding-g.anchor*4;context.drawImage(source,g.l,g.t,g.r-g.l,g.b-g.t,dx,g.t,g.r-g.l,g.b-g.t);audit.push({kind:g.kind,anchor:g.anchor,nativeWidth:(g.r-g.l)/4,displayWidth:(g.r-g.l)/4,x:dx/4});}
  window.mechanismStretchAudit106={groups:audit,shapeScale:1,padding};
 };
})();
