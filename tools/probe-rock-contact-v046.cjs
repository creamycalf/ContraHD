'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v046'),rom=fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'));
const report={nativeInputsOnly:true,contacts:[],hits:[],cases:0,kills:[],waitingStates:[]};
outer:for(const start of[256,324,328,332])for(const mode of['left','left-down-fire','left-fire','up-fire','right','right-up-fire','left-jump-fire','down-fire']){
 const seed='verification-v034/before/route-'+start+'-state.json',n=new jsnes.NES({emulateSound:false});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(R,seed),'utf8')));
 let state=n.cpu.mem[0x90],hp=n.cpu.mem[0x578+13];const inputs=[],trace=[];report.cases++;
 for(let f=0;f<230;f++){
  const held=[];if(mode.includes('left'))held.push(6);if(mode.includes('right'))held.push(7);if(mode.includes('up'))held.push(4);if(mode.includes('down'))held.push(5);if(mode.includes('fire'))held.push(1);if(mode.includes('jump')&&f%40<2)held.push(0);inputs.push(held);
  for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();const m=n.cpu.mem,near=[];
  for(let s=0;s<16;s++){if(!m[0x4b8+s])continue;const e=s+10,dx=Math.abs(m[0x334]-m[0x334+e]),dy=Math.abs(m[0x31a]-m[0x31a+e]);if(dx<28&&dy<36)near.push({slot:s,type:m[0x528+s],dx,dy,collision:m[0x598+s],hp:m[0x578+s]});}
  const row={frame:f,player:[m[0x334],m[0x31a]],state:m[0x90],barrier:m[0xb0],near};trace.push(row);if(trace.length>8)trace.shift();
  if(m[0x90]!==state){if(state===1&&m[0x90]===2&&trace.some(r=>r.near.some(e=>e.type===19))){report.contacts.push({seed,mode,frame:f,trace:trace.slice()});if(report.contacts.length===1)fs.writeFileSync(path.join(O,'rock-contact-route.json'),JSON.stringify({seed,inputs}));}state=m[0x90];}
  if(m[0x578+13]<hp&&m[0x528+13]===19){report.hits.push({seed,mode,frame:f,from:hp,to:m[0x578+13],collision:m[0x598+13]});if(m[0x578+13]===0){report.kills.push({seed,mode,frame:f});fs.writeFileSync(path.join(O,'rock-destroy-route.json'),JSON.stringify({seed,inputs}));}}
  hp=m[0x578+13];
  if(m[0x90]===0||report.kills.length&&report.contacts.length)break;
 }
 if(report.kills.length&&report.contacts.length)break outer;
}
report.passed=report.contacts.length>0;fs.writeFileSync(path.join(O,'rock-contact-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({cases:report.cases,contacts:report.contacts.length,hits:report.hits.length,kills:report.kills,passed:report.passed}));
