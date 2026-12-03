/* Synthetic straight-edge calibration in the real GPU presentation pass.
 * Only cloned PPU metadata and temporary canvas textures are used. */
window.checkV036Lines=async(p,s,boss,origin,canvas,surface,name)=>{
 const a=boss?s.boss:s,pack=boss?{kind:'single'}:s.packing;
 if(!a.qaGrid){const [w,h]=a.registration.reference,c=document.createElement('canvas');c.width=w;c.height=h;const cx=c.getContext('2d'),im=cx.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let wx=x,wy=y;if(pack.kind==='rows'){const row=Math.floor(y/240);wx=x+row*pack.core-pack.overlap;wy=y%240;}else if(pack.kind==='columns'){const col=Math.floor(x/256);wx=x%256;wy=y+col*pack.core-pack.overlap;}else if(pack.kind==='views'){wx=x%256;wy=y%240;}const i=(y*w+x)*4;im.data[i]=((wy%32)+32)%32<1?255:0;im.data[i+1]=((wx%32)+32)%32<1?255:0;im.data[i+2]=48;im.data[i+3]=255;}cx.putImageData(im,0,0);a.qaGrid=c;}
 const saved={image:a.image,originalImage:a.originalImage,palette:p.imgPalette,build:renderer.buildWholeState};
 try{
  a.image=a.originalImage=a.qaGrid;renderer.boundPainting=null;p.imgPalette=new Array(16).fill(0xffffff);
  renderer.buildWholeState=function(...args){const r=saved.build.apply(this,args);for(let i=0;i<256*240;i++){this.worldMeta[i*4]=255;this.worldMeta[i*4+2]=0;this.worldMeta[i*4+3]=0;}return r;};
  renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false);
  const out=document.createElement('canvas');out.width=1024;out.height=960;const ox=out.getContext('2d');ox.drawImage(renderer.canvas,0,0);const data=ox.getImageData(0,0,1024,960).data;
  const axis=(channel,centres)=>centres.map(centre=>{const points=[];for(let other=32;other<=928;other+=32){let sum=0,mass=0;for(let v=Math.max(16,centre-56);v<=Math.min(channel?1007:943,centre+56);v++){const x=channel?v:other,y=channel?other:v,value=data[(y*1024+x)*4+channel];if(value>60){sum+=v*value;mass+=value;}}if(mass)points.push(sum/mass);}return {centre,samples:points.length,bendPixels:points.length?Math.max(...points)-Math.min(...points):999};});
  const horizontal=axis(0,[128,256,384,512,640,768]),vertical=axis(1,[128,256,384,512,640,768,896]);
  const maxBend=Math.max(...horizontal.concat(vertical).map(r=>r.bendPixels));const r={name,stage:s.stage,boss,horizontal,vertical,maxBendOutputPixels:maxBend,passed:maxBend<=1.01};
  if(!window.v036GridStages)window.v036GridStages=new Set();if(!window.v036GridStages.has(s.stage)||!r.passed&&window.v036GridStages.size<20){await fetch('/audit-image/grid-'+name,{method:'POST',body:renderer.canvas.toDataURL()});window.v036GridStages.add(s.stage);}
  return r;
 }finally{a.image=saved.image;a.originalImage=saved.originalImage;p.imgPalette=saved.palette;renderer.buildWholeState=saved.build;renderer.boundPainting=null;}
};
