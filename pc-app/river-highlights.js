/* River candidate: file mask, scrolling highlight art, sparkles and shore foam. */
(()=>{
 const mask=new Image(),ripples=new Image();mask.src='../art/environment-river/stage1-source-water-mask.png';ripples.src='../art/v106-development/generated/river-highlights.png';let shores=[];
 (window.environmentResources106??=[]).push(Promise.all([mask.decode(),ripples.decode(),fetch('../art/environment-river/shore-nodes.json').then(r=>r.json()).then(j=>shores=j.segments)]).catch(e=>{window.riverHighlightsError=String(e);}));
 const tile=document.createElement('canvas');tile.height=240;const c=tile.getContext('2d',{willReadFrequently:true});let lastKey='';
 const previous=paint;paint=function(){const result=previous();if(!nes||level!==0||!effects||!gameplayPresentationActive()||!mask.complete||!mask.naturalWidth||!ripples.complete||!ripples.naturalWidth)return result;
 const origin=renderer.getOrigin(renderer.worldStages[0],nes.ppu),mode=document.body.dataset.display,out=mode==='stretch'?$('stretch-screen'):mode==='wide'?$('wide-screen'):screen;if(!out||out.hidden)return result;
 const w=out.width,wide=mode==='wide'&&w>1024,view=wide?renderer.wideWorld.viewport(0,origin,w/960):{x:origin.x,width:256},nativeWidth=Math.ceil(view.width),phase=Math.floor(clock*30),key=view.x+':'+nativeWidth+':'+phase,time=phase/30;
 if(lastKey!==key){lastKey=key;if(tile.width!==nativeWidth)tile.width=nativeWidth;c.clearRect(0,0,nativeWidth,240);c.globalAlpha=.13;const shift=(time*3)%160;
  for(let yy=190;yy<240;yy+=15)for(let xx=-160+shift;xx<nativeWidth;xx+=160)c.drawImage(ripples,0,0,ripples.width,ripples.height,xx,yy,160,24);
  c.globalAlpha=1;for(let n=0;n<220;n++){const wx=n*79%3328,xx=wx-view.x;if(xx< -5||xx>nativeWidth+5)continue;const y=203+n*13%35,a=Math.pow(Math.max(0,Math.sin(time*1.3+n*2.19)),10)*.42;c.fillStyle=`rgba(237,250,255,${a})`;c.fillRect(xx,y,1.5,.35);}
  for(const r of shores){const lo=Math.max(0,r.x-view.x),hi=Math.min(nativeWidth,r.right-view.x);if(hi<=lo)continue;c.strokeStyle=`rgba(220,244,255,${.12+.06*Math.sin(time*2+r.x)})`;c.lineWidth=.45;c.beginPath();for(let xx=lo;xx<=hi;xx+=2){const y=r.y+1.8+Math.sin(xx*.12+time*1.4)*.55;if(xx===lo)c.moveTo(xx,y);else c.lineTo(xx,y);}c.stroke();}
  c.globalCompositeOperation='destination-in';c.drawImage(mask,view.x,0,view.width,240,0,0,nativeWidth,240);c.globalCompositeOperation='source-over';
 }
 const x=out.getContext('2d'),k=mode==='stretch'?window.sceneStretchAudit?.k||1:1,offset=mode==='stretch'?(w-1024*k)/2:0;x.save();x.globalCompositeOperation='screen';x.drawImage(tile,offset,0,view.width*4*k,960);x.restore();window.riverHighlightsAudit={sourceMask:'stage1-source-water-mask.png',worldRange:[0,3328],shoreSegments:shores.length,phase,displacement:0,status:'candidate'};return result;};
})();
