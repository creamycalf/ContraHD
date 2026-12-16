'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const Tiles=require('../pc-app/world-tiles-v095.js'),Kernel=require('../pc-app/native-tiles-v095.js'),World=require('../pc-app/world-space-v088.js'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v097');fs.mkdirSync(Q,{recursive:true});
const rom=fs.readFileSync(path.join(R,'private/local-game.nes')),kernel=new Kernel(jsnes,rom,ContraJP.loadJapan),campaign=JSON.parse(fs.readFileSync(path.join(R,'art/v018-worlds/campaign.json'))),records=JSON.parse(fs.readFileSync(path.join(R,'art/v018-worlds/source-topology.json')));
function make(seed){const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,seed);return n;}
const report={geometry:{cases:0,failures:[]},routes:[]},seed=JSON.parse(fs.readFileSync(path.join(R,'video/eight-speedrun-v074/source/clear1-seed.json')));
for(const camera of [0,9,256,272,511])for(const x of [32,64,160])for(const y of [32,128,192])for(const [left,right]of [[0,0],[5,10],[15,3]]){
 const n=make(seed),c=n.cpu,m=c.mem,model=new World(campaign,records),env=()=>({origin:{x:camera,y:0},view:{kind:'horizontal',width:427}});m[0xfd]=camera&255;m[0xff]=(m[0xff]&~1)|(camera>>8&1);m[0xfc]=224;m[0x21]=0;m[0x10]=0;c.REG_ACC=x;c.REG_Y=y;
 const native=kernel.execute(c,0xf9e4);c.REG_ACC=128;c.REG_Y=y;const shadow=kernel.execute(c,0xf9e4,{worldOffset:camera+x-128});
 for(let i=0;i<2048;i++)m[i]=native.memory[i];m.fill(255,0x680,0x700);c.REG_ACC=left;c.REG_Y=right;const expected=kernel.execute(c,0xe98c);
 const service=new Tiles(n,kernel,model,env);service.collisionChanges(0,shadow.memory[0x12]|shadow.memory[0x13]<<8,camera+x,left,right,0);
 const diff=[];for(let i=0x680;i<0x700;i++)if(m[i]!==expected.memory[i])diff.push(i.toString(16));if(diff.length)report.geometry.failures.push({camera,x,y,left,right,diff});report.geometry.cases++;
}
for(const stage of (process.env.CONTRA_TILE_STAGES||'1,2,3,4,5,6,7,8').split(',').map(Number)){
 const route=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`))),n=make(JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`)))),model=new World(campaign,records),env=()=>{const m=n.cpu.mem,s=m[0x30];return model.stages[s]?.kind==='horizontal'&&m[0x18]===5&&m[0x2c]===4?{origin:{x:m[0x64]*256+m[0x65],y:0},view:{kind:'horizontal',width:256}}:null;};
 n.worldTiles095=new Tiles(n,kernel,model,env);for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
 const diff=[];for(let i=0;i<65536;i++)if(n.cpu.mem[i]!==route.state.cpu.mem[i]&&diff.length<20)diff.push({address:i.toString(16),actual:n.cpu.mem[i],expected:route.state.cpu.mem[i]});const row={stage,frames:route.inputs.length,differences:diff,tiles:n.worldTiles095.stats};report.routes.push(row);console.log(JSON.stringify(row));fs.writeFileSync(path.join(Q,'tile-report.json'),JSON.stringify(report,null,2));
}
report.passed=!report.geometry.failures.length&&report.routes.every(r=>!r.differences.length);fs.writeFileSync(path.join(Q,'tile-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({geometry:report.geometry.cases,geometryFailures:report.geometry.failures.length,passed:report.passed}));assert.ok(report.passed);
