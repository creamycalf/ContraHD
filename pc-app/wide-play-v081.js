/* Playable presentation trial. The native simulation/activation window stays
 * 256x240; additional horizontal terrain is a read-only world projection.
 * Fixed perspective rooms, vertical stages and cinematics retain full framing.
 */
(()=>{
 const display=document.getElementById('display-fit');
 display.innerHTML='<option value="wide">宽屏场景试玩</option><option value="original">完整原比例</option><option value="stretch">拉伸铺满</option>';
 const output=document.createElement('canvas');output.id='wide-screen';output.setAttribute('aria-label','游戏画面');screen.after(output);
 const x=output.getContext('2d'),scene=document.createElement('canvas'),sx=scene.getContext('2d');let key='';
 function draw(){
  const mode=document.body.dataset.display;
  if(mode!=='wide'){output.hidden=true;screen.style.opacity='1';screen.style.objectFit=mode==='stretch'?'fill':'contain';return;}
  screen.style.opacity='0';output.hidden=false;
  const r=screen.getBoundingClientRect(),ratio=r.width/Math.max(1,r.height),w=Math.max(1,Math.round(960*ratio));
  if(output.width!==w||output.height!==960){output.width=w;output.height=960;key='';}
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.fillStyle='#030913';x.fillRect(0,0,w,960);
  const s=renderer.worldStages?.[level],play=gameplayPresentationActive();
  if(!play||!materials||!showHD||!s||s.kind!=='horizontal'||w<=1024){
   const scale=Math.min(w/1024,1),dw=1024*scale,dh=960*scale;x.drawImage(screen,(w-dw)/2,(960-dh)/2,dw,dh);
   window.widePlay081={active:true,projection:'native-complete-frame',nativeSimulationWidth:256};return;
  }
  const origin=renderer.getOrigin(s,nes.ppu),view=w/4,worldWidth=s.dimensions[0],left=Math.max(0,Math.min(origin.x,worldWidth-view));
  const next=[level,left,w,s.image.src||'',renderer.farEnabled].join('/');
  if(key!==next){
   scene.width=w;scene.height=960;sx.imageSmoothingEnabled=true;sx.imageSmoothingQuality='high';
   const im=s.image,[rw,rh]=s.registration.reference,pack=s.packing;
   for(let dx=0;dx<w;){
    const wx=Math.max(0,Math.min(worldWidth-.01,left+dx/4)),row=Math.min(pack.rows-1,Math.floor(wx/pack.core)),ax=wx-row*pack.core+pack.overlap;
    const count=Math.min(w-dx,Math.max(1,((row+1)*pack.core-wx)*4));
    sx.drawImage(im,ax/rw*im.width,row*240/rh*im.height,count/4/rw*im.width,240/rh*im.height,dx,0,count,960);dx+=count;
   }key=next;
  }
  x.drawImage(scene,0,0);x.drawImage(screen,(origin.x-left)*4,0,1024,960);
  window.widePlay081={active:true,projection:'horizontal-world',nativeSimulationWidth:256,visibleWorldWidth:view,origin:left};
 }
 const oldPaint=paint;paint=function(){const result=oldPaint();draw();return result;};
 const oldChange=display.onchange;display.onchange=()=>{oldChange();key='';draw();};
 campaignReady059.then(()=>{const stored=campaign059.profile.settings.displayFit;display.value=['original','stretch','wide'].includes(stored)?stored:'wide';document.body.dataset.display=display.value;draw();});
 window.addEventListener('resize',()=>{key='';draw();});window.drawWide081=draw;
})();
