'use strict';
const fs=require('fs'),path=require('path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const Kernel=require('../pc-app/native-enemy-v090.js'),R=path.resolve(__dirname,'..'),Q=path.join(R,process.argv.includes('--combat')?'verification-v090/combat':'verification-v090');fs.mkdirSync(Q,{recursive:true});const rom=fs.readFileSync(path.join(R,'private/local-game.nes')),kernel=new Kernel(jsnes,rom,ContraJP.loadJapan),report={scope:'Isolated original enemy AI routine parity; not widened enemy simulation.',stages:[],deliveryReady:false};
for(const stage of (process.env.CONTRA_ENEMY_STAGES||'1,2,3,4,5,6,7,8').split(',').map(Number)){
 const seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`))),route=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`))),n=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,seed);
 const combat=process.argv.includes('--combat');const c=n.cpu,emulate=c.emulate.bind(c),row={stage,frames:0,calls:0,types:{},mismatches:[]};let pending=null;
 c.emulate=function(){
  if(pending&&this.REG_PC===pending.returnPC){let count=0;const examples=[];for(let i=0;i<2048;i++)if((i<0x100||i>=0x200)&&this.mem[i]!==pending.result.memory[i]){count++;if(examples.length<5)examples.push({address:i.toString(16),expected:pending.result.memory[i],actual:this.mem[i]});}if(count&&row.mismatches.length<6)row.mismatches.push({frame:row.frames,slot:pending.slot,type:pending.type,count,examples});row.calls++;pending=null;}
  if(this.REG_PC===(combat?0xe556:0xe589)&&this.mem[0x4b8+this.REG_X]){const slot=this.REG_X,type=this.mem[0x528+slot];row.types[type]=(row.types[type]||0)+1;pending={slot,type,returnPC:combat?0xe585:this.mem[0x100|((this.REG_SP+1)&255)]+(this.mem[0x100|((this.REG_SP+2)&255)]<<8),result:kernel.execute(this,slot,{includeCombat:combat})};}
  return emulate();
 };
 for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();row.frames++;}
 row.finalMemoryMatches=c.mem.every((v,i)=>v===route.state.cpu.mem[i]);row.passed=row.calls>0&&row.mismatches.length===0&&row.finalMemoryMatches;report.stages.push(row);console.log(JSON.stringify(row));
}
report.passed=report.stages.every(s=>s.passed);fs.writeFileSync(path.join(Q,'enemy-report.json'),JSON.stringify(report,null,2));
