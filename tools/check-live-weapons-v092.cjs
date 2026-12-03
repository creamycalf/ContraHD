'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),vm=require('vm'),jsnes=require('../playtest/vendor/jsnes.js'),babel=require('./vendor/babel-standalone.cjs');require('../playtest/jp-core.js');
const Live=require('../pc-app/live-projectiles-v092.js'),Kernel=require('../pc-app/native-projectile-v089.js'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v092'),O=path.join(R,'build-cache/live-v092-chrome61');fs.mkdirSync(O,{recursive:true});
let Compiled;for(const name of ['live-projectiles-v092.js','live-world-v092.js']){const compiled=babel.transform(fs.readFileSync(path.join(R,'pc-app',name),'utf8'),{presets:[['env',{targets:{chrome:'61',safari:'15'},modules:false}]],sourceType:'script'}).code;fs.writeFileSync(path.join(O,name),compiled);if(name==='live-projectiles-v092.js'){const ctx={module:{exports:{}}};vm.runInNewContext(compiled,ctx);Compiled=ctx.module.exports;}}
const rom=fs.readFileSync(path.join(R,'private/local-game.nes')),kernel=new Kernel(jsnes,rom,ContraJP.loadJapan);
function make(){const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);n.mmap.load8kRomBank(12,0x8000);n.mmap.load8kRomBank(13,0xa000);n.cpu.mem.fill(0,0,2048);return n;}
function run(n,live,prepare=true){const c=n.cpu,m=c.mem;if(prepare){c.irqRequested=false;c.cyclesToHalt=0;c.REG_X=0;c.REG_Y=0;c.REG_ACC=0;c.REG_SP=0x1ff;m[0x10]=0;m[0x11]=m[0x448];c.push(0x7e);c.push(0xff);c.REG_PC=0x859a;}let steps=0;while(c.REG_PC!==0x7eff){assert.ok(++steps<10000);c.emulate();}live.before();}
let steps=0,cases=0;
for(const Class of [Live,Compiled])for(const location of [0,1,128])for(let type=1;type<=5;type++)for(let aim=0;aim<10;aim++){
 const n=make(),m=n.cpu.mem;m[0x40]=location;m[0x388]=type;m[0x438]=type===5?0:1;m[0x418]=20;m[0x408]=3;m[0x3f8]=255;m[0x3e8]=128;m[0x3d8]=192;m[0x428]=aim;m[0x458]=1;m[0x468]=17;m[0x478]=128;m[0x488]=120;m[0x3c8]=128;m[0x3b8]=120;m[0x368]=30;
 const env=()=>({origin:{x:0,y:0},view:{x:0,y:0,width:1000,height:240},terrain:()=>0}),live=new Class(n,env);
 live.stage=0;live.slots.set(0,{slot:0,x:400,y:120,centerX:400,centerY:120,sprite:30,attr:0,detached:true});
 for(let f=0;f<12;f++){
  const p=live.slots.get(0),input=m.slice(0,2048);input[0x368]=p.sprite;
  const expected=kernel.execute(input,0,{world:env().view,x:p.x,y:p.y,centerX:p.centerX,centerY:p.centerY,terrain:()=>0});run(n,live);const actual=live.slots.get(0);
  assert.equal(!!actual,expected.active);if(actual){assert.equal(actual.x,expected.x);assert.equal(actual.y,expected.y);for(let i=0;i<21;i++)if(![0,5,6,17,18].includes(i))assert.equal(m[Kernel.fields[i]],expected.fields[i],`${location}/${type}/${aim}/${f}/${i}`);}
  steps++;if(!actual)break;
 }cases++;
}
const n=make(),m=n.cpu.mem;m[0x388]=1;m[0x438]=1;m[0x3c8]=250;m[0x3b8]=120;m[0x408]=4;m[0x368]=30;
const env=()=>({origin:{x:0,y:0},view:{x:0,y:0,width:426.75,height:240},terrain:()=>0}),live=new Live(n,env),c=n.cpu;c.irqRequested=false;c.REG_X=0;c.REG_SP=0x1ff;c.push(0x7e);c.push(0xff);c.REG_PC=0x859a;for(let i=0;i<5;i++)c.emulate();assert.ok(live.pending);
const state=JSON.parse(JSON.stringify(n.toJSON())),copy=make();ContraJP.restoreState(copy,state);const resumed=new Live(copy,env);resumed.restore(state.wideProjectiles092);run(n,live,false);run(copy,resumed,false);assert.deepEqual(copy.cpu.mem,n.cpu.mem);assert.deepEqual(resumed.snapshot(),live.snapshot());
const wall=make(),wm=wall.cpu.mem;wm[0x388]=1;wm[0x438]=1;wm[0x3c8]=128;wm[0x3b8]=120;wm[0x408]=4;wm[0x368]=30;wm[0x59]=128;let query;
const wallEnv=()=>({...env(),terrain:(x,y)=>{query={x,y};return 3;}}),wallLive=new Live(wall,wallEnv);wallLive.stage=0;wallLive.slots.set(0,{slot:0,x:400,y:120,centerX:null,centerY:null,sprite:30,attr:0,detached:true});run(wall,wallLive);assert.deepEqual(query,{x:400,y:120});assert.equal(wm[0x438],2);assert.equal(wm[0x418],6);assert.equal(wallLive.stats.queries,1);
const report={passed:true,cases,pairedNativeSteps:steps,weapons:[1,2,3,4,5],locations:[0,1,128],pendingCallRestore:true,worldSolidCollision:{query,routine:wm[0x438],timer:wm[0x418]},targets:['source','Chrome61/Safari15'],apkBuilt:false,deviceTested:false};fs.writeFileSync(path.join(Q,'weapon-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
