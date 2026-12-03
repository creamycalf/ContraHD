/* Diagnostic-only ROM input replays. No edits to lives, weapon, HP or state RAM. */
window.runActionVerification=async()=>{
 await window.pcReady;await audio.init();verifying=true;paused=true;booting=false;
 const manifest=await fetch('/qa-fixture-v007/manifest.json').then(r=>r.json());
 const report={version:'0.7.0',inputOnlyFixtures:manifest.inputOnly,cases:[],sequences:[],checks:[]};
 const check=(name,passed,details)=>report.checks.push({name,passed:Boolean(passed),details});
 async function restore(name,legacy=false){
  releaseKeys();const response=await fetch(`/qa-fixture${legacy?'':'-v007'}/${name}.json`);if(!response.ok)throw Error('Missing fixture '+name);
  const state=await response.json();createCore();ContraJP.restoreState(nes,state);started=true;practice=true;actors.reset();
  for(let b=0;b<8;b++)nes.buttonUp(1,b);
  frame=0;lastLevel=-1;camera={x:0,y:0};updateLevel();menu(false);paused=true;showHD=true;effects=true;materials=true;clock=0;
  const fixture=manifest.records.find(r=>r.name===name);
  for(const button of fixture?.buttons||[])nes.buttonDown(1,pad['BUTTON_'+button]);
  // Refresh PPU ownership and framebuffer after restoring a state.
  tick();paint();
 }
 const capture=name=>desktop.frame('v007-'+name,screen.toDataURL('image/png'));
 for(const record of manifest.records){
  await restore(record.name);
  const before=Array.from(nes.cpu.mem.slice(0,2048)),hidden=[...actors.hiddenEntities(nes,true)];
  paint();const enemyDraws=structuredClone(actors.enemiesDrawn),turretDraws=structuredClone(actors.turretsDrawn);
  const entry={name:record.name,actor:structuredClone(actors.lastDraw),enemyDraws,turretDraws,hiddenEntities:hidden,ramUnchanged:before.every((v,i)=>v===nes.cpu.mem[i])};
  report.cases.push(entry);check(record.name+'-presentation-only',entry.ramUnchanged);
  const painted=new Set(enemyDraws.map(e=>e.slot+10));
  check(record.name+'-no-missing-enemy',hidden.filter(e=>e>=10).every(e=>painted.has(e)));
  check(record.name+'-no-ghost-turret',turretDraws.every(e=>e.type===4?[3,4,5].includes(e.routine):[3,4,5].includes(e.routine)));
  await capture(record.name);
 }
 const byName=name=>report.cases.find(c=>c.name===name);
 check('both-death-directions',byName('deathleft').actor.headDirection==='left'&&byName('deathright').actor.headDirection==='right');
 check('diagonal-run-both-directions',byName('aimrun').actor.label==='run-aim'&&byName('aimrunleft').actor.label==='run-aim'&&!byName('aimrun').actor.flip&&byName('aimrunleft').actor.flip);
 check('air-aim-up-down',byName('jumpdiag').actor.index===9&&byName('jumpdowndiag').actor.index===10);
 check('prone',byName('prone').actor.label==='prone');
 check('submerged',byName('submerged').actor.visible===false);
 if(byName('waterexit'))check('water-exit-visible',byName('waterexit').actor.visible&&byName('waterexit').actor.label!=='water'&&byName('waterexit').actor.label!=='submerged');
 check('waterline-stable',byName('waterup').actor.surface===byName('waterleft').actor.surface);
 const sniper=report.cases.flatMap(c=>c.enemyDraws).filter(e=>e.type===6);
 check('sniper-three-angles',['aim-horizontal','aim-up','aim-down'].every(label=>sniper.some(e=>e.label===label)));
 check('enemy-hit',report.cases.some(c=>c.enemyDraws.some(e=>e.label==='hit')));
 check('hd-disabled-preserves-original',actors.hiddenEntities(nes,false).size===0);
 // Continuous gameplay frames, driven by actual controller transitions.
 const scripts=[
  {name:'run-stop-aim',seed:'run',legacy:true,frames:110,inputs:f=>f<32?['ArrowRight']:f<42?[]:f<74?['ArrowLeft','ArrowUp','KeyZ']:[]},
  {name:'jump-land',seed:'run',legacy:true,frames:100,inputs:f=>f<2?['KeyX']:f<18?['ArrowUp','ArrowRight','KeyZ']:f<30?['ArrowDown','ArrowRight','KeyZ']:[]},
  {name:'water-dive-aim',seed:'water',legacy:true,frames:90,inputs:f=>f<20?['ArrowDown']:f<50?['ArrowUp','KeyZ']:['ArrowLeft']},
  {name:'death-left',seed:'deathleft',frames:45,inputs:()=>[]},
  {name:'death-right',seed:'deathright',frames:45,inputs:()=>[]},
  {name:'enemy-hit',seed:'enemy5code39routine6',frames:35,inputs:()=>[]}
 ];
 for(const script of scripts){
  await restore(script.seed,script.legacy);const sequence={name:script.name,frames:[]};
  for(let f=0;f<script.frames;f++){
   const held=new Set(script.inputs(f));for(const key of Object.keys(bindings))setKey(key,held.has(key));tick();paint();
   sequence.frames.push({frame:f,player:structuredClone(actors.lastDraw),enemies:structuredClone(actors.enemiesDrawn),water:nes.cpu.mem[0xb2]});
   if(f%3===0)await capture(script.name+'-'+String(f).padStart(3,'0'));
  }
  report.sequences.push(sequence);
 }
 const ground=report.sequences[0].frames.map(f=>f.player).filter(p=>p.visible&&p.grounded&&p.label!=='prone');
 check('continuous-foot-baseline',new Set(ground.map(p=>p.feet)).size===1,[...new Set(ground.map(p=>p.feet))]);
 check('continuous-run-cycle',new Set(ground.filter(p=>p.label==='run').map(p=>p.index)).size===12);
 check('jump-landing-observed',report.sequences[1].frames.some(f=>f.player.label==='air-aim')&&report.sequences[1].frames.some(f=>f.frame>35&&f.player.grounded));
 // These RAM bytes only select presentation on the mock CPU, never a live core.
 // Verify every supported turret destruction routine releases its HD overlay.
 const mem=new Uint8Array(2048);mem[0x30]=0;mem[0x33e]=128;mem[0x324]=128;
 for(const type of [4,7])for(const routine of [6,7,8,9,10]){mem[0x528]=type;mem[0x4b8]=routine;actors.turrets(ctx,{cpu:{mem}});check(`destroyed-turret-${type}-${routine}`,actors.turretsDrawn.length===0)}
 report.passed=report.checks.every(c=>c.passed);releaseKeys();menu(true);return report;
};
