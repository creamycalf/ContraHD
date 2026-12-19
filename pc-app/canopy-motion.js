/* Original-painting crown groups: rigid rotation, background layer only. */
(()=>{
 const groups=[];window.canopy106Enabled=true;
 const load=async url=>{const image=new Image();image.src=url;await image.decode();return image;};
 const canvas=()=>{const c=document.createElement('canvas');c.width=1024;c.height=960;return c;};
 const specs=['../art/v106-development/canopy-rigid-sample-v4.json','../art/v106-development/canopy-small-218-v2.json'];
 (window.environmentResources106??=[]).push(Promise.all(specs.map(async url=>{
  try{
   const response=await fetch(url);if(!response.ok)throw Error(url);const spec=await response.json();
   const [crown,backing,original]=await Promise.all([load(spec.crown),load(spec.backing),spec.staticTrunks?load(spec.static):null]);
   const work=canvas(),mask=canvas(),x=mask.getContext('2d'),[l,t,r,b]=spec.allowedRect;
   x.fillStyle='#fff';x.fillRect(l,t,r-l,b-t);x.globalCompositeOperation='destination-out';
   for(const [axis,a,z]of [['x',l,l+12],['y',b,b-12],...(spec.staticTrunks?[['x',r,r-12],['y',t,t+12]]:[])]){
    const g=axis==='x'?x.createLinearGradient(a,0,z,0):x.createLinearGradient(0,a,0,z);g.addColorStop(0,'#ffff');g.addColorStop(1,'#fff0');x.fillStyle=g;
    axis==='x'?x.fillRect(Math.min(a,z),t,12,b-t):x.fillRect(l,Math.min(a,z),r-l,12);
   }
   let trunks;if(original){
    trunks=canvas();const q=trunks.getContext('2d',{willReadFrequently:true});for(const [l,t,w,h]of spec.staticTrunks)q.drawImage(original,l,t,w,h,l,t,w,h);
    const im=q.getImageData(0,0,1024,960),a=im.data;for(let i=0;i<a.length;i+=4)if(!(a[i]>a[i+1]*1.1&&a[i]>a[i+2]*1.2))a[i+3]=0;q.putImageData(im,0,0);
   }
   groups.push({spec,crown,backing,trunks,work,mask,context:work.getContext('2d'),phaseKey:null});
  }catch(e){(window.canopyMotionErrors106??=[]).push(String(e));window.canopyMotionError106=String(e);}
 })));
 const layer=canvas();layer.id='canopy-background';layer.hidden=true;renderer.canvas.after(layer);Object.assign(layer.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'0'});
 function draw(x,view,k,width){
  if(window.canopyAtlasActive106||!window.canopy106Enabled||!effects||!materials||!showHD||level!==0||!gameplayPresentationActive())return false;
  const visible=[],key=Math.floor(clock*60),time=key/60;
  for(const group of groups){
   const {spec,crown,backing,trunks,work,mask,context}=group,[l,,r]=spec.allowedRect,start=spec.worldOrigin[0];if(view.x+view.width<start+l/4||view.x>start+r/4)continue;
   if(key!==group.phaseKey){
    group.phaseKey=key;context.clearRect(0,0,1024,960);context.drawImage(backing,0,0,1024,960);if(trunks)context.drawImage(trunks,0,0);
    const c=spec.cluster,[px,py]=c.pivot,radius=c.radius||462,angle=2*Math.asin(8/(2*radius))*Math.sin(time*2*Math.PI/c.period+c.phase);
    context.save();context.translate(px,py);context.rotate(angle);context.drawImage(crown,-px,-py,c.width,c.height);context.restore();context.globalCompositeOperation='destination-in';context.drawImage(mask,0,0);context.globalCompositeOperation='source-over';
   }
   const left=(width-1024*k)/2;x.drawImage(work,left+(start-view.x)*4*k,0,1024*k,960);visible.push({worldRange:[start+l/4,start+r/4],period:spec.cluster.period});
  }
  if(visible.length)window.canopyMotionAudit106={stage:1,worldRange:visible[0].worldRange,groups:visible,phase:key,rigid:true,maxTipNative:2,foregroundOcclusion:false,sourceDisplacement:0};return visible.length>0;
 }
 window.drawCanopyOriginal106=function(x){if(!nes||level!==0)return;const origin=renderer.getOrigin(renderer.worldStages[0],nes.ppu);draw(x,{x:origin.x,width:256},1,1024);};
 const previous=paint;paint=function(){const result=previous(),mode=document.body.dataset.display;const hide=()=>{if(!layer.hidden)layer.hidden=true;return result;};if(!nes||level!==0||!['stretch','wide'].includes(mode))return hide();const out=mode==='stretch'?$('stretch-screen'):$('wide-screen');if(!out||out.hidden)return hide();const w=mode==='stretch'?window.sceneStretchAudit?.width||out.width:out.width;
 if(layer.width!==out.width||layer.height!==out.height){layer.width=out.width;layer.height=out.height;}const x=layer.getContext('2d');x.setTransform(out.width/w,0,0,out.height/960,0,0);x.clearRect(0,0,w,960);const origin=renderer.getOrigin(renderer.worldStages[0],nes.ppu),view=mode==='wide'?renderer.wideWorld.viewport(0,origin,out.width/960):{x:origin.x,width:256};const visible=draw(x,view,mode==='stretch'?window.sceneStretchAudit?.k||1:1,w);if(layer.hidden===visible)layer.hidden=!visible;return result;};
})();
