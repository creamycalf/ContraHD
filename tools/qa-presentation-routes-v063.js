window.auditPresentation063=async()=>{
 verifying=true;await pcReady;await campaignReady059;if(!await hdReady)throw Error('HD not ready');await audio.init();
 const report={passed:false,fullCampaignClear:false,fixture:false,nativeFrames:0,paintSamples:0,rawFallbacks:0,nativeMismatches:0,paintMutations:0,glErrors:0,routes:[]};
 let rawDraws=0;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=function(image,...args){if(image===raw)rawDraws++;return draw(image,...args);};
 for(let stage=1;stage<=8;stage++){
  const path=stage===1?'verification-v013/source/final-replay.json':stage===3?'verification-v018/source/waterfall-probe.json':'verification-v035/source/stage-'+stage+'-route.json';
  const route=await fetch('/'+path).then(r=>r.json());await campaign059.start(stage-1,'campaign','blue');paused=true;paint();
  const native=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(nes.toJSON()));
  const row={stage,frames:0,paints:0,normalDeaths:0,phases:[],holds:0};let last='',life=nes.cpu.mem[0x32];
  for(let f=0;f<Math.min(route.inputs.length,1600)&&!campaign059.failed;f++){
   for(const n of [nes,native])for(let b=0;b<8;b++)route.inputs[f].includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);
   nes.frame();native.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);row.frames++;report.nativeFrames++;
   const m=nes.cpu.mem,key=[m[0x18],m[0x2c],m[0x90],m[0xa0],m[0xc6]].join('/'),changed=key!==last;if(changed){row.phases.push({f,key});last=key;}
   if(m[0x32]<life)row.normalDeaths++;life=m[0x32];
   if(!gameplayPresentationActive()||changed||f%24===0){const before=JSON.stringify(nes.toJSON()),rawBefore=rawDraws;paint();report.rawFallbacks+=rawDraws-rawBefore;report.paintSamples++;row.paints++;if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError())report.glErrors++;if(presentationFlowStats063.held)row.holds++;
    if(changed&&row.phases.length<12)await fetch('/capture-route-'+stage+'-'+f,{method:'POST',body:screen.toDataURL()});}
   if(f%120===0&&(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i])))report.nativeMismatches++;
   await Promise.resolve();
  }
  report.routes.push(row);await fetch('/progress',{method:'POST',body:JSON.stringify({stage,frames:row.frames,normalDeaths:row.normalDeaths,rawFallbacks:report.rawFallbacks})});
 }
 ctx.drawImage=draw;report.passed=!report.rawFallbacks&&!report.nativeMismatches&&!report.paintMutations&&!report.glErrors&&report.routes.length===8;return report;
};
