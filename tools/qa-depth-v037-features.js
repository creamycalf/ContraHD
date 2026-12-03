window.runDepthFeatureAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const reference=new WholeCampaignRenderer();await reference.init();
 const read=canvas=>{const c=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d');x.drawImage(canvas,0,0);return x.getImageData(0,0,1024,960).data;};
 const result={passed:false,stages:[],nativePairedFrames:0,nativeMismatch:0,paintMutations:0,glErrors:0,baselinePixelChanges:0,fullCampaignClear:false,physicalAndroidTested:false};
 for(let stage=0;stage<8;stage++){
  const seed=await fetch('/tools/stage-'+(stage+1)+'.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();
  const native=new jsnes.NES({emulateSound:true,sampleRate:48000});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
  for(let f=0;f<96;f++){
   const held=[7,...(f%8<3?[1]:[]),...(f%48<2?[0]:[])];for(const core of [nes,native])for(let b=0;b<8;b++)held.includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
   nes.frame();native.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);result.nativePairedFrames++;
   if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))result.nativeMismatch++;
  }
  surface.update(nes);renderer.depthEnabled=false;
  const before=JSON.stringify(nes.toJSON());const old=read(reference.draw(raw,nes.ppu,stage,clock,camera,effects,surface,true,true)),off=read(renderer.draw(raw,nes.ppu,stage,clock,camera,effects,surface,true,true));
  let baselineChanges=0;for(let i=0;i<old.length;i++)if(old[i]!==off[i])baselineChanges++;
  renderer.depthEnabled=true;renderer.draw(raw,nes.ppu,stage,clock,camera,effects,surface,true,true);const enabled=!!renderer.depthStats.enabled;
  renderer.depthEnabled=false;const restored=read(renderer.draw(raw,nes.ppu,stage,clock,camera,effects,surface,true,true));let restoreChanges=0;for(let i=0;i<off.length;i++)if(off[i]!==restored[i])restoreChanges++;
  if(before!==JSON.stringify(nes.toJSON()))result.paintMutations++;
  if(renderer.gl.getError()||reference.gl.getError())result.glErrors++;
  result.baselinePixelChanges+=baselineChanges+restoreChanges;result.stages.push({stage:stage+1,enabled,baselineChanges,restoreChanges});
 }
 // Complete authentic stage-one route; the test does not grant extra lives.
 const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json()),seed=await fetch('/tools/stage-1.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();
 const native=new jsnes.NES({emulateSound:true,sampleRate:48000});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));renderer.depthEnabled=true;
 for(let f=0;f<route.inputs.length;f++){
  for(const core of [nes,native])for(let b=0;b<8;b++)route.inputs[f].includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
  nes.frame();native.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);result.nativePairedFrames++;
  if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))result.nativeMismatch++;
  if(f%60===0||f===route.inputs.length-1){const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))result.paintMutations++;if(renderer.gl.getError())result.glErrors++;}
 }
 result.firstStageRouteCompleted=nes.cpu.mem[0x30]===1;
 result.passed=result.nativeMismatch===0&&result.paintMutations===0&&result.glErrors===0&&result.baselinePixelChanges===0&&result.firstStageRouteCompleted&&result.stages.every(s=>s.enabled===(s.stage===1));
 return result;
};
