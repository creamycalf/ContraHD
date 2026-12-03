'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),vm=require('vm'),jsnes=require('../playtest/vendor/jsnes.js'),babel=require('./vendor/babel-standalone.cjs');require('../playtest/jp-core.js');
const Live=require('../pc-app/live-enemies-v093.js'),Kernel=require('../pc-app/native-enemy-v090.js'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v093'),O=path.join(R,'build-cache/enemy-v093-chrome61'),rom=fs.readFileSync(path.join(R,'private/local-game.nes'));fs.mkdirSync(O,{recursive:true});
let Mobile;for(const file of ['live-enemies-v093.js','live-world-v093.js']){const code=babel.transform(fs.readFileSync(path.join(R,'pc-app',file),'utf8'),{presets:[['env',{targets:{chrome:'61',safari:'15'},modules:false}]],sourceType:'script'}).code;fs.writeFileSync(path.join(O,file),code);if(file==='live-enemies-v093.js'){const ctx={module:{exports:{}}};vm.runInNewContext(code,ctx);Mobile=ctx.module.exports;}}
function make(){const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);n.mmap.load8kRomBank(0,0x8000);n.mmap.load8kRomBank(1,0xa000);n.cpu.mem.fill(0,0,2048);return n;}
function run(n,live,prepare=true){const c=n.cpu,m=c.mem;if(prepare){c.irqRequested=false;c.REG_X=0;c.REG_SP=0x1ff;m[0x83]=0;m[4]=m[0x4b8]*2;c.REG_PC=0xe556;}let steps=0;while(c.REG_PC!==0xe585){assert.ok(++steps<50000);c.emulate();}live.before();}
const kernel=new Kernel(jsnes,rom,ContraJP.loadJapan);let cases=0,paired=0;
for(const Class of [Live,Mobile])for(let subtype=0;subtype<6;subtype++)for(const vx of [-4,-1,0,1,4])for(const vy of [-1,0,1]){
 const n=make(),ref=make(),m=n.cpu.mem;m[0x4b8]=2;m[0x528]=1;m[0x598]=128;m[0x588]=1;m[0x5b8]=subtype;m[0x33e]=128;m[0x324]=120;m[0x508]=vx&255;m[0x4e8]=vy&255;m[0x90]=1;m[0x334]=64;m[0x31a]=120;m[0x300]=1;m[0x30a]=30;m[0x83]=0;m[4]=4;
 for(let i=0;i<2048;i++)ref.cpu.mem[i]=m[i];
 const env=()=>({origin:{x:272,y:0},view:{x:272,y:0,width:1000,height:240},terrain:()=>0}),live=new Class(n,env);
 for(let f=0;f<12;f++){
  const r=ref.cpu; r.REG_X=0;r.mem[0x83]=0;r.mem[4]=r.mem[0x4b8]*2;const expected=kernel.execute(r,0,{includeCombat:true});run(n,live);
  for(let i=0x18;i<2048;i++)if(i<0x100||i>=0x200)assert.equal(n.cpu.mem[i],expected.memory[i],`${subtype}/${vx}/${vy}/${f}/$${i.toString(16)}`);
  for(let i=0;i<2048;i++)r.mem[i]=expected.memory[i];paired++;if(!n.cpu.mem[0x4b8])break;
 }cases++;
}
// Snapshot in the middle of the real enemy dispatcher, not just between calls.
const n=make(),m=n.cpu.mem;m[0x4b8]=2;m[0x528]=1;m[0x33e]=128;m[0x324]=120;m[0x508]=4;m[0x598]=128;
const env=()=>({origin:{x:272,y:0},view:{x:272,y:0,width:1000,height:240},terrain:()=>0}),live=new Live(n,env),c=n.cpu;c.irqRequested=false;c.REG_X=0;c.REG_SP=0x1ff;m[4]=4;c.REG_PC=0xe556;for(let i=0;i<8;i++)c.emulate();assert.ok(live.pending);
const state=JSON.parse(JSON.stringify(n.toJSON())),copy=make();ContraJP.restoreState(copy,state);const resumed=new Live(copy,env);resumed.restore(state.wideEnemies093);run(n,live,false);run(copy,resumed,false);assert.deepEqual(n.cpu.mem,copy.cpu.mem);assert.deepEqual(live.snapshot(),resumed.snapshot());
const before=JSON.stringify(resumed.snapshot()),bad=JSON.parse(JSON.stringify(state.wideEnemies093));bad.pending.bullets[0].x=null;assert.throws(()=>resumed.restore(bad));assert.equal(JSON.stringify(resumed.snapshot()),before);
const wall=make(),wm=wall.cpu.mem;wm[0x4b8]=2;wm[0x528]=1;wm[0x598]=128;wm[0x33e]=128;wm[0x324]=120;wm[0x508]=4;wm[0x59]=128;let query;
const wallLive=new Live(wall,()=>({...env(),terrain:(x,y)=>{query={x,y};return 3;}}));run(wall,wallLive);assert.equal(wm[0x4b8],0);assert.ok(wallLive.stats.queries>0);assert.equal(query.x,404);
const report={passed:true,cases,pairedNativeCombatSteps:paired,subtypes:[0,1,2,3,4,5],pendingRestore:true,invalidRestoreAtomic:true,solidWorldCollision:{query,retired:wm[0x4b8]===0},targets:['source','Chrome61/Safari15'],apkBuilt:false,deviceTested:false};fs.writeFileSync(path.join(Q,'world-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
