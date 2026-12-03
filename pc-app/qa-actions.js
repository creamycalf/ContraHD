/* Explicit development acceptance harness, loaded only by --verify-actions. */
window.runActionVerification=async()=>{
 await window.pcReady;await audio.init();paused=true;booting=false;const report={version:'0.6.0',cases:[],effectChecks:[],runFrames:actors.frames.run.length};
 const capture=async name=>{$('toast').classList.remove('show');await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return desktop.capture(name)};
 for(const kind of ['run','jump','death','water','combat','turret']){
  const response=await fetch(`/qa-fixture/${kind}.json`);if(!response.ok)throw Error('Missing QA fixture '+kind);const state=await response.json();createCore();ContraJP.restoreState(nes,state);started=true;paused=true;practice=true;actors.reset();frame=kind==='jump'?1160:kind==='death'?1280:kind==='water'?2120:1000;lastLevel=-1;camera={x:0,y:0};updateLevel();menu(false);paused=true;if(kind==='run')setKey('ArrowRight',true);tick();actors.jumpAge=kind==='jump'?14:0;clock=0;showHD=true;effects=true;materials=true;paint();const before=Array.from(nes.cpu.mem.slice(0,2048));const p=ContraJP.getPlayer(nes.ppu);const nativeOwners=Array.from(nes.ppu.entityOwners).filter(o=>o>=10);const hidden=actors.hiddenEntities(nes,showHD);report.cases.push({kind,actor:{...actors.lastDraw},enemyDraws:structuredClone(actors.enemiesDrawn),turretDraws:structuredClone(actors.turretsDrawn||[]),nativeEnemyParts:nativeOwners.length,hiddenEntities:[...hidden],playerBox:p?{x:p.x,y:p.y,w:p.w,h:p.h}:null});await capture(`v006-${kind}`);
  if(kind==='run'||kind==='water'){
   const a=ctx.getImageData(0,0,1024,960).data;clock=2.1;paint();const b=ctx.getImageData(0,0,1024,960).data;let changed=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])changed++;report.effectChecks.push({kind,changedPixels:changed,ramUnchanged:before.every((v,i)=>v===nes.cpu.mem[i])});await capture(`v006-${kind}-effects-b`);
  }
  if(kind==='run'){
   const indices=new Set(),feet=new Set();const x=actors.lastX;for(let i=0;i<36;i++){actors.distance=i;paint();indices.add(actors.lastDraw.index);feet.add(actors.lastDraw.feet)}report.runCycle={uniqueFrames:indices.size,footBaselines:[...feet],bodyScale:actors.runScale};actors.lastX=x;for(let i=0;i<12;i++){for(let j=0;j<3;j++)tick();paint();await desktop.frame(`v006-run-cycle-${String(i).padStart(2,'0')}`,screen.toDataURL('image/png'))}
  }
  if(kind==='death'){report.deathDirection={gameHeadRight:Boolean(nes.cpu.mem[0xb4]&2),renderHeadRight:actors.lastDraw.flip};}
 }
 report.passed=report.runCycle.uniqueFrames===12&&report.runCycle.footBaselines.length===1&&report.effectChecks.every(c=>c.changedPixels>100&&c.ramUnchanged)&&report.cases.find(c=>c.kind==='water').actor.label==='water'&&report.cases.find(c=>c.kind==='jump').actor.label==='jump'&&report.cases.find(c=>c.kind==='combat').enemyDraws.length>0&&report.deathDirection.gameHeadRight===report.deathDirection.renderHeadRight&&report.cases.find(c=>c.kind==='turret').turretDraws.length>0;
 menu(true);return report;
};
