/* Prepare presentation resources behind the loading screen, without ticking. */
(()=>{
 const nextFrame=()=>new Promise(requestAnimationFrame);
 const curtain=document.createElement('section');curtain.hidden=true;curtain.setAttribute('role','status');curtain.style.cssText='position:fixed;inset:0;z-index:100;background:rgba(7,19,29,.97);color:#e8e5dc;place-content:center;text-align:center;font:22px system-ui';document.body.append(curtain);
 const previousBegin=begin;begin=async function(stage=0,...args){if(booting)return;window.stagePresentationLoading106=true;curtain.textContent=`准备进入 · ${missions[stage][0]}`;curtain.hidden=false;curtain.style.display='grid';await nextFrame();try{return await previousBegin(stage,...args);}finally{curtain.hidden=true;curtain.style.display='none';window.stagePresentationLoading106=false;}};
 // A fully opaque curtain lets the compositor discard the scene underneath.
 // Keep it visually covered but composite complete paused frames before input.

 window.finishStageLoading106=async()=>{
  const before=frame;
  // Decode the track and make the first full-size composite while the
  // loading curtain is still up. Bound the wait even if audio is missing.
  const track=music048.mode==='rock'&&audio.context?music048.get(level).catch(()=>null):null;
  const end=performance.now()+280;
  let smooth=0,last=performance.now();
  // Exercise changing compositor phases while the curtain is visible.
  // Restore the presentation clock before yielding to any game callback.
  for(let i=0;i<12||smooth<8&&last<end;i++){
   const saved=clock;
   try{clock=saved+(i+1)/30;paint()}finally{clock=saved}
   await nextFrame();
   const now=performance.now();smooth=now-last<21?smooth+1:0;last=now;
   if(i===2)renderer.gl?.finish();
  }
  paint();await nextFrame();
  if(track&&performance.now()<end)await Promise.race([track,new Promise(done=>setTimeout(done,end-performance.now()))]);
  window.stageCompositorWarmAudit106={before,after:frame,unchangedFrame:before===frame};};
 window.stageResourcePreparers106=[];
 window.prepareStageResources106=async stage=>{
  const began=performance.now(),nativeFrame=frame,gl=renderer.gl;
  renderer.paintingUploadTexture106??=renderer.wholeTextures[2];
  renderer.originalUploadTexture106??=renderer.wholeTextures[4];
  renderer.wholeTextures[2]=renderer.paintingUploadTexture106;
  renderer.wholeTextures[4]=renderer.originalUploadTexture106;
  for(const texture of renderer.preloadedPaintings106?.values()||[])gl.deleteTexture(texture);
  renderer.preloadedPaintings106=new Map();renderer.boundPainting=null;
  const prepared=[];
  if(stage===3){
   const s=renderer.worldStages[2],images=new Set([s.image,s.originalImage,...renderer.guardianStates066].filter(Boolean));
   for(const image of images){
    // Rasterize complete canvases and upload every registered guardian state
    // now. Keep these exact textures for later draws instead of re-uploading.
    const texture=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,texture);
    for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
    for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    const error=gl.getError();if(error){gl.deleteTexture(texture);throw Error('第3关画稿预热失败：'+error);}
    renderer.preloadedPaintings106.set(image,texture);prepared.push([image.width,image.height]);await nextFrame();
   }
  }
  const claudeResources=[];
  if(stage===3){
   // Warm complete source surfaces during loading, not only a small pattern
   // sample. These are presentation resources; the native frame stays frozen.
   for(const name of ['stage3-water-mask-hd.png','stage3-water-tex.webp','stage3-foam-hd.json']){
    const url='../art/fx-claude/'+name;
    if(name.endsWith('.json')){const response=await fetch(url);if(!response.ok)throw Error('Missing preload: '+url);await response.json();}
    else{const image=new Image();image.src=url;await image.decode();const surface=document.createElement('canvas');surface.width=image.naturalWidth;surface.height=image.naturalHeight;const context=surface.getContext('2d');context.drawImage(image,0,0);context.getImageData(0,0,1,1);}
    claudeResources.push(name);await nextFrame();
   }
  }
  for(const prepare of window.stageResourcePreparers106)await prepare(stage);
  // One explicit fence while booting, rather than deferred work on first input.
  if(stage===3)gl.finish();
  window.stageResourcePreloadAudit106={stage,claudeResources,paintings:prepared,loading:booting,paused,nativeFrame,unchangedFrame:frame===nativeFrame,duration:performance.now()-began};
 };
})();
