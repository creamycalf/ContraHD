(()=>{
 const create=createCore,restore=ContraJP.restoreState,background=new WorldBackground095();
 const init=SceneRenderer088.prototype.init;SceneRenderer088.prototype.init=async function(){await init.call(this);background.prime(this);};
 createCore=function(...args){
  const result=create(...args),core=nes,base=core.worldActors094.context;
  const context=()=>{const env=base();if(!env)return null;const stage=core.cpu.mem[0x30],view=env.view;return {...env,view,terrain:(x,y)=>y<0||y>=224?0:renderer.wideWorld.terrain(stage,x,y)??0};};
  core.liveProjectiles092.context=context;core.liveEnemies093.context=()=>core.worldActors094.pending?.virtual?null:context();core.worldActors094.context=context;core.worldSpawn094.context=context;
  core.worldTiles095=new WorldTiles095(core,new NativeTiles095(jsnes,rom,ContraJP.loadJapan),renderer.wideWorld,context);return result;
 };
 ContraJP.restoreState=function(core,state){const tiles=core.worldTiles095;if(tiles){const current=tiles.snapshot();tiles.restore(state.wideTiles095);tiles.restore(current);}const result=restore(core,state);if(tiles)tiles.restore(state.wideTiles095);return result;};
 window.beforeWorldOverlay095=function(){const out=$('wide-screen');if(nes?.worldTiles095&&out&&!out.hidden&&gameplayPresentationActive()&&window.wideAudit083?.branch==='horizontal-scene'){const origin=renderer.getOrigin(renderer.worldStages[level],nes.ppu),view=renderer.wideWorld.viewport(level,origin,out.width/960);window.worldBackgroundAudit095=background.draw(out.getContext('2d'),renderer,nes,view,origin);}};
})();
