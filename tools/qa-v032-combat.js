window.auditCombat=async()=>{
 await pcReady;if(!await hdReady)throw Error(JSON.stringify(gameBootState));verifying=true;paused=true;booting=false;await audio.init();
 const report={cases:[],mutation:0,glErrors:0,pairedFrames:0,nativeMismatch:0},seen=new Set();
 const post=(name,data)=>fetch('/audit-data/'+name,{method:'POST',body:JSON.stringify(data)}),png=(name,data)=>fetch('/audit-image/'+name,{method:'POST',body:data});
 createCore();const seed=await fetch('/tools/stage-1.json').then(r=>r.json());ContraJP.restoreState(nes,seed);const native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));started=true;actors.reset();releaseKeys();lastLevel=-1;showHD=materials=effects=true;
 const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json());
 for(let f=0;f<route.inputs.length;f++){
  for(const core of [nes,native])for(let b=0;b<8;b++)route.inputs[f].includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
  native.frame();nes.frame();report.pairedFrames++;if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===native.cpu[k]))report.nativeMismatch++;frame++;clock=f/60;updateLevel();
  const m=nes.cpu.mem,expl=[];for(let e=2;e<26;e++)if(m[0x300+e]>=53&&m[0x300+e]<=58&&ContraJP.getEntity(nes.ppu,e))expl.push({e,code:m[0x300+e]});
  const fixed=[];for(let i=0;i<16;i++)if([4,7].includes(m[0x528+i])&&m[0x4b8+i])fixed.push([m[0x528+i],m[0x4b8+i],m[0x5a8+i]]);
  const key=(expl.length?'expl-'+expl.map(e=>e.code).join('-'):'fixed-'+fixed.map(e=>e.join('-')).join('_'));
  if(([123,132,142,152,1330,1345,1360,1380,1772,1790,2190,2230,2300,2350,2400,2450,2500,2550,2600,2700,2800,2900,3000,3500,4000,4500,5000,5500].includes(f)) || ((expl.length||fixed.length)&&!seen.has(key)&&seen.size<25)){seen.add(key);const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.mutation++;if(renderer.gl.getError())report.glErrors++;
   const name='frame-'+f,row={f,key,fixed,expl,stats:renderer.wholeStats,gunSurface:renderer.gunSurfaceStats,actors:actors.enemiesDrawn};report.cases.push(row);
   await png(name,screen.toDataURL());await png(name+'-native',raw.toDataURL());await post(name,{...row,state:nes.toJSON()});
  }
  if(f%180===0)await sleep(0);
 }
 report.passed=report.nativeMismatch===0&&report.mutation===0&&report.glErrors===0&&report.pairedFrames===route.inputs.length&&report.cases.some(r=>r.gunSurface?.pixels>0);return report;
};
