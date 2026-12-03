window.auditCombat=async()=>{
 await pcReady;if(!await hdReady)throw Error('HD not ready');verifying=true;paused=true;booting=false;await audio.init();
 const seed=await fetch('/verification-v013/source/replay-4800.json').then(r=>r.json()),route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json());
 createCore();ContraJP.restoreState(nes,seed);const native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));started=true;actors.reset();releaseKeys();lastLevel=-1;showHD=materials=effects=true;
 const report={kind:'authentic first-boss checkpoint and native input, final mobile assets',frames:0,nativeMismatch:0,paintMutation:0,glErrors:0,missingLayers:[],samples:[]},seen=new Set();
 for(let f=0;f<700;f++){
  const input=route.inputs[4800+f]||[];for(const core of [nes,native])for(let b=0;b<8;b++)input.includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
  native.frame();nes.frame();frame++;clock=f/60;updateLevel();report.frames++;
  if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))report.nativeMismatch++;
  if(f%4===0){const before=f%120===0?JSON.stringify(nes.toJSON()):null;paint();if(before&&before!==JSON.stringify(nes.toJSON()))report.paintMutation++;if(renderer.gl.getError())report.glErrors++;
   const p=nes.ppu,base=p.f_bgPatternTable?256:0;for(let y=24;y<232;y+=8)for(let x=8;x<248;x+=8){const i=(y*256+x)*4,j=y*320+x+32,cat=renderer.worldMeta[i+2];if(![3,4].includes(cat)||renderer.meta[i]||!p.ptTile[base+p.bgTileContext[j]].pix.some(Boolean))continue;const key=renderer.hash(p.ptTile[base+p.bgTileContext[j]].pix)+'/'+p.bgAttrContext[j];if(!seen.has(key)){seen.add(key);report.missingLayers.push(key);}}
  }
  if([0,120,360,600].includes(f)){report.samples.push({f,whole:renderer.wholeStats,layers:renderer.layerStats});await fetch('/audit-image/probe-'+f,{method:'POST',body:screen.toDataURL()});}
  if(f%120===0)await sleep(0);
 }
 report.passed=report.frames===700&&!report.nativeMismatch&&!report.paintMutation&&!report.glErrors&&!report.missingLayers.length;return report;
};
