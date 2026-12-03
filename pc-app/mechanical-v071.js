/* A material-only visibility pass for the native mechanical Boss poses.
 * Original alpha, pose dimensions, raster priority and attack clock stay intact. */
class ReadableMechanicalActors071 extends CorrectedSceneActors068 {
 async init(){
  await super.init();const poses=this.campaign.filter(s=>s.config===16&&s.material065);if(!poses.length)throw Error('Mechanical Boss poses unavailable');
  const old=poses[0].image,c=document.createElement('canvas');c.width=old.width;c.height=old.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(old,0,0);
  const im=x.getImageData(0,0,c.width,c.height),a=im.data,source=a.slice(),W=c.width,H=c.height;
  let count=0,oldLuma=0,newLuma=0;
  for(let py=0;py<H;py++)for(let px=0;px<W;px++){
   const o=(py*W+px)*4,alpha=source[o+3];if(!alpha)continue;
   const r=source[o],g=source[o+1],b=source[o+2],v=Math.max(r,g,b),red=r>g*1.18&&r>b*1.13;
   const lift=Math.max(0,Math.min(1,(v-13)/30)),target=Math.pow(v/255,.73)*255*1.06,scale=v?1+(target/v-1)*lift:1;
   const at=(xx,yy)=>xx<0||xx>=W||yy<0||yy>=H?0:source[(yy*W+xx)*4+3];
   // Cool reflected light stays strictly inside the authored alpha contour.
   const edge=Math.max(0,(alpha-Math.min(at(px-2,py),at(px+2,py),at(px,py-2)))/255),rim=edge*Math.min(1,v/42)*.65;
   a[o]=Math.min(255,r*scale*(red?1.15:1.00)+rim*32);
   a[o+1]=Math.min(255,g*scale*(red?.98:1.06)+rim*50);
   a[o+2]=Math.min(255,b*scale*(red?.94:1.14)+rim*65);
   // Preserve even antialiased/translucent edge pixels byte for byte.
   a[o+3]=alpha;
   if(alpha>220){count++;oldLuma+=r*.2126+g*.7152+b*.0722;newLuma+=a[o]*.2126+a[o+1]*.7152+a[o+2]*.0722;}
  }
  x.putImageData(im,0,0);
  this.mechanicalMaterial071={poses:poses.length,opaquePixels:count,beforeLuma:oldLuma/count,afterLuma:newLuma/count,alphaPreserved:true};
  this.mechanicalOriginal071=old;
  for(const s of poses){s.image=c;s.tints=new Map();s.material071=true;}
 }
}
