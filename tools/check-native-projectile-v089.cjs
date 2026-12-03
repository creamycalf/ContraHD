'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const Kernel=require('../pc-app/native-projectile-v089.js');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v089');fs.mkdirSync(Q,{recursive:true});const rom=fs.readFileSync(path.join(R,'private/local-game.nes')),kernel=new Kernel(jsnes,rom,ContraJP.loadJapan);
const report={scope:'Isolated execution of actual Japanese projectile routines, paired with real route execution. Not full-game widescreen delivery.',stages:[]};
for(const stage of [1,2,3,4,5,6,7,8]){
 const seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`))),route=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`)));
 const n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,seed);const c=n.cpu,emulate=c.emulate.bind(c),row={stage,frames:0,pairedCalls:0,types:{},mismatches:[]};let pending=null;
 c.emulate=function(){
  if(pending&&this.REG_PC===pending.returnPC){const actual=kernel.capture(this.mem,pending.slot);if(actual.some((v,i)=>v!==pending.result.fields[i])&&row.mismatches.length<8)row.mismatches.push({frame:row.frames,slot:pending.slot,type:pending.type,expected:pending.result.fields,actual});row.pairedCalls++;pending=null;}
  if(this.REG_PC===0x859a&&this.mem[0x859b]===0xbd&&this.mem[0x859c]===0x88){const slot=this.REG_X,type=this.mem[0x388+slot]&15;if(type){row.types[type]=(row.types[type]||0)+1;pending={slot,type,returnPC:this.mem[0x100|((this.REG_SP+1)&255)]+(this.mem[0x100|((this.REG_SP+2)&255)]<<8),result:kernel.execute(this.mem,slot)};}}
  return emulate();
 };
 for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();row.frames++;}
 row.finalMemoryMatches=c.mem.every((v,i)=>v===route.state.cpu.mem[i]);row.passed=row.pairedCalls>0&&row.mismatches.length===0&&row.finalMemoryMatches;report.stages.push(row);console.log(JSON.stringify(row));
}
report.passed=report.stages.every(s=>s.passed);report.deliveryReady=false;fs.writeFileSync(path.join(Q,'projectile-report.json'),JSON.stringify(report,null,2));
