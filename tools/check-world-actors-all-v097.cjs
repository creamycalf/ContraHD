'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const Actors=require('../pc-app/world-actors-v094.js'),Enemy=require('../pc-app/live-enemies-v093.js'),Kernel=require('../pc-app/native-enemy-v090.js'),Tiles=require('../pc-app/world-tiles-v095.js'),TileKernel=require('../pc-app/native-tiles-v095.js');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v097');fs.mkdirSync(Q,{recursive:true});const rom=fs.readFileSync(path.join(R,'private/local-game.nes')),kernel=new Kernel(jsnes,rom,ContraJP.loadJapan),tileKernel=new TileKernel(jsnes,rom,ContraJP.loadJapan);
function make(state){const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);if(state)ContraJP.restoreState(n,state);return n;}
const wide=process.env.CONTRA_AI_VIEW==='wide';
const report={wide,scope:'Native entry snapshots with recentered live-CPU execution. Native viewport isolates coordinate recentering from authorized wide-edge changes. Diagnostic coverage, not campaign completion.',stages:[],cases:[]};
for(const stage of (process.env.CONTRA_ACTOR_STAGES||'1,5,6,7,8').split(',').map(Number)){
 const seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`))),route=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`))),n=make(seed),fixtures=new Map(),emulate=n.cpu.emulate.bind(n.cpu);
 n.cpu.emulate=function(){const slot=this.REG_X,type=this.mem[0x528+slot],routine=this.mem[0x4b8+slot],key=type+'/'+routine;if(this.REG_PC===0xe556&&routine&&type!==1&&!fixtures.has(key))fixtures.set(key,{state:n.toJSON(),slot,type,routine});return emulate();};
 for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
 report.stages.push({stage,frames:route.inputs.length,fixtures:fixtures.size});
 for(const fixture of fixtures.values()){
  if(process.env.CONTRA_ACTOR_ROUTINES&&!process.env.CONTRA_ACTOR_ROUTINES.split(',').map(Number).includes(fixture.routine))continue;
  if(process.env.CONTRA_ACTOR_TYPES&&!process.env.CONTRA_ACTOR_TYPES.split(",").map(Number).includes(fixture.type))continue;
  const copy=make(fixture.state),c=copy.cpu,m=c.mem,slot=fixture.slot,expected=kernel.execute(c,slot,{includeCombat:true}),source=Array.from(m),originX=m[0x64]*256+m[0x65];
  const terrain=(wx,y)=>{if(y<0||y>=224)return 0;const x=wx-originX;let sy=y+source[0xfc];if(sy>=240)sy+=16;const sx=x+source[0xfd],table=(source[0xff]&1)^(sx>=256?1:0),o=((sy&255)>>2&60)|((sx&255)>>6)|table*64,shift=6-(((sx&255)>>4&3)*2);return source[0x680+o]>>shift&3;};
  const env=()=>({origin:{x:originX,y:0},view:{kind:'horizontal',x:wide?originX-272:originX,y:0,width:wide?800:256,height:240},terrain}),model={terrain:(s,x,y)=>terrain(x,y),setTerrain(){}};
  copy.liveEnemies093=new Enemy(copy,env);copy.worldActors094=new Actors(copy,env);copy.worldTiles095=new Tiles(copy,tileKernel,model,env);copy.worldActors094.supported=()=>true;
  const edgeChecks=[];const actors=copy.worldActors094,originalBefore=actors.before.bind(actors);actors.before=function(){const t=this.pending,pc=c.REG_PC+1;if(t?.virtual&&edgeChecks.length<24){const immediate=m[pc]===0xc9&&(m[pc-3]===0xbd&&c.REG_X===t.p.slot||m[pc-3]===0xb9&&c.REG_Y===t.p.slot)&&m[pc-2]===0x3e&&m[pc-1]===3;if(immediate||pc===0x84ab){const v=immediate?m[pc+1]:c.REG_ACC;edgeChecks.push({pc:pc.toString(16),kind:immediate?'x-immediate-compare':'shared-trigger',nativeOperand:v,actorWorldX:t.ox+m[0x33e+t.p.slot],nativeThreshold:t.origin.x+v,fixedGun:pc===0x84ab&&[4,7].includes(m[0x528+t.p.slot])&&m[0x4b8+t.p.slot]===2,wideThreshold:v===128?t.view.x+t.view.width/2:v<128?t.view.x+v:t.view.x+t.view.width-(256-v),view:{x:t.view.x,width:t.view.width}});}}if(!this.pending&&c.REG_PC===0xe556)return this.beginActor(env(),slot);return originalBefore();};const p=actors.adopt(slot,originX+m[0x33e+slot],m[0x324+slot]);p.detached=true;
  c.irqRequested=false;let steps=0,error=null;try{while(c.REG_PC!==0xe585){assert.ok(++steps<50000);c.emulate();}actors.before();}catch(e){error=e.message;}
  const differences=[];for(let i=0x18;i<0x680;i++)if((i<0x100||i>=0x200)&&![0x21,0xf3,0xf7].includes(i)&&m[i]!==expected.memory[i]&&!(i===0x33e+slot&&!m[0x4b8+slot]&&!expected.memory[0x4b8+slot])&&differences.length<16)differences.push({address:i.toString(16),actual:m[i],expected:expected.memory[i]});
  if(process.env.CONTRA_ACTOR_TRACE===fixture.type+'/'+fixture.routine){fs.writeFileSync(path.join(Q,`trace-${stage}-${fixture.type}-${fixture.routine}.json`),JSON.stringify({state:fixture.state,actor:p,pending:actors.pending},null,2));}
  const row={stage,origin:env().origin,view:env().view,type:fixture.type,routine:fixture.routine,x:source[0x33e+slot],steps,error,differences,edgeChecks,ownership:[...actors.slots.values()].map(p=>({slot:p.slot,type:p.type,x:p.x,y:p.y,sprite:p.sprite,detached:p.detached,projectedX:m[0x33e+p.slot],projectedSprite:m[0x30a+p.slot]}))};report.cases.push(row);if(error||differences.length)console.log(JSON.stringify(row));
 }
 console.log(JSON.stringify(report.stages[report.stages.length-1]));
 fs.writeFileSync(path.join(Q,'actor-diagnostic.json'),JSON.stringify(report,null,2));
}
report.passed=report.cases.length>0&&report.cases.every(c=>!c.error&&c.differences.length===0);fs.writeFileSync(path.join(Q,'actor-diagnostic.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({cases:report.cases.length,failures:report.cases.filter(c=>c.error||c.differences.length).length,passed:report.passed}));

process.exitCode=report.passed?0:1;
