'use strict';
// Native controller exploration only. No game memory writes or forced clears.
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v018/source');fs.mkdirSync(out,{recursive:true});const rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'));
for(const stage of [2,4]){
 const n=new jsnes.NES({emulateSound:true,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(root,`tools/stage-${stage}.json`))));const inputs=[],checkpoints=[],seen=new Set();let previous='';
 for(let f=0;f<8000;f++){
  const m=n.cpu.mem,held=[];if(f%8<3)held.push(jsnes.Controller.BUTTON_B);
  const cores=Array.from({length:16},(_,i)=>i).filter(i=>m[0x528+i]===20&&m[0x4b8+i]);
  if(m[0x334]<127)held.push(jsnes.Controller.BUTTON_RIGHT);else if(m[0x334]>129)held.push(jsnes.Controller.BUTTON_LEFT);else if(!cores.length)held.push(jsnes.Controller.BUTTON_UP);
  inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
  const key=[m[0x30],m[0x2c],m[0x40],m[0x64],m[0x65]].join('/');if(key!==previous&&m[0x2c]===4){previous=key;if(!seen.has(key)){seen.add(key);const name=`base-${stage}-${f}`;checkpoints.push({frame:f,name,key,x:m[0x334],y:m[0x31a],enemies:Array.from(m.slice(0x528,0x538))});if(checkpoints.length<45||m[0x40]&128)fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(n.toJSON()));}}
  if(m[0x30]!==stage-1||m[0x2c]>10)break;
 }
 fs.writeFileSync(path.join(out,`base-${stage}-probe.json`),JSON.stringify({stage,frames:inputs.length,final:{level:n.cpu.mem[0x30],routine:n.cpu.mem[0x2c],main:n.cpu.mem[0x18]},checkpoints,inputs},null,2));console.log(JSON.stringify({stage,frames:inputs.length,final:n.cpu.mem[0x30],checkpoints:checkpoints.map(c=>({frame:c.frame,key:c.key,x:c.x,y:c.y}))}));
}
