'use strict';const fs=require('node:fs'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const O='video/day02/source',n=new jsnes.NES({emulateSound:true,onFrame:()=>{}});ContraJP.loadJapan(n,fs.readFileSync('../contra80s/local-roms/Contra-Japan-source.nes'));ContraJP.restoreState(n,JSON.parse(fs.readFileSync(O+'/stage2-entry.json')));
function step(h){for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
const pre=JSON.parse(fs.readFileSync(O+'/replay.json')).inputs.slice(0,539);for(const h of pre)step(h);const seed=n.toJSON();fs.writeFileSync(O+'/room2-entry.json',JSON.stringify(seed));
for(const offset of [-48,-24,0,24,48])for(const jump of [0,40]){
 ContraJP.restoreState(n,seed);let inputs=[];
 for(let f=0;f<370;f++){
  const m=n.cpu.mem,tx=104+offset,h=f%8<3?[1]:[];
  if(m[0x334]<tx-1)h.push(7);else if(m[0x334]>tx+1)h.push(6);if(jump&&f%jump<2)h.push(0);inputs.push(h);step(h);if(m[0x30]!==1||m[0x18]!==5||m[0x2c]>10)break;
 }
 const m=n.cpu.mem,row={offset,jump,frames:inputs.length,hp:m[0x586],type:m[0x536],routine:m[0x4c6],screen:m[0x64],x:m[0x334],y:m[0x31a],main:m[0x18],stageRoutine:m[0x2c]};console.log(JSON.stringify(row));fs.writeFileSync(O+`/search-${offset}-${jump}.json`,JSON.stringify({row,inputs,state:n.toJSON()}));fs.writeFileSync(O+`/search-${offset}-${jump}.u32`,Buffer.from(Uint32Array.from(n.ppu.buffer).buffer));
}
