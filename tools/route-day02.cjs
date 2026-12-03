/* Produce real stage-two input playback from the actual v025 practice entry.
 * States are observed/restored only; all progress comes from controller input. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/day02/source');fs.mkdirSync(O,{recursive:true});
const n=new jsnes.NES({emulateSound:true,onFrame:()=>{}});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes')));
function step(held){for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
const seedFile=path.join(O,'stage2-practice-entry.json');
if(!fs.existsSync(seedFile))throw Error('Export the real v025 practice entry first');
ContraJP.restoreState(n,JSON.parse(fs.readFileSync(seedFile)));
const inputs=[],marks=[];let old='',nextTarget=128;
for(let f=0;f<18000;f++){
 const m=n.cpu.mem,held=f%8<3?[1]:[],boss=!!(m[0x40]&128);
 const targets=Array.from({length:16},(_,i)=>({i,type:m[0x528+i],routine:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i]})).filter(e=>e.routine&&e.type===20&&e.hp>0&&e.routine<6);
 if(!boss){
  const t=targets.sort((a,b)=>Math.abs(a.x-m[0x334])-Math.abs(b.x-m[0x334]))[0];
  nextTarget=t?128+(t.x-128)*3:128;
  if(t&&t.y>=112&&!m[0x6a])held.push(5);
  // Standing fire reaches the original high wall cores; avoid auto-jumping.
  if(m[0x334]<nextTarget-2)held.push(7);else if(m[0x334]>nextTarget+2)held.push(6);
  if(m[0x6a]||!targets.length){held.push(4);held.splice(0,held.length,...held.filter(b=>b!==6&&b!==7&&b!==5));if(m[0x334]<127)held.push(7);else if(m[0x334]>129)held.push(6);}
 }else{
  const plates=Array.from({length:16},(_,i)=>({i,type:m[0x528+i],r:m[0x4b8+i],hp:m[0x578+i],x:m[0x33e+i]})).filter(e=>e.type===10&&e.r&&e.r<=3&&e.hp>0);
  const t=plates[0],tx=t?t.x:128;
  if(m[0x334]<tx-2)held.push(7);else if(m[0x334]>tx+2)held.push(6);
  held.push(4);
 }
 inputs.push(held);step(held);
 const key=[m[0x30],m[0x2c],m[0x40],m[0x64],m[0x37],m[0x32]].join('/');
 if(key!==old||f%600===0||boss&&m[0x300]===8){old=key;const row={f,key,code:m[0x300],x:m[0x334],y:m[0x31a],weapon:m[0xaa],clear:m[0x6a],cores:m[0x86],targets,boss};marks.push(row);console.log(JSON.stringify(row));fs.writeFileSync(path.join(O,'probe-'+f+'.u32'),Buffer.from(Uint32Array.from(n.ppu.buffer).buffer));if(boss||f%600===0)fs.writeFileSync(path.join(O,'probe-'+f+'.json'),JSON.stringify(n.toJSON()));}
 if(m[0x30]===2||m[0x38]||m[0x18]!==5)break;
}
const m=n.cpu.mem;fs.writeFileSync(path.join(O,'replay.json'),JSON.stringify({inputs,marks,completed:m[0x30]===2,frames:inputs.length,seed:'video/day02/source/stage2-practice-entry.json',nativeStateWrites:false,initialLives:99,provenance:'Unmodified v025 stage 2 practice entry; authorized 99 initial lives only; subsequent progress from controller inputs',final:{stage:m[0x30],routine:m[0x2c],lives:m[0x32],gameOver:m[0x38]}}));
