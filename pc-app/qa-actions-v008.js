/* Diagnostic-only ROM input replays. No edits to lives, weapon, HP or state RAM. */
window.runActionVerification=async()=>{
 await window.pcReady;await audio.init();verifying=true;paused=true;booting=false;
 const manifest=await fetch('/qa-fixture-v007/manifest.json').then(r=>r.json());
 const report={version:'0.8.0',inputOnlyFixtures:manifest.inputOnly,cases:[],sequences:[],checks:[]};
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
 const capture=name=>desktop.frame('v008-'+name,screen.toDataURL('image/png'));
 for(const record of manifest.records){
  await restore(record.name);
  const before=Array.from(nes.cpu.mem.slice(0,2048)),hidden=[...actors.hiddenEntities(nes,true)];
  paint();const enemyDraws=structuredClone(actors.enemiesDrawn),turretDraws=structuredClone(actors.turretsDrawn);
  const entry={name:record.name,actor:structuredClone(actors.lastDraw),enemyDraws,turretDraws,hiddenEntities:hidden,ramUnchanged:before.every((v,i)=>v===nes.cpu.mem[i])};
  report.cases.push(entry);check(record.name+'-presentation-only',entry.ramUnchanged);
  if(record.name==='idle'){
   const rock=Array.from(ctx.getImageData(512,680,1,1).data),forest=Array.from(ctx.getImageData(512,200,1,1).data),road=Array.from(ctx.getImageData(512,467,1,1).data);
   check('rock-face-retained',rock[0]>rock[2]*1.1,rock);
   check('forest-separated-from-road',forest[2]>forest[0]&&road[0]+road[1]+road[2]>(forest[0]+forest[1]+forest[2])*1.5,{forest,road});
  }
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
 await restore('idle');
 const windCanvas=document.createElement('canvas');windCanvas.width=1024;windCanvas.height=960;const wx=windCanvas.getContext('2d',{willReadFrequently:true});
 const forestPixels=(time,enabled)=>{wx.drawImage(renderer.draw(raw,nes.ppu,0,time,camera,enabled,surface),0,0);return wx.getImageData(300,150,400,100).data};
 const stillA=forestPixels(0,false),stillB=forestPixels(7,false),windA=forestPixels(0,true),windB=forestPixels(7,true);
 check('forest-effects-switch',stillA.every((v,i)=>v===stillB[i])&&windA.some((v,i)=>v!==windB[i]));
 // Continuous gameplay frames, driven by actual controller transitions.
 const scripts=[
  {name:'run-stop-aim',seed:'run',legacy:true,frames:110,inputs:f=>f<32?['ArrowRight']:f<42?[]:f<74?['ArrowLeft','ArrowUp','KeyZ']:[]},
  {name:'jump-land',seed:'run',legacy:true,frames:100,inputs:f=>f<2?['KeyX']:f<18?['ArrowUp','ArrowRight','KeyZ']:f<30?['ArrowDown','ArrowRight','KeyZ']:[]},
  {name:'water-dive-aim',seed:'water',legacy:true,frames:90,inputs:f=>f<20?['ArrowDown']:f<50?['ArrowUp','KeyZ']:['ArrowLeft']},
  {name:'death-left',seed:'deathleft',frames:45,inputs:()=>[]},
  {name:'death-right',seed:'deathright',frames:45,inputs:()=>[]},
  {name:'enemy-hit',seed:'enemy5code39routine6',frames:35,inputs:()=>[]}
  ,{name:'water-entry-scroll',seed:'run',legacy:true,frames:190,inputs:f=>f>=60&&f<62?['ArrowLeft','KeyX']:['ArrowLeft']}
  ,{name:'bridge-scroll',seed:'water',legacy:true,frames:1040,inputs:()=>['ArrowRight','KeyZ']}
  ,{name:'water-exit',seed:'waterexit',frames:100,inputs:f=>f<2?['ArrowRight','KeyX']:['ArrowRight','KeyZ']}
  ,{name:'ground-fire',seed:'run',legacy:true,frames:45,inputs:()=>['KeyZ']}
  ,{name:'left-fire',seed:'run',legacy:true,frames:45,inputs:()=>['ArrowLeft','KeyZ']}
  ,{name:'diagonal-fire',seed:'run',legacy:true,frames:45,inputs:()=>['ArrowRight','ArrowUp','KeyZ']}
  ,{name:'left-diagonal-fire',seed:'run',legacy:true,frames:45,inputs:()=>['ArrowLeft','ArrowUp','KeyZ']}
  ,{name:'water-death',seed:'turret',legacy:true,frames:300,inputs:()=>['ArrowLeft']}
 ];
 for(const script of scripts){
  await restore(script.seed,script.legacy);const sequence={name:script.name,frames:[]};
  for(let f=0;f<script.frames;f++){
   const held=new Set(script.inputs(f));for(const key of Object.keys(bindings))setKey(key,held.has(key));const before=nes.cpu.mem.slice(0,2048),beforeMuzzle=actors.muzzle(nes);tick();paint();
   const m=nes.cpu.mem,births=[];for(let slot=0;slot<10;slot++)if(m[0x438+slot]&&!before[0x438+slot])births.push({slot,aim:m[0x428+slot],x:m[0x3c8+slot],y:m[0x3b8+slot],prediction:actors.muzzle(nes)});
   const line=surface.waterLine(m[0x334],m[0x31a]+17);
   sequence.frames.push({frame:f,player:structuredClone(actors.lastDraw),enemies:structuredClone(actors.enemiesDrawn),water:m[0xb2],state:m[0x90],position:[m[0x334],m[0x31a]],camera:{...camera},waterLine:line,births});
   if(f%3===0)await capture(script.name+'-'+String(f).padStart(3,'0'));
  }
  report.sequences.push(sequence);
 }
 const ground=report.sequences[0].frames.map(f=>f.player).filter(p=>p.visible&&p.grounded&&p.label!=='prone');
 check('continuous-foot-baseline',new Set(ground.map(p=>p.feet)).size===1,[...new Set(ground.map(p=>p.feet))]);
 check('continuous-run-cycle',new Set(ground.filter(p=>p.label==='run').map(p=>p.index)).size===12);
 check('jump-landing-observed',report.sequences[1].frames.some(f=>f.player.label==='air-aim')&&report.sequences[1].frames.some(f=>f.frame>35&&f.player.grounded));
 const births=report.sequences.filter(s=>s.name.endsWith('fire')).flatMap(s=>s.frames.flatMap(f=>f.births));
 check('first-bullets-match-gun-anchor',births.length>=4&&births.every(b=>Math.abs(b.x-b.prediction.x)<=1&&Math.abs(b.y-b.prediction.y)<=1),births);
 check('articulated-player',ground.every(p=>p.articulated));
 const entry=report.sequences.find(s=>s.name==='water-entry-scroll').frames;
 check('entry-before-water-flag-observed',entry.some(f=>!f.water&&f.state===1&&f.waterLine!==null),entry.filter(f=>!f.water&&f.state===1&&f.waterLine!==null).map(f=>f.frame));
 check('water-entry-observed',entry.some(f=>f.water));
 check('scroll-observed',report.sequences.find(s=>s.name==='bridge-scroll').frames.some(f=>f.camera.x>256));
 check('water-death-observed',report.sequences.find(s=>s.name==='water-death').frames.some(f=>f.state===2&&f.position[1]>=198));
 // A real framebuffer check of the isolated player layer catches unclipped
 // rig parts in pre-water, submerged, exit and death poses.
 const layer=document.createElement('canvas');layer.width=1024;layer.height=960;const lx=layer.getContext('2d',{willReadFrequently:true});
 for(const name of ['waterup','submerged','waterexit','deathleft']){await restore(name);lx.clearRect(0,0,1024,960);lx.save();const line=surface.clipActor(lx,nes.cpu.mem[0x334],nes.cpu.mem[0x31a]+17);actors.player(lx,nes,()=>{},frame,false,clock);lx.restore();if(line!==null){const data=lx.getImageData(0,Math.ceil(line*4),1024,960-Math.ceil(line*4)).data;check('water-mask-'+name,!data.some((v,i)=>i%4===3&&v>0),{line})}}
 // These RAM bytes only select presentation on the mock CPU, never a live core.
 // Verify every supported turret destruction routine releases its HD overlay.
 const mem=new Uint8Array(2048);mem[0x30]=0;mem[0x33e]=128;mem[0x324]=128;
 for(const type of [4,7])for(const routine of [6,7,8,9,10]){mem[0x528]=type;mem[0x4b8]=routine;actors.turrets(ctx,{cpu:{mem}});check(`destroyed-turret-${type}-${routine}`,actors.turretsDrawn.length===0)}
 report.passed=report.checks.every(c=>c.passed);releaseKeys();menu(true);return report;
};
