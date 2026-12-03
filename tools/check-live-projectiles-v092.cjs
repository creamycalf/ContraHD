'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const Live=require('../pc-app/live-projectiles-v092.js'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v092');fs.mkdirSync(Q,{recursive:true});const rom=fs.readFileSync(path.join(R,'private/local-game.nes'));
const make=()=>{const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);return n;};
const report={scope:'Live CPU projectile ownership; native-width route parity and widened lifetime. Not full widescreen campaign acceptance.',stages:[],deliveryReady:false};
for(const stage of (process.env.CONTRA_LIVE_STAGES||'1,2,3,4,5,6,7,8').split(',').map(Number)){
 const seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`))),route=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`))),n=make();ContraJP.restoreState(n,seed);
 const live=new Live(n,()=>({origin:{x:0,y:0},view:{x:0,y:0,width:256,height:240},terrain:()=>0}));
 for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
 const differences=[];for(let i=0;i<65536;i++)if(n.cpu.mem[i]!==route.state.cpu.mem[i]&&differences.length<12)differences.push({address:i.toString(16),actual:n.cpu.mem[i],expected:route.state.cpu.mem[i]});
 const row={stage,frames:route.inputs.length,calls:live.stats.calls,differences};report.stages.push(row);console.log(JSON.stringify(row));assert.equal(differences.length,0);
}
const n=make();n.mmap.load8kRomBank(12,0x8000);n.mmap.load8kRomBank(13,0xa000);const m=n.cpu.mem;m.fill(0,0,2048);m[0x388]=1;m[0x438]=1;m[0x3c8]=248;m[0x3b8]=120;m[0x408]=4;m[0x368]=30;
let origin={x:0,y:0};const env=()=>({origin,view:{x:0,y:0,width:426.75,height:240},terrain:()=>0}),live=new Live(n,env);
function step(){const c=n.cpu;c.irqRequested=false;c.cyclesToHalt=0;m[0x10]=0;m[0x11]=m[0x448];c.REG_X=0;c.REG_Y=0;c.REG_ACC=0;c.REG_SP=0x1ff;c.push(0x7e);c.push(0xff);c.REG_PC=0x859a;let steps=0;while(c.REG_PC!==0x7eff){assert.ok(++steps<10000,`PC ${c.REG_PC.toString(16)} SP ${c.REG_SP.toString(16)}`);c.emulate();}live.before();}
step();step();assert.equal(live.slots.get(0).x,256);assert.ok(m[0x388]);assert.equal(m[0x368],0);
for(let i=0;i<10;i++)step();assert.equal(live.slots.get(0).x,296);assert.ok(m[0x388]);
const saved=JSON.parse(JSON.stringify(n.toJSON()));const resumed=make();ContraJP.restoreState(resumed,saved);const copy=new Live(resumed,env);copy.restore(saved.wideProjectiles092);assert.deepEqual(copy.snapshot(),live.snapshot());
const bad=structuredClone(saved.wideProjectiles092);bad.slots[0].x=null;assert.throws(()=>copy.restore(bad));assert.deepEqual(copy.snapshot(),live.snapshot());
origin={x:100,y:0};step();assert.equal(live.slots.get(0).x,300);assert.equal(m[0x3c8],200);assert.ok(m[0x368]);
origin={x:0,y:0};let count=0;while(m[0x388]&&count++<50)step();assert.equal(m[0x388],0);assert.equal(live.slots.size,0);
report.world={cross255:true,slotReserved:true,wrappedSpriteSuppressed:true,cameraReentry:true,snapshotRoundTrip:true,invalidRestoreAtomic:true,wideRetirement:true,stats:live.stats};report.passed=true;fs.writeFileSync(path.join(Q,'live-projectile-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report.world));
