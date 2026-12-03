'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v046'),rom=fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'));
const read=p=>JSON.parse(fs.readFileSync(path.join(R,p),'utf8')),make=seed=>{const n=new jsnes.NES({emulateSound:false});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,structuredClone(seed));return n},step=(n,held)=>{for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame()};
const report={passed:false,rockHits:[],rockContact:[],jumps:[],fullCampaignClear:false,sourceOnly:true};
const hit=read('verification-v034/source/rock-hit-route.json'),n=make(read(hit.seed));let hp=n.cpu.mem[0x578+13],reserve=n.cpu.mem[0x32];
for(let f=0;f<360;f++){step(n,hit.inputs[f]||[1,5]);const m=n.cpu.mem;if(m[0x578+13]!==hp){report.rockHits.push({frame:f,from:hp,to:m[0x578+13],type:m[0x528+13],routine:m[0x4b8+13],collision:m[0x598+13],player:[m[0x334],m[0x31a]],rock:[m[0x334+23],m[0x31a+23]]});hp=m[0x578+13];}if(m[0x32]!==reserve){report.rockContact.push({frame:f,from:reserve,to:m[0x32],barrier:m[0xb0]});reserve=m[0x32];}}
for(let stage=1;stage<=8;stage++){
 const p=stage===1?'verification-v013/source/final-replay.json':stage===2?'video/day02/source/replay.json':stage===3?'verification-v034/source/route.json':'verification-v035/source/stage-'+stage+'-route.json';
 const route=read(p),seed=stage===1?'tools/stage-1.json':stage===2?'video/day02/source/stage2-practice-entry.json':stage===3?'verification-v034/source/entry-99.json':'verification-v035/source/entry-'+stage+'-99.json',n=make(read(seed));
 let reserve=n.cpu.mem[0x32],previousA=false;const row={stage,frames:route.inputs.length,jumpPresses:0,deaths:[],rockNearMisses:[],rockDanger:[],rockDamage:[]},hpLast=new Map();
 for(let f=0;f<route.inputs.length;f++){
  const held=route.inputs[f],a=held.includes(0);if(a&&!previousA)row.jumpPresses++;previousA=a;step(n,held);const m=n.cpu.mem;
  if(m[0x32]<reserve){row.deaths.push({frame:f,from:reserve,to:m[0x32],player:[m[0x334],m[0x31a]],nativeState:m[0x90],invincible:m[0xb0]});}reserve=m[0x32];
  if(stage===3)for(let slot=0;slot<16;slot++){if(m[0x528+slot]!==19||!m[0x4b8+slot])continue;const e=slot+10,dx=Math.abs(m[0x334]-m[0x334+e]),dy=Math.abs(m[0x31a]-m[0x31a+e]),hp=m[0x578+slot],last=hpLast.get(slot);
   if(last!==undefined&&hp<last)row.rockDamage.push({frame:f,slot,from:last,to:hp});hpLast.set(slot,hp);
   if(dx<24&&dy<28&&row.rockDanger.length<40)row.rockDanger.push({frame:f,slot,dx,dy,barrier:m[0xb0],nativeState:m[0x90],collision:m[0x598+slot],hp,routine:m[0x4b8+slot]});
  }
 }
 report.jumps.push(row);console.log(JSON.stringify({stage,jumps:row.jumpPresses,deaths:row.deaths.length}));
}
report.passed=report.rockHits.some(h=>h.type===19&&h.to<h.from)&&report.jumps.length===8;
fs.writeFileSync(path.join(O,'native-behaviour-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({rockHits:report.rockHits,contact:report.rockContact,passed:report.passed}));
