/* Small reviewed-area candidate. File mask, no image displacement/color tests. */
(()=>{
 const mask=new Image();mask.src='../art/environment-river/stage1-water-mask.png';
 const tile=document.createElement('canvas');tile.width=832;tile.height=240;const c=tile.getContext('2d');let key=-1;
 const previous=paint;paint=function(){const result=previous();if(!nes||level!==0||!effects||!gameplayPresentationActive()||!mask.complete||!mask.naturalWidth)return result;
 const origin=renderer.getOrigin(renderer.worldStages[0],nes.ppu),mode=document.body.dataset.display,out=mode==='stretch'?$('stretch-screen'):mode==='wide'?$('wide-screen'):screen;if(!out||out.hidden)return result;
 const phase=Math.floor(clock*12);if(key!==phase){key=phase;c.clearRect(0,0,832,240);c.lineCap='round';for(let n=0;n<72;n++){const x=(n*79+phase*.22)%832,y=234.7+(n*13%43)/10,a=.12+.34*(.5+.5*Math.sin(phase*.18+n*2));c.strokeStyle=`rgba(201,238,255,${a})`;c.lineWidth=.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+1.6+n%5,y);c.stroke();}c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);c.globalCompositeOperation='source-over';}
 const x=out.getContext('2d'),w=out.width,wide=mode==='wide'&&w>1024,view=wide?renderer.wideWorld.viewport(0,origin,w/960):{x:origin.x,width:256};const lo=Math.max(0,view.x),hi=Math.min(832,view.x+view.width);if(hi<=lo)return result;
 const k=mode==='stretch'?window.sceneStretchAudit?.k||1:1,offset=mode==='stretch'?(w-1024*k)/2:0;x.save();x.globalCompositeOperation='screen';x.drawImage(tile,lo,234,hi-lo,6,offset+(lo-view.x)*4*k,936,(hi-lo)*4*k,24);x.restore();window.riverHighlightsAudit={sourceMask:'stage1-water-mask.png',worldRange:[0,832],nativeRows:[234,240],phase,displacement:0};return result;};
})();
