window.runDepthPreviewAudit=async(mode)=>{
 verifying=true;paused=true;booting=false;renderer.contactsEnabled=false;
 const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json()),seed=await fetch('/tools/stage-1.json').then(r=>r.json());
 createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;frame=0;clock=0;lastLevel=-1;camera={x:0,y:0};updateLevel();releaseKeys();
 const report={mode,build:'v037 first-stage isolated experiment',passed:false,nativeFrames:0,paintSamples:0,nativeMutations:0,protectedPixelChanges:0,compositeProtectedPixelChanges:0,protectedDiffCases:[],glErrors:0,outputFrames:0,fullCampaignClear:false,physicalAndroidTested:false,artAccepted:false,cases:[]};
 const capture=(name)=>fetch('/capture-'+(mode==='fallback'?'fallback-':mode==='record'?'record-':'')+name,{method:'POST',body:screen.toDataURL()});
 const compare=document.createElement('canvas');compare.width=1920;compare.height=1080;const c=compare.getContext('2d');
 const layer=document.createElement('canvas');layer.width=1024;layer.height=960;const lx=layer.getContext('2d');const terrainPixels=()=>{lx.drawImage(renderer.canvas,0,0);return lx.getImageData(0,0,1024,960).data;};
 const checks=mode==='spot'?new Set([2672]):mode==='first'?new Set([180]):mode==='record'?new Set([180,600,2700,3000,4500]):new Set([0,180,540,1100,2600,2800,3000,4000,4500,5100]);
 const ranges=[[0,600],[2600,3200]];
 let paintTime=0;
 for(let f=0;f<(mode==='spot'?2673:mode==='first'?181:['record','sweep'].includes(mode)?3200:5101);f++){
  for(let b=0;b<8;b++)route.inputs[f].includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
  nes.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
  const want=checks.has(f),sample=['record','sweep'].includes(mode)&&ranges.some(([a,b])=>f>=a&&f<b)&&f%2===0,record=mode==='record'&&sample;
  if(!want&&!sample)continue;
  const before=JSON.stringify(nes.toJSON());renderer.depthEnabled=false;paint();const off=ctx.getImageData(0,0,1024,960),offTerrain=terrainPixels(),offCanvas=document.createElement('canvas');offCanvas.width=1024;offCanvas.height=960;offCanvas.getContext('2d').putImageData(off,0,0);
  if(want)await capture('scene-'+f+'-before');
  // Paused requestAnimationFrame still advances the visual clock while the
  // PNG POST is pending. Reset it so both captures use the same wind/water phase.
  clock=f/60;renderer.depthEnabled=true;const start=performance.now();paint();paintTime+=performance.now()-start;report.paintSamples++;const on=ctx.getImageData(0,0,1024,960),onTerrain=terrainPixels();
  if(before!==JSON.stringify(nes.toJSON()))report.nativeMutations++;
  if(renderer.gl.getError())report.glErrors++;
  let protectedChanges=0,changed=0,maxProtectedDelta=0;const changes=[];
  for(let y=0;y<240;y++)for(let x=0;x<256;x++){
   const i=y*256+x,o=i*4,p=(y*4*1024+x*4)*4;
   const protect=renderer.worldMeta[o]!==255||renderer.worldMeta[o+2]>=3||renderer.depthMask[i]<=1;
   const compositeDelta=Math.max(Math.abs(off.data[p]-on.data[p]),Math.abs(off.data[p+1]-on.data[p+1]),Math.abs(off.data[p+2]-on.data[p+2]));
   if(compositeDelta){changed++;if(protect)report.compositeProtectedPixelChanges++;}
   // Judge terrain protection before translucent actor/spark compositing.
   // Their edge colors can legitimately blend against a different rear plane.
   const delta=Math.max(Math.abs(offTerrain[p]-onTerrain[p]),Math.abs(offTerrain[p+1]-onTerrain[p+1]),Math.abs(offTerrain[p+2]-onTerrain[p+2]));
   if(delta&&protect){protectedChanges++;maxProtectedDelta=Math.max(maxProtectedDelta,delta);if(changes.length<16)changes.push({x,y,cat:renderer.worldMeta[o+2],distance:renderer.depthMask[i],red:renderer.worldMeta[o],before:[...offTerrain.slice(p,p+3)],after:[...onTerrain.slice(p,p+3)]});}
  }
  report.protectedPixelChanges+=protectedChanges;
  if(protectedChanges&&report.protectedDiffCases.length<24)report.protectedDiffCases.push({f,protectedChanges,maxProtectedDelta,changes});
  if(want){await capture('scene-'+f+'-after');report.cases.push({f,origin:renderer.wholeStats.origin,changed,protectedChanges,maxProtectedDelta,changes,depth:structuredClone(renderer.depthStats)});}
  if(record){
   c.fillStyle='#0b1317';c.fillRect(0,0,1920,1080);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
   c.drawImage(offCanvas,20,90,930,872);c.drawImage(screen,970,90,930,872);
   c.fillStyle='#d5d9d5';c.font='28px Microsoft YaHei';c.fillText('当前 v036',35,52);c.fillStyle='#e4ba80';c.fillText('第一关 · 2.5D 材质与纵深预览',985,52);
   c.fillStyle='#b4c7c6';c.font='24px Microsoft YaHei';c.fillText(f<600?'河岸与前段平台':'丛林与高低平台',40,1000);c.fillText('同一原版存档 / 同一输入 / 同一帧 · 可开关试验 · 无声对照',40,1045);
   await fetch('/frame',{method:'POST',body:new Blob([c.getImageData(0,0,1920,1080).data])});report.outputFrames++;
  }
  if(f%120===0)await fetch('/progress',{method:'POST',body:JSON.stringify({f,nativeFrames:report.nativeFrames,outputFrames:report.outputFrames})});
 }
 report.meanPaintMs=paintTime/report.paintSamples;report.passed=report.nativeMutations===0&&report.glErrors===0&&report.protectedPixelChanges===0;
 if(mode==='fallback'){
  report.fallback={baseHDReady:gameBootState.hdReady,optionalReady:renderer.depthReady,startEnabled:!document.getElementById('new-game').disabled,checkboxDisabled:document.getElementById('depth-preview').disabled};
  report.passed=report.passed&&report.fallback.baseHDReady&&!report.fallback.optionalReady&&report.fallback.startEnabled&&report.fallback.checkboxDisabled&&report.cases.every(r=>r.changed===0);
 }
 if(mode==='record')report.passed=report.passed&&report.outputFrames===600;
 return report;
};
