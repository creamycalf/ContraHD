 window.runModernAudit048=async()=>{
 verifying=true;paused=true;await audio.init();const report={passed:false,entries:[],transitions:[],ending:[],music:[],mutations:0,fullCampaignClear:false};
 const capture=async name=>fetch('/capture-'+name,{method:'POST',body:screen.toDataURL()});
 for(let stage=0;stage<8;stage++){
  await begin(stage,true);paused=true;music048.original();paint();
  const cached=structuredClone(nes.toJSON()),cachedStats={...entryStats048};
  window.disableEntryCache048=true;await begin(stage,true);paused=true;window.disableEntryCache048=false;
  const fresh=nes.toJSON(),same=cached.cpu.mem.every((v,i)=>v===fresh.cpu.mem[i])&&cached.ppu.vramMem.every((v,i)=>v===fresh.ppu.vramMem[i])&&cached.ppu.spriteMem.every((v,i)=>v===fresh.ppu.spriteMem[i]);
  const cachedCore=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate});ContraJP.loadJapan(cachedCore,rom);ContraJP.restoreState(cachedCore,structuredClone(cached));let pairedMismatch=0;
  for(let f=0;f<120;f++){
   for(const n of [nes,cachedCore])for(let b=0;b<8;b++)[7,...(f%8<3?[1]:[]),...(f%48<2?[0]:[])].includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);
   nes.frame();cachedCore.frame();
   if(!nes.cpu.mem.every((v,i)=>v===cachedCore.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===cachedCore.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===cachedCore.ppu.vramMem[i]))pairedMismatch++;
  }
  report.entries.push({...cachedStats,stage:stage+1,routine:cached.cpu.mem[0x2c],lives:cached.cpu.mem[0x32],ready:cached.cpu.mem[0x18]===5&&cached.cpu.mem[0x2c]===4,freshMs:entryStats048.ms,cacheMatchesNativeBoot:same,pairedFrames:120,pairedMismatch});
 }
 for(const file of ['verification-v045/state-1-6600.json','verification-v045/state-1-5100.json']){
  const seed=await fetch('/'+file).then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;lastLevel=-1;frame=0;clock=0;updateLevel();releaseKeys();
  const baseline=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate});ContraJP.loadJapan(baseline,rom);ContraJP.restoreState(baseline,structuredClone(seed));for(let b=0;b<8;b++)baseline.buttonUp(1,b);
  const before=transitionStats048.nativeFrames;let n=0;deferFramePaint=true;
  if(file.includes('6600'))setKey('ArrowRight',true);
  try{do{tick();n++;}while(!nativeControlReady048()&&n<1200);}finally{deferFramePaint=false;}
  for(let i=0;i<frame;i++)baseline.frame();
  const matches=nes.cpu.mem.every((v,i)=>v===baseline.cpu.mem[i])&&nes.ppu.spriteMem.every((v,i)=>v===baseline.ppu.spriteMem[i])&&nes.ppu.vramMem.every((v,i)=>v===baseline.ppu.vramMem[i]);
  const heldMovementPreserved=!file.includes('6600')||keys.has('ArrowRight');releaseKeys();
  report.transitions.push({file,frames:frame,displayTicks:n,skippedFrames:transitionStats048.nativeFrames-before,matches,heldMovementPreserved,ready:nativeControlReady048(),stage:nes.cpu.mem[0x30]+1});
 }
 ending048.load();await ending048.pending;
 for(const n of [180,360,540,720,1080,1260,1440,1800,2520,3600,4680,5760]){
  createCore();ContraJP.restoreState(nes,await fetch('/verification-v048/state-ending-native-'+n+'.json').then(r=>r.json()));started=true;lastLevel=-1;frame=n;clock=n/60;nes.frame();updateLevel();
  const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.mutations++;
  report.ending.push({n,...ending048.last,ready:ending048.ready});await capture('ending-hd-'+n);
 }
 for(let stage=0;stage<8;stage++){
  const {track,buffer}=await music048.get(stage);report.music.push({stage:stage+1,duration:buffer.duration,channels:buffer.numberOfChannels,loopStart:track.loopStart,loopEnd:track.loopEnd,codes:track.musicCodes});
 }
 await begin(0,true);paused=true;await music048.get(0);paused=false;music048.update();report.musicPlaying=music048.stats.playing;
 const before=JSON.stringify(nes.toJSON());music048.mode='original';music048.update();report.originalModeStops=!music048.stats.playing;music048.mode='rock';music048.update();paused=true;music048.update();report.pauseStops=!music048.stats.playing;
 if(before!==JSON.stringify(nes.toJSON()))report.mutations++;
 report.passed=report.entries.length===8&&report.entries.every(e=>e.ready&&e.lives===98&&e.nativeFrames<2400&&e.cacheMatchesNativeBoot&&!e.pairedMismatch)&&report.transitions.every(t=>t.ready&&t.matches&&t.heldMovementPreserved&&t.skippedFrames>0)&&report.ending.every(e=>e.ready)&&report.music.length===8&&report.musicPlaying&&report.originalModeStops&&report.pauseStops&&!report.mutations;
 return report;
};
