/* Full-stage candidate: explicit file mask and scrolling texture, no UV warp. */
(()=>{
 const mask=new Image(),flow=new Image();mask.src='../art/environment-waterfall/stage3-source-water-mask.png';flow.src='../art/v106-development/generated/waterfall-flow-b.png';
 let foamNodes=[];const resources=Promise.all([mask.decode(),flow.decode(),fetch('../art/environment-waterfall/foam-nodes.json').then(r=>r.json()).then(j=>foamNodes=j.nodes)]).catch(e=>{window.waterfallFlowError=String(e);});(window.environmentResources106??=[]).push(resources);
 const work=document.createElement('canvas');work.width=256;work.height=240;const c=work.getContext('2d',{willReadFrequently:true});let lastKey='';
 let decodedMask=mask,decodedFlow=flow,prepared;
 window.stageResourcePreparers106.push(async stage=>{
  if(stage!==3)return;
  await (prepared??=resources.then(async()=>{
   if(!mask.naturalWidth||!flow.naturalWidth)throw Error('瀑布资源未完整加载');
   for(const [source,assign]of [[mask,image=>decodedMask=image],[flow,image=>decodedFlow=image]]){
    // decode() is a load-event compatibility shim on OEM WebViews. An actual
    // bitmap decode plus CPU raster avoids its deferred first-canvas cost.
    const bitmap=await createImageBitmap(source),canvas=document.createElement('canvas');canvas.width=bitmap.width;canvas.height=bitmap.height;
    const x=canvas.getContext('2d',{willReadFrequently:true});x.drawImage(bitmap,0,0);x.getImageData(0,0,canvas.width,canvas.height);bitmap.close();assign(canvas);
   }
   c.drawImage(decodedFlow,0,0,256,240);c.globalCompositeOperation='destination-in';c.drawImage(decodedMask,0,1920,256,240,0,0,256,240);c.globalCompositeOperation='source-over';c.getImageData(0,0,256,240);c.clearRect(0,0,256,240);lastKey='';
   window.waterfallPreloadAudit106={decoded:true,mask:[decodedMask.width,decodedMask.height],flow:[decodedFlow.width,decodedFlow.height],loading:booting,nativeFrame:frame};
  }));
 });
 const previous=paint;paint=function(){const result=previous();if(!nes||level!==2||!effects||!gameplayPresentationActive()||!mask.complete||!mask.naturalWidth||!flow.complete||!flow.naturalWidth)return result;
 const origin=renderer.getOrigin(renderer.worldStages[2],nes.ppu);if(origin.y+240<480||origin.y>2160)return result;const mode=document.body.dataset.display,out=mode==='stretch'?$('stretch-screen'):mode==='wide'?$('wide-screen'):screen;if(!out||out.hidden)return result;
 const phase=Math.floor(clock*30),key=origin.y+':'+phase,time=phase/30;if(key!==lastKey){lastKey=key;c.clearRect(0,0,256,240);
  for(const [speed,alpha]of [[14,.16],[23,.11]]){const shift=(time*speed)%96;c.globalAlpha=alpha;for(let y=-192+shift;y<240;y+=96)for(let xx=0;xx<256;xx+=64)c.drawImage(decodedFlow,0,0,decodedFlow.width,decodedFlow.height,xx,y,64,96);}
  c.globalAlpha=1;for(const node of foamNodes){const foamY=node.y-origin.y;if(foamY< -8||foamY>248)continue;for(let n=0;n<5;n++){const t=(time*.8+n*.173)%1;c.fillStyle=`rgba(222,248,255,${.26*(1-t)})`;c.beginPath();c.ellipse(node.x+(n-2)*node.width/5,foamY-Math.sin(t*Math.PI)*2,1.2+t*2,.4+t*.5,0,0,Math.PI*2);c.fill();}const mist=c.createRadialGradient(node.x,foamY-3,0,node.x,foamY-3,8);mist.addColorStop(0,'rgba(220,240,255,.035)');mist.addColorStop(1,'rgba(220,240,255,0)');c.fillStyle=mist;c.fillRect(node.x-8,foamY-11,16,16);}
  c.globalCompositeOperation='destination-in';c.drawImage(decodedMask,0,origin.y,256,240,0,0,256,240);c.globalCompositeOperation='source-over';
 }
 const x=out.getContext('2d'),k=mode==='stretch'?window.sceneStretchAudit?.k||1:1,left=(out.width-1024*k)/2;x.save();x.globalCompositeOperation='screen';x.drawImage(work,left,0,1024*k,960);x.restore();window.waterfallFlowAudit={mask:'stage3-source-water-mask.png',originY:origin.y,phase,sourceDisplacement:0,coverage:'full-native-map-mask-candidate',foamNodes:foamNodes.length};return result;};
})();
