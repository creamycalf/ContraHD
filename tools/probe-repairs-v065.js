window.probeRepairs065=async()=>{
 verifying=true;await pcReady;await campaignReady059;if(!await hdReady)throw Error('HD');await audio.init();
 const capture=async(n,c=screen)=>fetch('/capture-'+n,{method:'POST',body:c.toDataURL()}),report={points:[],ending:[]};
 await campaign059.start(4,'campaign','blue');paused=true;surface.update(nes);paint();report.entry5={player:ContraJP.getPlayer(nes.ppu),centerY:nes.cpu.mem[0x31a],tops:surface.tops[nes.cpu.mem[0x334]],codes:Array.from(surface.codes.filter((_,i)=>i%256===nes.cpu.mem[0x334]))};await capture('entry5');
 campaign059.active=false;
 for(const st of [5,7,8]){
  const route=await fetch('/verification-v035/source/stage-'+st+'-route.json').then(r=>r.json());
  for(const cp of route.checkpoints.filter((_,i)=>i%4===0)){
   const state=await fetch('/verification-v035/source/'+cp.file).then(r=>r.json());createCore();ContraJP.restoreState(nes,state);started=true;booting=false;paused=true;actors.reset();lastLevel=-1;frame=cp.f;clock=frame/60;nes.frame();updateLevel();surface.lastKey=null;paint();
   await capture('deep-'+st+'-'+cp.f);if(st===5){await capture('base-'+st+'-'+cp.f,renderer.captureBase());}
   report.points.push({st,f:cp.f,origin:renderer.wholeStats.origin,player:ContraJP.getPlayer(nes.ppu),centerY:nes.cpu.mem[0x31a],x:nes.cpu.mem[0x334],ground:surface.tops[nes.cpu.mem[0x334]],meta:renderer.wholeStats});
  }
 }
 for(const f of [0,180,360,540,720,900,1080,1260]){
  const state=await fetch('/verification-v048/state-ending-native-'+f+'.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,state);started=true;booting=false;paused=true;nes.frame();updateLevel();paint();
  const figures=[];for(let id=0;id<26;id++){const p=ContraJP.getEntity(nes.ppu,id);if(!p)continue;const resolved=actors.resolveEnemy(nes,p,id-10,[...actors.playerCampaign,...actors.basePlayerCampaign,...actors.campaign]);figures.push({id,p,code:nes.cpu.mem[0x300+id],resolved:resolved&&{index:resolved.index,source:resolved.source}});}
  report.ending.push({f,origin:ending048.helicopterOrigin(nes),figures});await capture('ending-'+f);await capture('ending-native-'+f,raw);
  if(f===360){const dump={palette:Array.from(nes.ppu.sprPalette),figures:figures.filter(v=>[10,11,12].includes(v.id)),tiles:nes.ppu.ptTile.map(t=>Array.from(t.pix))};await fetch('/progress',{method:'POST',body:JSON.stringify(dump)});}
 }
 return report;
};
