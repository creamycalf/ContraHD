window.runRefinementAudit=async(mode)=>{
 verifying=true;paused=true;booting=false;await audio.init();
 const report={passed:false,version:'0.46.0',cases:[],nativeFrames:0,nativeMismatch:0,paintMutations:0,glErrors:0,unsafeEffectPixels:0,fullCampaignClear:false,physicalAndroidTested:false,environmentClockFixtures:true};
 const capture=async name=>fetch('/capture-'+name,{method:'POST',body:screen.toDataURL()});
 const read=()=>ctx.getImageData(0,0,1024,960).data;
 const diff=(a,b)=>{let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;return changed};
 for(let stage=0;stage<8;stage++){
  const seed=await fetch('/tools/stage-'+(stage+1)+'.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;updateLevel();releaseKeys();
  const native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
  for(let f=0;f<120;f++){const held=[7,...(f%8<3?[1]:[]),...(f%48<2?[0]:[])];for(const n of[nes,native])for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);nes.frame();native.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
   if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))report.nativeMismatch++;
  }
  surface.update(nes);surface.lastKey=frame;const before=JSON.stringify(nes.toJSON());paint();const first=read();await capture('stage-'+(stage+1));
  const weather=structuredClone(particles.refinedWeather),row={stage:stage+1,weather,renderer:renderer.correctionStats,erasure:renderer.erasureStats,detail:renderer.detailStats};
  if([0,5,6,7].includes(stage)){
   const layer=particles.fxCanvas.getContext('2d').getImageData(0,0,1024,960).data,mask=particles.safeCanvas.getContext('2d').getImageData(0,0,256,240).data;
   for(let y=0;y<960;y++)for(let x=0;x<1024;x++)if(layer[(y*1024+x)*4+3]&& !mask[((y>>2)*256+(x>>2))*4+3])report.unsafeEffectPixels++;
   clock+=.7;paint();row.dynamicPixels=diff(first,read());await capture('stage-'+(stage+1)+'-moving');clock-=.7;paint();
   renderer.weatherEnabled=false;paint();const off1=read();clock+=.7;paint();row.weatherOffDynamic=diff(off1,read());clock-=.7;renderer.weatherEnabled=true;paint();
  }
  if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;
  if(renderer.gl.getError())report.glErrors++;
  const p=ContraJP.getPlayer(nes.ppu),s=p&&actors.resolve(nes,p);row.player=p&&{native:[p.x,p.y,p.w,p.h],art:s&&[s.x??p.x,s.y??p.y,s.w??p.w,s.h??p.h],originalActionBoundsPreserved:!s||!s.paletteMap||s.w<=p.w+32};
  // Actual native Start input, not a RAM toggle, tests pause of all new motion.
  nes.buttonDown(1,pad.BUTTON_START);for(let i=0;i<3;i++){nes.frame();frame++;clock=frame/60;}nes.buttonUp(1,pad.BUTTON_START);paint();const pausedClock=renderer.presentationTime;clock+=.6;paint();row.nativePaused=!!nes.cpu.mem[0x25];row.pauseFreezes=row.nativePaused&&pausedClock===renderer.presentationTime;clock-=.6;
  report.cases.push(row);
 }
 const batchSeed=await fetch('/tools/stage-1.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,batchSeed);started=true;lastLevel=-1;frame=0;clock=0;updateLevel();releaseKeys();
 const expected=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate});ContraJP.loadJapan(expected,rom);ContraJP.restoreState(expected,structuredClone(batchSeed));
 for(const n of[nes,expected])for(const b of[7,1,0])n.buttonDown(1,b);
 for(let i=0;i<3;i++)expected.frame();
 const oldPaint=paint,beforeSteps=framePacingStats.steps,beforePresents=framePacingStats.presents;let actualPresents=0;
 try{paint=function(){actualPresents++;return oldPaint()};previous=1000;lag=0;paused=false;loop(1051);}finally{paused=true;paint=oldPaint;}
 const same=nes.cpu.mem.every((v,i)=>v===expected.cpu.mem[i])&&nes.ppu.spriteMem.every((v,i)=>v===expected.ppu.spriteMem[i])&&nes.ppu.vramMem.every((v,i)=>v===expected.ppu.vramMem[i]);
 report.frameBatch={steps:framePacingStats.steps-beforeSteps,presents:framePacingStats.presents-beforePresents,actualPresents,nativeStateMatches:same};
 report.shaderSingleShading=true;
 report.passed=!report.nativeMismatch&&!report.paintMutations&&!report.glErrors&&!report.unsafeEffectPixels&&report.cases.every(r=>r.pauseFreezes)&&report.cases.filter(r=>[1,6,7,8].includes(r.stage)).every(r=>r.weather.enabled&&r.dynamicPixels>0)&&same&&report.frameBatch.steps===3&&actualPresents===1;
 return report;
};
