/* Controlled render probes, NOT input-only acquisition or clear evidence.
 * Only two isolated test cores receive the same weapon precondition. The game
 * source, save files and successful unmodified clear replay are never changed. */
window.runWeaponProbes=async(options={})=>{
 await pcReady;await audio.init();verifying=true;paused=true;booting=false;
 const report={kind:'controlled-weapon-render-probes',syntheticPrecondition:'Both isolated cores receive identical $aa weapon/rapid state before simulation. Not weapon acquisition or clear evidence.',cases:[],missing:[],frames:0};const seen=new Set();
 const directions=options.downOnly?[[pad.BUTTON_DOWN]]:options.rapidOnly?[[pad.BUTTON_UP,pad.BUTTON_RIGHT],[pad.BUTTON_DOWN]]:[[],[pad.BUTTON_RIGHT],[pad.BUTTON_LEFT],[pad.BUTTON_UP],[pad.BUTTON_UP,pad.BUTTON_RIGHT],[pad.BUTTON_UP,pad.BUTTON_LEFT],[pad.BUTTON_DOWN,pad.BUTTON_RIGHT],[pad.BUTTON_DOWN,pad.BUTTON_LEFT]];
 for(let weapon=0;weapon<=4;weapon++)for(const scene of ['ground','jump','water'])for(const direction of directions){
  const seed=scene==='water'?'water':'run',state=await fetch('/tools/fixtures-v006/'+seed+'.json').then(r=>r.json());releaseKeys();createCore();ContraJP.restoreState(nes,state);const original=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:()=>{}});ContraJP.loadJapan(original,rom);ContraJP.restoreState(original,structuredClone(state));
  // Explicit isolated test precondition; no runtime or saved-game weapon edit.
  const preset=weapon|(options.rapidOnly?16:0);nes.cpu.mem[0xaa]=preset;original.cpu.mem[0xaa]=preset;
  actors.reset();started=true;lastLevel=-1;camera={x:0,y:0};updateLevel();showHD=materials=effects=true;frame=0;
  const name='w'+preset+'-'+scene+'-'+(direction.join('-')||'idle'),row={name,frames:0,ramMismatch:0,cpuMismatch:0,oamMismatch:0,missing:0};
  for(let f=0;f<45;f++){
   const held=new Set([...direction,...(f%8<3?[pad.BUTTON_B]:[]),...(scene==='jump'&&f<2?[pad.BUTTON_A]:[])]);
   for(let b=0;b<8;b++)for(const n of [original,nes])held.has(b)?n.buttonDown(1,b):n.buttonUp(1,b);original.frame();clock=f/60;tick();
   if(!nes.cpu.mem.slice(0,2048).every((v,i)=>v===original.cpu.mem[i]))row.ramMismatch++;
   if(!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===original.cpu[k]))row.cpuMismatch++;
   if(!nes.ppu.spriteMem.every((v,i)=>v===original.ppu.spriteMem[i]))row.oamMismatch++;
   for(let entity=0;entity<26;entity++){if(entity===1)continue;const p=ContraJP.getEntity(nes.ppu,entity);if(!p||p.y>=240||p.bottom<=8||p.x>=256||p.x+p.w<=0)continue;const art=entity===0?actors.resolve(nes,p):actors.resolveEnemy(nes,p,entity-10);if(art)continue;row.missing++;const key=ContraJP.shapeKey(nes.ppu,p);if(!seen.has(key)){seen.add(key);const entry={name,f,entity,code:nes.cpu.mem[0x300+entity],key,parts:p.parts};report.missing.push(entry);await fetch('/v013-data/weapon-missing-'+report.missing.length,{method:'POST',body:JSON.stringify({...entry,state:nes.toJSON()})})}}
   if(f===16&&direction.join('-')==='4-7')await v013Capture(name,screen.toDataURL());row.frames++;report.frames++;
  }
  row.passed=!row.ramMismatch&&!row.cpuMismatch&&!row.oamMismatch&&!row.missing;report.cases.push(row);await fetch('/v013-data/weapon-progress',{method:'POST',body:JSON.stringify({name,frames:report.frames,missing:report.missing.length})});await sleep(0);
 }
 // Normal runtime performance and save-restore are measured after releasing
 // the probe weapon setup. These do not modify the user's persistent save.
 releaseKeys();const startedAt=performance.now();for(let i=0;i<60;i++)tick();report.msPerFrame=(performance.now()-startedAt)/60;
 const saved=nes.toJSON(),before=[...nes.cpu.mem.slice(0,2048)];nes.frame();ContraJP.restoreState(nes,saved);report.restoreSameRAM=before.every((v,i)=>v===nes.cpu.mem[i]);report.audioSamples=audio.generated;report.webglError=renderer.gl.getError();report.passed=report.cases.every(c=>c.passed)&&report.restoreSameRAM&&report.webglError===0;return report;
};
