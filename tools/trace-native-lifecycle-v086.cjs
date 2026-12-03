'use strict';
const fs=require('fs'),path=require('path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v086');
const report={scope:'Read-only lifecycle trace of retained Japanese ROM controller routes; identifies native writes, never patches the ROM or player saves.',stages:[]};
for(const stage of [1,5]){
 const route=JSON.parse(fs.readFileSync(path.join(root,`video/eight-speedrun-v074/source/clear${stage}.json`))),seed=JSON.parse(fs.readFileSync(path.join(root,`video/eight-speedrun-v074/source/clear${stage}-seed.json`)));
 const nes=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(nes,fs.readFileSync(path.join(root,'private/local-game.nes')));ContraJP.restoreState(nes,seed);
 const writes=new Map(),events=[];let frame=0;const original=nes.cpu.write.bind(nes.cpu);
 nes.cpu.write=function(address,value){if(address>=0x4b8&&address<0x4c8){const old=this.mem[address];if((!old&&value)||(old&&!value)){
  const key=`${this.REG_PC.toString(16)}:${old? 'retire':'spawn'}`;
  const r=writes.get(key)||{pc:this.REG_PC.toString(16),transition:old?'retire':'spawn',count:0,instructionWindow:Array.from(this.mem.slice(this.REG_PC-3,this.REG_PC+4))};r.count++;writes.set(key,r);
  if(events.length<60)events.push({frame,slot:address-0x4b8,pc:r.pc,old,value,x:this.mem[0x33e+address-0x4b8],y:this.mem[0x324+address-0x4b8]});
 }}return original(address,value);};
 for(const input of route.inputs){for(let b=0;b<8;b++)input.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;}
 const cpu=nes.cpu.toJSON();report.stages.push({stage,frames:frame,finalMemoryMatches:cpu.mem.every((v,i)=>v===route.state.cpu.mem[i]),finalRegistersMatch:['REG_ACC','REG_X','REG_Y','REG_PC','REG_SP'].every(k=>cpu[k]===route.state.cpu[k]),writes:[...writes.values()],events});
}
report.passed=report.stages.every(s=>s.finalMemoryMatches&&s.finalRegistersMatch);fs.writeFileSync(path.join(out,'native-lifecycle.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report.stages.map(s=>({stage:s.stage,frames:s.frames,matched:s.finalMemoryMatches,writes:s.writes}))));
