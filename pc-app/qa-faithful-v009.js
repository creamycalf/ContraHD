/* Same-frame visual baseline checks. No independently synthesized animation. */
window.runFaithfulVerification=async()=>{
 await window.pcReady;await audio.init();verifying=true;paused=true;booting=false;
 const manifest=await fetch('/qa-fixture-v007/manifest.json').then(r=>r.json());
 const report={version:'0.9.0',checks:[],cases:[],sequences:[],acceptedRedrawTiles:renderer.samples,fullHDComplete:false};
 const check=(name,passed,details)=>report.checks.push({name,passed:!!passed,details});
 const snapshot=()=>Array.from(nes.cpu.mem.slice(0,2048));
 async function restore(name,legacy=false){releaseKeys();createCore();const response=await fetch(`/qa-fixture${legacy?'':'-v007'}/${name}.json`);if(!response.ok)throw Error('Missing '+name);ContraJP.restoreState(nes,await response.json());started=true;practice=true;actors.reset();for(let b=0;b<8;b++)nes.buttonUp(1,b);frame=0;lastLevel=-1;camera={x:0,y:0};updateLevel();menu(false);paused=true;showHD=true;effects=true;materials=true;clock=0;tick()}
 const capture=name=>desktop.frame('v009-'+name,screen.toDataURL('image/png'));
 for(const record of manifest.records){
  await restore(record.name);const p=ContraJP.getPlayer(nes.ppu),before=snapshot();paint();
  check(record.name+'-native-animation',actors.hiddenEntities(nes,true).has(0)===Boolean(actors.resolve(nes,p))&&JSON.stringify(p?.parts)===JSON.stringify(actors.lastDraw.parts));
  check(record.name+'-presentation-only',before.every((v,i)=>nes.cpu.mem[i]===v));
  const hidden=actors.hiddenEntities(nes,true);check(record.name+'-no-missing-enemies',[...hidden].filter(e=>e>=10).every(e=>actors.enemiesDrawn.some(d=>d.slot===e-10&&d.label==='source-pose-hd')));
  report.cases.push({name:record.name,player:actors.lastDraw,enemies:actors.enemiesDrawn});
  if(['idle','jump','jumpdiag','jumpdown','prone','water','deathleft','deathright','enemy5code59routine3','enemy6code67routine3','enemy6code68routine2'].includes(record.name))await capture(record.name);
 }
 const scripts=[
  {name:'jump-fire',seed:'run',legacy:true,count:110,input:f=>f<2?['KeyX','ArrowRight','KeyZ']:f<25?['ArrowUp','ArrowRight','KeyZ']:['KeyZ']},
  {name:'jump-down-fire',seed:'run',legacy:true,count:100,input:f=>f<2?['KeyX','ArrowRight']:f<30?['ArrowDown','ArrowRight','KeyZ']:[]},
  {name:'scroll',seed:'water',legacy:true,count:800,input:()=>['ArrowRight','KeyZ']},
  {name:'water',seed:'water',legacy:true,count:90,input:f=>f<30?['ArrowDown']:f<60?['ArrowUp','KeyZ']:['ArrowLeft']}
 ];
 for(const script of scripts){await restore(script.seed,script.legacy);let exact=0,hdFrames=0;const poses=new Set();for(let f=0;f<script.count;f++){const held=new Set(script.input(f));for(const key of Object.keys(bindings))setKey(key,held.has(key));tick();const p=ContraJP.getPlayer(nes.ppu);if(actors.hiddenEntities(nes,true).has(0)===Boolean(actors.resolve(nes,p))&&JSON.stringify(p?.parts)===JSON.stringify(actors.lastDraw.parts))exact++;if(actors.lastDraw.label==='source-pose-hd')hdFrames++;if(p)poses.add(JSON.stringify(p.parts.map(s=>[s.tile,s.attr,s.x-p.x,s.y-p.y]).sort()));if(script.name==='jump-fire'&&f%4===0&&f<40)await capture('roll-fire-'+String(f).padStart(3,'0'));if(script.name==='scroll'&&f%200===0)await capture('scroll-'+f)}report.sequences.push({name:script.name,frames:script.count,originalPoseSelections:exact,hdFrames,distinctOriginalPoses:poses.size});check(script.name+'-all-original-frames',exact===script.count)}
 await restore('run',true);effects=false;paint();const a=ctx.getImageData(0,0,1024,960).data.slice();clock=7;paint();const b=ctx.getImageData(0,0,1024,960).data;check('effects-off-static',a.every((v,i)=>v===b[i]));effects=true;paint();const c=ctx.getImageData(0,0,1024,960).data;check('environment-dynamics',a.some((v,i)=>v!==c[i]));
 const before=snapshot();materials=false;showHD=false;paint();check('original-mode-ram',before.every((v,i)=>nes.cpu.mem[i]===v));await capture('original');materials=true;showHD=true;effects=true;paint();await capture('faithful-preview');
 check('original-redraw-tiles-present',renderer.samples.length>10,renderer.samples.length);
 report.passed=report.checks.every(c=>c.passed);return report;
};
