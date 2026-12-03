'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const Live=require('../pc-app/live-projectiles-v092.js'),babel=require('./vendor/babel-standalone.cjs'),root=path.resolve(__dirname,'..'),rom=fs.readFileSync(path.join(root,'private/local-game.nes'));
const ctx={module:{exports:{}}};vm.runInNewContext(babel.transform(fs.readFileSync(path.join(root,'pc-app/live-projectiles-v092.js'),'utf8'),{presets:[['env',{targets:{chrome:'61',safari:'15'},modules:false}]],sourceType:'script'}).code,ctx);
function setup(Class,type,aim,enabled=true,width=4000){
 const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);n.mmap.load8kRomBank(12,0x8000);n.mmap.load8kRomBank(13,0xa000);const m=n.cpu.mem;m.fill(0,0,2048);
 m[0x388]=type;m[0x438]=type===5?0:1;m[0x418]=20;m[0x408]=3;m[0x3f8]=255;m[0x3e8]=128;m[0x3d8]=192;m[0x428]=aim;m[0x458]=1;m[0x468]=17;m[0x478]=128;m[0x488]=120;m[0x3c8]=128;m[0x3b8]=120;m[0x368]=30;
 const camera={x:0,y:0},env=()=>({origin:{...camera},view:{x:-1000,y:-1000,width,height:2000},originalRange:enabled,terrain:()=>0}),live=new Class(n,env);live.stage=0;live.slots.set(0,{slot:0,x:400,y:120,centerX:400,centerY:120,sprite:30,attr:0,detached:true});return {n,live,camera};
}
function step({n,live}){const c=n.cpu;c.irqRequested=false;c.cyclesToHalt=0;c.REG_X=0;c.REG_Y=0;c.REG_ACC=0;c.REG_SP=0x1ff;c.push(0x7e);c.push(0xff);c.REG_PC=0x859a;let count=0;while(c.REG_PC!==0x7eff){assert.ok(++count<10000);c.emulate();}live.before();}
for(const name of ['campaign-actors-v011.js','live-world-v092.js','projectile-range.js'])new vm.Script(babel.transform(fs.readFileSync(path.join(root,'pc-app',name),'utf8'),{presets:[['env',{targets:{chrome:'61',safari:'15'},modules:false}]],sourceType:'script'}).code);
const report={scope:'Native ROM dispatch fixtures for five weapon types, 10 aims, source and Chrome61/Safari15; not combat route acceptance.',cases:[],passed:false};
for(const Class of [Live,ctx.module.exports])for(let type=1;type<=5;type++)for(let aim=0;aim<10;aim++){
 const a=setup(Class,type,aim),b=setup(Class,type,aim,false);let faded=false,rangeExpired=false,nativeExpired=false,frames=0;
 for(;frames<300;frames++){
  const p=a.live.slots.get(0);if(!p)break;
  step(a);if(b.live.slots.has(0))step(b);
  const next=a.live.slots.get(0),native=b.live.slots.get(0);
  if(next){assert.ok(Math.hypot(next.x-next.launchX,next.y-next.launchY)<256);assert.ok(next.rangeOpacity>=0&&next.rangeOpacity<=1);faded ||= next.rangeOpacity<1;
   if(native){assert.equal(next.x,native.x);assert.equal(next.y,native.y);}
   // Restoring the policy must preserve its next native step and fade exactly.
   if(next.rangeOpacity<1){const saved=JSON.parse(JSON.stringify(a.n.toJSON())),copy=setup(Class,type,aim);ContraJP.restoreState(copy.n,saved);copy.live.restore(saved.wideProjectiles092);step(copy);step(a);assert.deepEqual(JSON.parse(JSON.stringify(copy.live.snapshot())),JSON.parse(JSON.stringify(a.live.snapshot())));assert.deepEqual(copy.n.cpu.mem,a.n.cpu.mem);if(b.live.slots.has(0))step(b);}
  }else{rangeExpired=!!native;nativeExpired=!native;assert.equal(a.n.cpu.mem[0x388],0);assert.equal(a.n.cpu.mem[0x368],0);}
 }
 assert.ok(frames<300,'Every fixture must retire');report.cases.push({target:Class===Live?'source':'compiled',type,aim,frames,faded,rangeExpired,nativeExpired});
}
// An impact already owned by the ROM must finish before the optional cap.
const impact=setup(Live,1,0);impact.n.cpu.mem[0x438]=2;impact.n.cpu.mem[0x418]=1;step(impact);assert.equal(impact.n.cpu.mem[0x388],0);assert.equal(impact.live.slots.size,0);
// Save after the live hook has entered the native dispatch, before its return.
const interrupted=setup(Live,1,0),cpu=interrupted.n.cpu;cpu.irqRequested=false;cpu.REG_X=0;cpu.REG_SP=0x1ff;cpu.push(0x7e);cpu.push(0xff);cpu.REG_PC=0x859a;
while(!interrupted.live.pending)cpu.emulate();const savedCall=JSON.parse(JSON.stringify(interrupted.n.toJSON())),resumed=setup(Live,1,0);ContraJP.restoreState(resumed.n,savedCall);resumed.live.restore(savedCall.wideProjectiles092);
for(const branch of [interrupted,resumed]){while(branch.n.cpu.REG_PC!==0x7eff)branch.n.cpu.emulate();branch.live.before();}
assert.deepEqual(resumed.n.cpu.mem,interrupted.n.cpu.mem);assert.deepEqual(resumed.live.snapshot(),interrupted.live.snapshot());
// Camera scrolling cannot extend or shorten the world-space anchor.
const moving=setup(Live,1,0),still=setup(Live,1,0);step(moving);step(still);moving.camera.x=200;step(moving);step(still);assert.equal(moving.live.slots.get(0).x,still.live.slots.get(0).x);assert.equal(moving.live.slots.get(0).launchX,400);
// Original aspect and the default-off setting must never apply the cap.
for(const [enabled,width]of [[false,4000],[true,256]]){const off=setup(Live,1,0,enabled,width);step(off);assert.equal(off.live.slots.get(0)?.launchX,undefined);}
// A saved optional policy is validated before changing any state.
const a=setup(Live,1,0);step(a);const before=a.live.snapshot();for(const bad of [{...before,slots:before.slots.map(p=>({...p,launchX:null}))},{...before,slots:before.slots.map(p=>({...p,rangeOpacity:2}))}]){assert.throws(()=>a.live.restore(bad));assert.deepEqual(a.live.snapshot(),before);}
assert.ok(report.cases.some(c=>c.faded));assert.ok(report.cases.some(c=>c.rangeExpired));
report.cameraScroll=true;report.originalAspectExempt=true;report.defaultOffExempt=true;report.nativeImpactBeforeCap=true;report.interruptedRangeRestore=true;report.invalidRangeAtomic=true;report.presentationFilesTransformed=true;report.passed=true;const out=path.join(root,'verification-current/projectile-range');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({passed:true,cases:report.cases.length,faded:report.cases.filter(c=>c.faded).length,rangeExpired:report.cases.filter(c=>c.rangeExpired).length}));
