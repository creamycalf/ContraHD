'use strict';
// Explore only genuine controller inputs. No lives, weapon, enemy or map edits.
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v020/source');fs.mkdirSync(O,{recursive:true});const rom=fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'));
const core=()=>{const n=new jsnes.NES({emulateSound:true,onFrame:()=>{}});ContraJP.loadJapan(n,rom);return n;};
for(const stage of [5,6,7,8]){
 const seed=JSON.parse(fs.readFileSync(path.join(R,`tools/stage-${stage}.json`))),attempts=[];let best=null;
 for(const period of [32,40,48,56,64,72,88,0]){
  const n=core();ContraJP.restoreState(n,structuredClone(seed));const inputs=[];let max=0;
  for(let f=0;f<3600;f++){
   const m=n.cpu.mem,held=[jsnes.Controller.BUTTON_RIGHT];if(f%8<3)held.push(jsnes.Controller.BUTTON_B);if(period?f%period<2:!(m[0xa0]&1)&&f%2===0)held.push(jsnes.Controller.BUTTON_A);
   inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();max=Math.max(max,m[0x64]*256+m[0x65]);if(m[0x30]!==stage-1||m[0x2c]>10)break;
  }
  const row={period,frames:inputs.length,maxScroll:max,end:{stage:n.cpu.mem[0x30]+1,routine:n.cpu.mem[0x2c],lives:n.cpu.mem[0x32]}};attempts.push(row);if(!best||row.maxScroll>best.maxScroll)best={...row,inputs};
 }
 const n=core();ContraJP.restoreState(n,structuredClone(seed));const seen=new Set(),checkpoints=[];for(let f=0;f<best.inputs.length;f++){
  const held=best.inputs[f];for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();const m=n.cpu.mem,hazards=Array.from({length:16},(_,i)=>({type:m[0x528+i],routine:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i]})).filter(h=>h.routine&&h.type),keys=[Math.floor((m[0x64]*256+m[0x65])/96),...hazards.map(h=>'enemy/'+h.type+'/'+h.routine)];
  if(keys.some(k=>!seen.has(k))&&checkpoints.length<70){keys.forEach(k=>seen.add(k));const name=`stage-${stage}-${f}`;checkpoints.push({f,name,screen:m[0x64],offset:m[0x65],hazards});fs.writeFileSync(path.join(O,name+'.json'),JSON.stringify(n.toJSON()));}
 }
 const report={stage,attempts,...best,checkpoints,nativeControllerOnly:true,fullStageClear:n.cpu.mem[0x30]===stage};fs.writeFileSync(path.join(O,`stage-${stage}-route.json`),JSON.stringify(report));console.log(JSON.stringify({stage,period:best.period,maxScroll:best.maxScroll,frames:best.frames,checkpoints:checkpoints.length,types:[...new Set(checkpoints.flatMap(c=>c.hazards.map(h=>h.type)))],fullStageClear:report.fullStageClear}));
}
const n=core(),inputs=[];let selected=false;for(let f=0;f<1200;f++){
 const m=n.cpu.mem,held=[];if(m[0x18]===1&&m[0x22]===0&&!selected){held.push(jsnes.Controller.BUTTON_SELECT);selected=true;}if(m[0x22]===1&&m[0x18]<3&&f%10===0)held.push(jsnes.Controller.BUTTON_START);inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();if(m[0x18]===5&&m[0x2c]===4&&m[0x22]===1){fs.writeFileSync(path.join(O,'two-player-entry.json'),JSON.stringify(n.toJSON()));break;}}
fs.writeFileSync(path.join(O,'two-player-boot.json'),JSON.stringify({inputs,mode:n.cpu.mem[0x22],main:n.cpu.mem[0x18],routine:n.cpu.mem[0x2c]}));console.log(JSON.stringify({twoPlayer:n.cpu.mem[0x22],main:n.cpu.mem[0x18],routine:n.cpu.mem[0x2c],frames:inputs.length}));
