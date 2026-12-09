/* Original-painting crown group: rigid rotation, background layer only. */
(()=>{
 const work=document.createElement('canvas');work.width=1024;work.height=960;
 const context=work.getContext('2d'),mask=document.createElement('canvas');mask.width=1024;mask.height=960;
 let spec,crown,backing,phaseKey='';window.canopy106Enabled=true;
 const load=async url=>{const image=new Image();image.src=url;await image.decode();return image;};
 (window.environmentResources106??=[]).push((async()=>{
  spec=await fetch('../art/v106-development/canopy-rigid-sample-v4.json').then(r=>r.json());
  [crown,backing]=await Promise.all([load(spec.crown),load(spec.backing)]);
  const x=mask.getContext('2d'),[l,t,r,b]=spec.allowedRect;x.fillStyle='#fff';x.fillRect(l,t,r-l,b-t);x.globalCompositeOperation='destination-out';
  for(const [axis,a,z]of [['x',l,l+12],['y',b,b-12]]){const g=axis==='x'?x.createLinearGradient(a,0,z,0):x.createLinearGradient(0,a,0,z);g.addColorStop(0,'#ffff');g.addColorStop(1,'#fff0');x.fillStyle=g;axis==='x'?x.fillRect(l,t,12,b-t):x.fillRect(l,b-12,r-l,12);}
 })().catch(e=>{window.canopyMotionError106=String(e);spec=null;}));
 const layer=document.createElement('canvas');layer.id='canopy-background';layer.hidden=true;renderer.canvas.after(layer);Object.assign(layer.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:'0'});
 function draw(x,view,k,width){
  if(!spec||!crown||!backing||!window.canopy106Enabled||!effects||!materials||!showHD||level!==0||!gameplayPresentationActive())return false;
  const [l,,r]=spec.allowedRect,start=spec.worldOrigin[0];if(view.x+view.width<start+l/4||view.x>start+r/4)return false;
  const key=Math.floor(clock*60);if(key!==phaseKey){phaseKey=key;context.clearRect(0,0,1024,960);context.drawImage(backing,0,0,1024,960);const c=spec.cluster,[px,py]=c.pivot,radius=c.radius||462,angle=2*Math.asin(8/(2*radius))*Math.sin(clock*2*Math.PI/c.period+c.phase);context.save();context.translate(px,py);context.rotate(angle);context.drawImage(crown,-px,-py,c.width,c.height);context.restore();context.globalCompositeOperation='destination-in';context.drawImage(mask,0,0);context.globalCompositeOperation='source-over';}
  const left=(width-1024*k)/2;x.drawImage(work,left+(start-view.x)*4*k,0,1024*k,960);
  window.canopyMotionAudit106={stage:1,worldRange:[start+l/4,start+r/4],phase:key,rigid:true,maxTipNative:2,period:spec.cluster.period,foregroundOcclusion:false,sourceDisplacement:0};return true;
 }
 window.drawCanopyOriginal106=function(x){if(!nes||level!==0)return;const origin=renderer.getOrigin(renderer.worldStages[0],nes.ppu);draw(x,{x:origin.x,width:256},1,1024);};
 const previous=paint;paint=function(){const result=previous(),mode=document.body.dataset.display;const hide=()=>{if(!layer.hidden)layer.hidden=true;return result;};if(!nes||level!==0||!['stretch','wide'].includes(mode))return hide();const out=mode==='stretch'?$('stretch-screen'):$('wide-screen');if(!out||out.hidden)return hide();if(layer.width!==out.width||layer.height!==960){layer.width=out.width;layer.height=960;}const x=layer.getContext('2d');x.clearRect(0,0,layer.width,960);const origin=renderer.getOrigin(renderer.worldStages[0],nes.ppu),view=mode==='wide'?renderer.wideWorld.viewport(0,origin,out.width/960):{x:origin.x,width:256};const visible=draw(x,view,mode==='stretch'?window.sceneStretchAudit?.k||1:1,layer.width);if(layer.hidden===visible)layer.hidden=!visible;return result;};
})();
