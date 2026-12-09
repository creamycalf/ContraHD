/* First-screen candidate: explicit file mask and scrolling texture, no UV warp. */
(()=>{
 const mask=new Image(),flow=new Image();mask.src='../art/environment-waterfall/stage3-first-fall-mask.png';flow.src='../art/v106-development/generated/waterfall-flow-b.png';
 const work=document.createElement('canvas');work.width=256;work.height=240;const c=work.getContext('2d');let lastKey='';
 const previous=paint;paint=function(){const result=previous();if(!nes||level!==2||!effects||!gameplayPresentationActive()||!mask.complete||!mask.naturalWidth||!flow.complete||!flow.naturalWidth)return result;
 const origin=renderer.getOrigin(renderer.worldStages[2],nes.ppu);if(origin.y+240<2034||origin.y>2114)return result;const mode=document.body.dataset.display,out=mode==='stretch'?$('stretch-screen'):mode==='wide'?$('wide-screen'):screen;if(!out||out.hidden)return result;
 const phase=Math.floor(clock*30),key=origin.y+':'+phase;if(key!==lastKey){lastKey=key;c.clearRect(0,0,256,240);
  for(const [speed,alpha]of [[14,.16],[23,.11]]){const shift=(clock*speed)%96;c.globalAlpha=alpha;for(let y=-192+shift;y<240;y+=96)c.drawImage(flow,0,0,flow.width,flow.height,0,y,48,96);}
  c.globalAlpha=1;const foamY=2110-origin.y;for(let n=0;n<12;n++){const t=(clock*.8+n*.173)%1;c.fillStyle=`rgba(222,248,255,${.35*(1-t)})`;c.beginPath();c.ellipse(4+n*2.6,foamY-Math.sin(t*Math.PI)*2,1.2+t*2,.4+t*.5,0,0,Math.PI*2);c.fill();}
  c.globalCompositeOperation='destination-in';c.drawImage(mask,0,origin.y,256,240,0,0,256,240);c.globalCompositeOperation='source-over';
 }
 const x=out.getContext('2d'),k=mode==='stretch'?window.sceneStretchAudit?.k||1:1,left=(out.width-1024*k)/2;x.save();x.globalCompositeOperation='screen';x.drawImage(work,left,0,1024*k,960);x.restore();window.waterfallFlowAudit={mask:'stage3-first-fall-mask.png',originY:origin.y,phase,sourceDisplacement:0,coverage:'first-screen-left-fall-candidate'};return result;};
})();
