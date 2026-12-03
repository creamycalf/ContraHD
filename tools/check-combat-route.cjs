'use strict';
// Controller replay only. Never patch gameplay RAM to make a route pass.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const Projectile=require('../pc-app/live-projectiles-v092.js'),Enemy=require('../pc-app/live-enemies-v093.js'),Actors=require('../pc-app/world-actors-v094.js'),Spawn=require('../pc-app/world-spawn-v094.js'),World=require('../pc-app/world-space-v088.js'),Tiles=require('../pc-app/world-tiles-v095.js'),Kernel=require('../pc-app/native-tiles-v095.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-current/combat-routes');fs.mkdirSync(out,{recursive:true});
const read=p=>JSON.parse(fs.readFileSync(path.join(root,p))),rom=fs.readFileSync(path.join(root,'private/local-game.nes'));
const stages=(process.env.CONTRA_STAGES||'1').split(',').map(Number);assert.ok(stages.every(s=>[1,5,6,7,8].includes(s)));
const summary={scope:'Native and candidate controller replays from archived per-stage seeds; no gameplay RAM injection. Separate stage routes, not continuous campaign or two-player acceptance.',stages:[]};
for(const stage of stages){
 const seed=read(`video/eight-speedrun-v074/source/clear${stage}-seed.json`),route=read(`video/eight-speedrun-v074/source/clear${stage}.json`),rows=[];
 for(const mode of ['native','original','wide']){
  const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,seed);
  const world=new World(read('art/v018-worlds/campaign.json'),read('art/v018-worlds/source-topology.json'));
  const env=()=>{const m=n.cpu.mem,s=m[0x30];if(m[0x18]!==5||m[0x2c]!==4||world.stages[s]?.kind!=='horizontal')return null;const origin={x:m[0x64]*256+m[0x65],y:0};return {origin,view:mode==='wide'?world.viewport(s,origin):{...origin,width:256,height:240},worldWidth:world.stages[s].width,terrain:(x,y)=>y<0||y>=224?0:world.terrain(s,x,y)??0};};
  if(mode!=='native'){n.liveProjectiles092=new Projectile(n,env);n.liveEnemies093=new Enemy(n,env);n.worldActors094=new Actors(n,env);n.worldSpawn094=new Spawn(n,n.worldActors094,env);n.worldTiles095=new Tiles(n,new Kernel(jsnes,rom,ContraJP.loadJapan),world,env);}
  let frame=0,pass=null;const generations=new Uint32Array(16),firstShots=[],seen=new Set(),emulate=n.cpu.emulate.bind(n.cpu),write=n.cpu.write.bind(n.cpu);
  n.cpu.write=function(address,value){if(address>=0x4b8&&address<0x4c8&&value===1&&!this.mem[address])generations[address-0x4b8]++;if(pass&&address>=0x4b8&&address<0x4c8&&value===1&&!this.mem[address])pass.created.add(address-0x4b8);return write(address,value);};
  n.cpu.emulate=function(){const m=this.mem;
   if(this.REG_PC===0xe556&&[4,7].includes(m[0x528+this.REG_X])){const slot=this.REG_X,p=n.worldActors094?.slots.get(slot),origin=m[0x64]*256+m[0x65];pass={slot,type:m[0x528+slot],x:p?.x??origin+m[0x33e+slot],y:m[0x324+slot],generation:generations[slot],created:new Set()};}
   if(this.REG_PC===0xe585&&pass){const p=pass;pass=null;const bullets=[...p.created].filter(s=>m[0x4b8+s]&&m[0x528+s]===1),key=`${m[0x30]}:${p.slot}:${p.generation}`;if(bullets.length&&!seen.has(key)){seen.add(key);const origin=m[0x64]*256+m[0x65];firstShots.push({frame,stage:m[0x30]+1,type:p.type,x:p.x,y:p.y,nativeLocalX:p.x-origin,playerDistance:p.x-(origin+m[0x334]),bulletSlots:bullets});}}
   return emulate();
  };
  const trace=require('node:crypto').createHash('sha256');let crossed=false;for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);frame++;n.frame();trace.update(Buffer.from(n.cpu.mem));crossed ||= n.cpu.mem[0x30]===stage;}
  const m=n.cpu.mem,row={mode,frames:frame,completed:crossed,final:{stage:m[0x30]+1,routine:m[0x2c],mode:m[0x18],lives:m[0x32],over:m[0x38]},firstShots,early:n.worldSpawn094?.stats.early??0};rows.push(row);
  // A whole RAM digest also catches coordinate/slot changes in original mode.
  row.frameRAMSHA256=trace.digest('hex');row.ramSHA256=require('node:crypto').createHash('sha256').update(Buffer.from(m)).digest('hex');
  console.log(JSON.stringify({stage,...row,firstShots:row.firstShots.length}));
 }
 const [native,original,wide]=rows,result={stage,rows,originalPassed:native.completed&&original.completed&&native.frameRAMSHA256===original.frameRAMSHA256,widePassed:wide.completed&&wide.early>0,turretCoverage:{native:native.firstShots.length,wide:wide.firstShots.length,accepted:false,reason:'Recorded first real bullet creation; same-path distance and all turret coverage still require review.'}};
 summary.stages.push(result);fs.writeFileSync(path.join(out,`stage-${stage}.json`),JSON.stringify(result,null,2));
}
summary.passed=summary.stages.every(s=>s.originalPassed&&s.widePassed&&s.turretCoverage.accepted);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(summary,null,2));
console.log(JSON.stringify({passed:summary.passed,results:summary.stages.map(({stage,originalPassed,widePassed,turretCoverage})=>({stage,originalPassed,widePassed,turretCoverage}))}));process.exitCode=summary.passed?0:1;
