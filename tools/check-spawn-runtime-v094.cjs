'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const Projectile=require('../pc-app/live-projectiles-v092.js'),Enemy=require('../pc-app/live-enemies-v093.js'),Actors=require('../pc-app/world-actors-v094.js'),Spawn=require('../pc-app/world-spawn-v094.js'),World=require('../pc-app/world-space-v088.js'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v094');fs.mkdirSync(Q,{recursive:true});
const rom=fs.readFileSync(path.join(R,'private/local-game.nes')),campaign=JSON.parse(fs.readFileSync(path.join(R,'art/v018-worlds/campaign.json'))),records=JSON.parse(fs.readFileSync(path.join(R,'art/v018-worlds/source-topology.json'))),world=new World(campaign,records),seed=JSON.parse(fs.readFileSync(path.join(R,'video/eight-speedrun-v074/source/clear1-seed.json'))),route=JSON.parse(fs.readFileSync(path.join(R,'video/eight-speedrun-v074/source/clear1.json')));
const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,seed);
const env=()=>{const m=n.cpu.mem,stage=m[0x30];if(m[0x18]!==5||m[0x2c]!==4||world.stages[stage]?.kind!=='horizontal')return null;const origin={x:m[0x64]*256+m[0x65],y:0};return {origin,view:world.viewport(stage,origin),worldWidth:world.stages[stage].width,terrain:(x,y)=>world.terrain(stage,x,y)??0};};
n.liveProjectiles092=new Projectile(n,env);n.liveEnemies093=new Enemy(n,env);n.worldActors094=new Actors(n,env);n.worldSpawn094=new Spawn(n,n.worldActors094,env);
const events=[];let peak=0,frames=0;
for(const input of route.inputs.slice(0,1200)){
 for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();frames++;
 if(frames<12||frames%120===0)events.push({frame:frames,origin:env()?.origin,spawn:{...n.worldSpawn094.stats},actors:[...n.worldActors094.slots.values()].map(p=>({slot:p.slot,type:p.type,x:p.x,y:p.y,detached:p.detached})),enemyBullets:n.liveEnemies093.slots.size});
 peak=Math.max(peak,[...n.worldActors094.slots.values()].filter(p=>p.detached).length);
}
const report={scope:'Actual ROM loader and native controller replay; no enemy position/HP/type injection.',frames,events,peakWorldActors:peak,spawn:n.worldSpawn094.stats,actors:n.worldActors094.stats,enemy:n.liveEnemies093.stats,hitEvents:n.worldActors094.hitEvents};report.passed=report.spawn.early>0&&peak>0&&report.actors.virtual>0;fs.writeFileSync(path.join(Q,'spawn-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));assert.ok(report.passed);
