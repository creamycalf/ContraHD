(()=>{
 window.worldComposite096=true;const create=createCore,restore=ContraJP.restoreState;
 createCore=function(...args){const result=create(...args);nes.worldDisplay096=new WorldDisplay096(nes);directSteps149(nes);return result;};
 ContraJP.restoreState=function(core,state){const display=core.worldDisplay096;if(display){const current=display.snapshot();display.restore(state.wideDisplay096);display.restore(current);}const result=restore(core,state);if(display)display.restore(state.wideDisplay096);return result;};
 // The wide-world layers wrap every CPU instruction, yet they only act at a few
 // ROM addresses or while a call they opened is still running. Step the plain
 // CPU everywhere else; any address below or any open call takes the full chain.
 const watched149=new Uint8Array(65538);
 for(const pc of [0x84ab,0x859b,0x880c,0x8821,0xa97b,0xaa85,0xcc42,0xdfb8,0xdfbb,0xdfee,0xdff4,0xe10a,0xe276,0xe557,0xe586,0xe589,0xe989,0xe98b,0xe98c,0xeac3,0xec5b,0xf23e,0xf492,0xf4c4,0xf9e4,0xf9f7])watched149[pc]=1;
 function directSteps149(core){
  const c=core.cpu,chain=c.emulate,plain=Object.getPrototypeOf(c).emulate;
  const shots=core.liveProjectiles092,enemies=core.liveEnemies093,actors=core.worldActors094,spawn=core.worldSpawn094,tiles=core.worldTiles095;
  if(typeof plain!=='function'||!shots||!enemies||!actors||!spawn||!tiles)return;
  c.emulate=function(){
   const pc=this.REG_PC,shot=shots.pending;
   if(watched149[pc+1]||shot!==null&&(shot.virtual||pc===shot.returnPC)||enemies.pending!==null&&enemies.pending.virtual||enemies.combat!==null||actors.pending!==null||actors.fireAttempt!==null||spawn.generation!==null||spawn.pending!==null||tiles.nativeCall!==null)return chain.call(this);
   return plain.call(this);
  };
 }
 const previous=paint;paint=function(){const result=previous();window.drawWorldActors094();window.drawWorldEnemies093();window.drawWorldShots092();return result;};
})();
