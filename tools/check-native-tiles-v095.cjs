'use strict';
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const Kernel=require('../pc-app/native-tiles-v095.js'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v095');fs.mkdirSync(Q,{recursive:true});const rom=fs.readFileSync(path.join(R,'private/local-game.nes')),kernel=new Kernel(jsnes,rom,ContraJP.loadJapan),report={scope:'Actual native graphics-writer queue parity, not full widened mechanisms.',stages:[]};
for(const stage of (process.env.CONTRA_TILE_STAGES||'1,2,3,4,5,6,7,8').split(',').map(Number)){
 const seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`))),route=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`))),n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,seed);const c=n.cpu,emulate=c.emulate.bind(c),row={stage,frames:0,calls:0,commands:0,differences:[]};let pending;
 c.emulate=function(){
  if(pending&&this.REG_PC===pending.returnPC){const changed=[];for(let i=0;i<2048;i++)if((i<256||i>=512)&&this.mem[i]!==pending.expected.memory[i]&&changed.length<8)changed.push(i.toString(16));if(changed.length)row.differences.push({frame:row.frames,changed});row.calls++;row.commands+=pending.expected.commands.length;pending=null;}
  if([0xf9e3,0xf9f6].includes(this.REG_PC))pending={returnPC:this.mem[0x100|((this.REG_SP+1)&255)]+(this.mem[0x100|((this.REG_SP+2)&255)]<<8),expected:kernel.execute(this,this.REG_PC+1)};
  return emulate();
 };
 for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();row.frames++;}
 row.finalMemoryMatches=c.mem.every((v,i)=>v===route.state.cpu.mem[i]);row.passed=!row.differences.length&&row.finalMemoryMatches;report.stages.push(row);console.log(JSON.stringify(row));
}
report.passed=report.stages.every(s=>s.passed);fs.writeFileSync(path.join(Q,'native-tiles-report.json'),JSON.stringify(report,null,2));assert.ok(report.passed);
