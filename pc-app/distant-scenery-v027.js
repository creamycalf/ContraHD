/* Cinematic environment planes; original game geometry is composited in front.
 * The generated atlas remains byte-identical on disk. Crops happen at runtime. */
class CinematicScenery extends DistantScenery {
 async init(load){
  try{this.image=await load('../art/v027-depth/environment-atlas.png');this.assetError=null;}
  catch(e){this.image=null;this.assetError=String(e);}
  if(this.image){try{
   this.treeImage=await load('../art/v027-depth/snow-conifer.png');
   const c=document.createElement('canvas');c.width=this.treeImage.width;c.height=this.treeImage.height;const x=c.getContext('2d');x.drawImage(this.treeImage,0,0);const a=x.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,r=-1,b=-1;
   for(let y=0;y<c.height;y++)for(let xx=0;xx<c.width;xx++)if(a[(y*c.width+xx)*4+3]>=160){l=Math.min(l,xx);r=Math.max(r,xx);t=Math.min(t,y);b=Math.max(b,y);}
   if(r<l)throw Error('Snow conifer alpha is empty');this.treeCrop={x:l,y:t,w:r-l+1,h:b-t+1};
  }catch(e){this.treeImage=null;this.treeError=String(e);}}
 }
 prepare(stage,...fallback){
  if(!this.image)return super.prepare(stage,...fallback);
  if(this.stage===stage)return this.canvas;
  const c=this.canvas,x=c.getContext('2d'),im=this.image,w=im.width/2,h=im.height/2;
  const quadrant=stage===1?[0,0]:stage===5?[1,0]:stage===8?[1,1]:[0,1];
  x.save();x.clearRect(0,0,c.width,c.height);
  x.filter=stage===7?'saturate(0.8) brightness(0.85)':stage===8?'saturate(0.85) brightness(0.82)':'saturate(0.94) brightness(0.9)';
  x.drawImage(im,quadrant[0]*w,quadrant[1]*h,w,h,0,0,c.width,c.height);
  x.restore();this.stage=stage;return c;
 }
 drawTrees(ctx,s,origin){
  if(!this.treeImage||s.stage!==5)return;
  // Native terrain contact is drawn four pixels below the block boundary,
  // matching WorldSurface's visible-edge convention. Plant the trunk there.
  if(!s.nearTrees){s.nearTrees=[];for(const page of s.screens){if(page.config!==4)continue;for(let i=0;i<page.supertiles.length;i++){if(![5,24,68].includes(page.supertiles[i]))continue;s.nearTrees.push({x:page.index*256+(i%8)*32+16,top:16+Math.floor(i/8)*32+12});}}}
  ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
  const crop=this.treeCrop;
  for(const tree of s.nearTrees){const x=tree.x-origin.x;if(x<-24||x>280)continue;ctx.drawImage(this.treeImage,crop.x,crop.y,crop.w,crop.h,(x-20)*4,tree.top*4,40*4,88*4);}
  ctx.restore();
 }
}
