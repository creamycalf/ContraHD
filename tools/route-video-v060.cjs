'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/enhanced-v060/source');
const rom=fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'));
const n=new jsnes.NES({sampleRate:48000,emulateSound:true,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,rom);
function step(h){for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
const seed=JSON.parse(fs.readFileSync(path.join(R,'tools/stage-1.json')));ContraJP.restoreState(n,seed);
const route=JSON.parse(fs.readFileSync(path.join(R,'verification-v013/source/final-replay.json')));let f;
for(f=0;f<route.inputs.length;f++){step(route.inputs[f]);if(n.cpu.mem[0x30]||n.cpu.mem[0x38])break;}
console.log('oldStage1',JSON.stringify({frames:f,stage:n.cpu.mem[0x30],reserves:n.cpu.mem[0x32],over:n.cpu.mem[0x38]}));
const base=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(R,'art/v048-entries/entry-2.json.gz'))));
const configs=[{jump:0,duty:8,dodge:130},{jump:0,duty:8,dodge:145},{jump:0,duty:8,dodge:155}];
for(const cfg of configs){
 ContraJP.restoreState(n,structuredClone(base));const inputs=[],marks=[];let last='';
 for(let f=0;f<14000;f++){
  const m=n.cpu.mem,boss=!!(m[0x40]&128),h=f%8<3?[1]:[];
  if(!boss){
   const ts=Array.from({length:16},(_,i)=>({i,type:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i]})).filter(t=>t.r&&t.type===20&&t.hp>0&&t.r<6);
   const t=ts.sort((a,b)=>Math.abs(a.x-m[0x334])-Math.abs(b.x-m[0x334]))[0],tx=t?128+(t.x-128)*3:128;
   const nearBullet=Array.from({length:16},(_,i)=>({type:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i]})).some(e=>e.type===1&&e.r&&e.y>=cfg.dodge&&Math.abs(e.x-m[0x334])<65);
   if(t&&(t.y>=112||nearBullet)&&!m[0x6a])h.push(5);
   if(m[0x334]<tx-2)h.push(7);else if(m[0x334]>tx+2)h.push(6);
   if(cfg.jump&&f%cfg.jump<2)h.push(0);
   if(m[0x6a]||!ts.length){h.splice(0,h.length,...h.filter(b=>b!==5&&b!==6&&b!==7));h.push(4);if(m[0x334]<127)h.push(7);else if(m[0x334]>129)h.push(6);}
  }else{
   const plates=Array.from({length:16},(_,i)=>({i,type:m[0x528+i],r:m[0x4b8+i],hp:m[0x578+i],x:m[0x33e+i]})).filter(t=>t.type===10&&t.r&&t.r<=3&&t.hp>0);
   const tx=plates[0]?.x||128;if(m[0x334]<tx-2)h.push(7);else if(m[0x334]>tx+2)h.push(6);
   h.push(4);if(cfg.jump&&f%cfg.jump<2)h.push(0);
  }
  inputs.push(h);step(h);const k=[m[0x30],m[0x2c],m[0x64],m[0x32],m[0x38]].join('/');if(k!==last){marks.push({f,key:k});last=k;}
  if(m[0x30]===2||m[0x38]||m[0x18]!==5)break;
 }
 const report={cfg,inputs,marks,completed:n.cpu.mem[0x30]===2,final:{stage:n.cpu.mem[0x30],reserves:n.cpu.mem[0x32],over:n.cpu.mem[0x38]},seed:'art/v048-entries/entry-2.json.gz',controllerOnly:true};
 fs.writeFileSync(path.join(O,`route2-${cfg.jump}-${cfg.duty}.json`),JSON.stringify(report));console.log(JSON.stringify({cfg,frames:inputs.length,completed:report.completed,final:report.final}),true);
 if(report.completed)break;
}
