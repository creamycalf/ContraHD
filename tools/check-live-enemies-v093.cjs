'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const Live=require('../pc-app/live-enemies-v093.js'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v093');fs.mkdirSync(Q,{recursive:true});const rom=fs.readFileSync(path.join(R,'private/local-game.nes'));
function make(seed){const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);if(seed)ContraJP.restoreState(n,seed);return n;}
const report={scope:'Live enemy projectile execution; native-width route parity, not full widened enemy AI or campaign acceptance.',stages:[],deliveryReady:false};
for(const stage of (process.env.CONTRA_ENEMY_STAGES||'1,2,3,4,5,6,7,8').split(',').filter(Boolean).map(Number)){
 const seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`))),route=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`))),n=make(seed),live=new Live(n,()=>({origin:{x:0,y:0},view:{x:0,y:0,width:256,height:240},terrain:()=>0}));
 for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
 const differences=[];for(let i=0;i<65536;i++)if(n.cpu.mem[i]!==route.state.cpu.mem[i]&&differences.length<12)differences.push({address:i.toString(16),actual:n.cpu.mem[i],expected:route.state.cpu.mem[i]});const row={stage,frames:route.inputs.length,calls:live.stats.calls,differences};report.stages.push(row);console.log(JSON.stringify(row));assert.equal(differences.length,0);
}
function fixture(x,playerX=40){const n=make();n.mmap.load8kRomBank(0,0x8000);n.mmap.load8kRomBank(1,0xa000);const m=n.cpu.mem;m.fill(0,0,2048);m[0x4b8]=2;m[0x528]=1;m[0x598]=128;m[0x5a8]=1;m[0x30a]=30;m[0x33e]=x&255;m[0x324]=120;m[0x508]=4;m[0x38]=0;m[0x39]=1;m[0x334]=playerX;m[0x31a]=120;m[0x300]=1;m[0x90]=1;return n;}
function run(n,live){const c=n.cpu,m=c.mem;c.irqRequested=false;c.REG_X=0;c.REG_SP=0x1ff;m[0x83]=0;m[4]=m[0x4b8]*2;c.REG_PC=0xe556;let count=0;while(c.REG_PC!==0xe585){assert.ok(++count<50000);c.emulate();}live.before();}
let origin={x:0,y:0};const env=()=>({origin,view:{x:0,y:0,width:426.75,height:240},terrain:()=>0}),n=fixture(248),live=new Live(n,env);
for(let f=0;f<12;f++)run(n,live);assert.ok(live.slots.get(0).x>255);assert.equal(n.cpu.mem[0x30a],0);assert.equal(n.cpu.mem[0x4b8],2);assert.equal(n.cpu.mem[0x334],40);assert.equal(n.cpu.mem[0x38],0);assert.equal(n.cpu.mem[0x39],1);
const at=live.slots.get(0).x;origin={x:100,y:0};run(n,live);assert.equal(live.slots.get(0).x,at+4);assert.ok(n.cpu.mem[0x30a]);
const state=JSON.parse(JSON.stringify(n.toJSON())),copy=make(state),resumed=new Live(copy,env);resumed.restore(state.wideEnemies093);run(n,live);run(copy,resumed);assert.deepEqual(n.cpu.mem,copy.cpu.mem);assert.deepEqual(live.snapshot(),resumed.snapshot());
origin={x:0,y:0};let frames=0;while(n.cpu.mem[0x4b8]&&frames++<100)run(n,live);assert.equal(n.cpu.mem[0x4b8],0);assert.equal(live.slots.size,0);
const hit=fixture(120,124),hitLive=new Live(hit,env);hit.cpu.mem[0x588]=1;run(hit,hitLive);assert.equal(hit.cpu.mem[0xb4],1);assert.equal(hit.cpu.mem[0x4b8],0);
const far=fixture(400,144),farLive=new Live(far,env);far.cpu.mem[0x588]=1;farLive.stage=0;farLive.slots.set(0,{slot:0,x:400,y:120,sprite:30,attr:1,detached:true});run(far,farLive);assert.equal(far.cpu.mem[0xb4],0);assert.equal(far.cpu.mem[0x90],1);assert.equal(far.cpu.mem[0x334],144);
const edge=fixture(254),em=edge.cpu.mem;em[0x528]=5;em[0x578]=2;em[0x588]=1;em[0x598]=0;em[0x388]=1;em[0x438]=1;em[0x368]=0;em[0x3c8]=2;em[0x3b8]=120;
edge.liveProjectiles092={slots:new Map([[0,{slot:0,x:258,y:120,sprite:30,detached:true}]])};const edgeLive=new Live(edge,env),ec=edge.cpu;ec.irqRequested=false;ec.REG_X=0;ec.REG_SP=0x1ff;em[0x83]=0;ec.push(0x7e);ec.push(0xff);ec.REG_PC=0xe275;let guard=0;while(ec.REG_PC!==0x7eff){assert.ok(++guard<50000);ec.emulate();}edgeLive.before();assert.equal(em[0x578],1);assert.equal(em[0x438],2);assert.equal(em[0x418],6);assert.equal(em[0x33e],254);assert.equal(em[0x3c8],2);assert.equal(em[0x368],0);assert.equal(edgeLive.stats.worldHits,1);
function collision(n,live,prepare=true){const c=n.cpu,m=c.mem;if(prepare){c.irqRequested=false;c.REG_X=0;c.REG_SP=0x1ff;m[0x83]=0;c.push(0x7e);c.push(0xff);c.REG_PC=0xe275;}let count=0;while(c.REG_PC!==0x7eff){assert.ok(++count<50000);c.emulate();}live.before();}
for(let type=1;type<=5;type++){
 const target=fixture(254),base=fixture(128),tm=target.cpu.mem,bm=base.cpu.mem;
 for(const a of [tm,bm]){a[0x528]=5;a[0x578]=1;a[0x588]=0x11;a[0x598]=0;a[0x388]=type;a[0x438]=1;a[0x3b8]=120;}
 tm[0x368]=0;tm[0x3c8]=2;bm[0x368]=30;bm[0x3c8]=132;
 target.liveProjectiles092={slots:new Map([[0,{slot:0,x:258,y:120,sprite:30,detached:true}]])};const a=new Live(target,env),b=new Live(base,()=>({...env(),view:{x:0,y:0,width:256,height:240}}));
 collision(target,a);collision(base,b);assert.equal(tm[0x578],0);
 for(let i=0x18;i<2048;i++)if((i<0x100||i>=0x200)&&![0x33e,0x3c8,0x368].includes(i))assert.equal(tm[i],bm[i],`kill/score type ${type} $${i.toString(16)}`);
}
// Save while the collision routine has both coordinate sets projected.
em[0x578]=2;em[0x438]=1;ec.irqRequested=false;ec.REG_X=0;ec.REG_SP=0x1ff;ec.push(0x7e);ec.push(0xff);ec.REG_PC=0xe275;for(let i=0;i<5;i++)ec.emulate();assert.ok(edgeLive.combat);
const combatSave=JSON.parse(JSON.stringify(edge.toJSON())),combatCopy=make(combatSave);combatCopy.liveProjectiles092=edge.liveProjectiles092;const combatRestored=new Live(combatCopy,env);combatRestored.restore(combatSave.wideEnemies093);collision(edge,edgeLive,false);collision(combatCopy,combatRestored,false);assert.deepEqual(combatCopy.cpu.mem,edge.cpu.mem);assert.deepEqual(combatRestored.snapshot(),edgeLive.snapshot());
report.world={cross255:true,nativeSlotReserved:true,farPlayerNotAliased:true,nativePlayerDamage:true,wideShotNativeEnemyDamage:true,fiveWeaponNativeKillAndScoreParity:true,pendingCollisionRestore:true,cameraReentry:true,restoreContinues:true,wideRetirement:true};report.passed=true;fs.writeFileSync(path.join(Q,'enemy-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report.world));
