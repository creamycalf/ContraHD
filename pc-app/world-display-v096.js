/* Freeze source poses after the actual enemy pass, and present them only when
 * the ROM uploads OAM. No independent animation or display clock is created. */
(function(root){
 'use strict';
 const empty=()=>({stage:null,counter:null,actors:[],enemy:[],projectiles:[],selected:[]});
 class WorldDisplay096 {
  constructor(core){
   this.core=core;this.prepared=empty();this.displayed=empty();this.uploads=0;
   const c=core.cpu,emulate=c.emulate.bind(c),write=c.write.bind(c),self=this;
   c.emulate=function(){if(this.REG_PC===0xe588)self.prepare();return emulate();};
   c.write=function(address,value){if(address===0x4014&&value===2){self.displayed=self.prepared.stage===this.mem[0x30]?JSON.parse(JSON.stringify(self.prepared)):empty();self.uploads++;}return write(address,value);};
   const json=core.toJSON.bind(core);core.toJSON=()=>({...json(),wideDisplay096:self.snapshot()});
  }
  prepare(){const core=this.core,m=core.cpu.mem,copy=map=>[...(map?.values()||[])].map(p=>({...p}));this.prepared={stage:m[0x30],counter:m[0x1a],actors:copy(core.worldActors094?.slots),enemy:copy(core.liveEnemies093?.slots),projectiles:copy(core.liveProjectiles092?.slots),selected:[...(core.liveProjectiles092?.displaySlots||[])]};}
  snapshot(){return {format:'contra-world-display-v096',prepared:JSON.parse(JSON.stringify(this.prepared)),displayed:JSON.parse(JSON.stringify(this.displayed))};}
  restore(s){if(!s){this.prepared=empty();this.displayed=empty();return;}const integer=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max;if(s.format!=='contra-world-display-v096')throw Error('Invalid world display snapshot');for(const frame of [s.prepared,s.displayed]){if(!frame||frame.stage!==null&&!integer(frame.stage,7)||frame.counter!==null&&!integer(frame.counter,255)||!Array.isArray(frame.actors)||!Array.isArray(frame.enemy)||!Array.isArray(frame.projectiles)||!Array.isArray(frame.selected)||frame.actors.length>16||frame.enemy.length>16||frame.projectiles.length>16||frame.selected.length>8||frame.selected.some(v=>!integer(v,15))||new Set(frame.selected).size!==frame.selected.length)throw Error('Invalid world display frame');for(const list of [frame.actors,frame.enemy,frame.projectiles]){if(new Set(list.map(p=>p.slot)).size!==list.length)throw Error('Duplicate displayed slot');for(const p of list)if(!integer(p.slot,15)||![p.x,p.y].every(v=>Number.isFinite(v)&&Math.abs(v)<1e7)||![p.sprite,p.attr].every(v=>integer(v,255))||typeof p.detached!=='boolean')throw Error('Invalid displayed actor');}}this.prepared=JSON.parse(JSON.stringify(s.prepared));this.displayed=JSON.parse(JSON.stringify(s.displayed));}
 }
 root.WorldDisplay096=WorldDisplay096;if(typeof module!=='undefined')module.exports=WorldDisplay096;
})(globalThis);
