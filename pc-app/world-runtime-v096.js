(()=>{
 window.worldComposite096=true;const create=createCore,restore=ContraJP.restoreState;
 createCore=function(...args){const result=create(...args);nes.worldDisplay096=new WorldDisplay096(nes);return result;};
 ContraJP.restoreState=function(core,state){const display=core.worldDisplay096;if(display){const current=display.snapshot();display.restore(state.wideDisplay096);display.restore(current);}const result=restore(core,state);if(display)display.restore(state.wideDisplay096);return result;};
 const previous=paint;paint=function(){const result=previous();window.drawWorldActors094();window.drawWorldEnemies093();window.drawWorldShots092();return result;};
})();
