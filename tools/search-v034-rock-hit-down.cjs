'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v034/source'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'));
let best=null,min=5;
outer:for(const start of [256,324,328,332])for(const delay of [0,8,16,24,32,40,48,56,64])for(const aim of [[5,6],[5],[6],[4,6]])for(const jump of [0,1]){
 const seedFile='verification-v034/before/route-'+start+'-state.json',seed=JSON.parse(fs.readFileSync(path.join(root,seedFile)));
 const n=new jsnes.NES({emulateSound:false});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,structuredClone(seed));const inputs=[],hits=[];let previous=5;
 for(let f=0;f<200;f++){
  const held=f<delay?[6,1]:[...aim,1,...(jump&&f===delay?[0]:[])];inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();const m=n.cpu.mem,hp=m[0x578+13];
  if(hp!==previous){hits.push({f,from:previous,to:hp,routine:m[0x4b8+13],type:m[0x528+13],player:[m[0x334],m[0x31a]],rock:[m[0x334+23],m[0x31a+23]],collision:m[0x598+13]});previous=hp;}
  if(hp<min&&m[0x528+13]===19){min=hp;best={seed:seedFile,delay,aim,jump,inputs:inputs.slice(),hits:hits.slice(),explanation:'Native input only; observed rock HP changes, no RAM edits.'};console.log(JSON.stringify({start,delay,aim,jump,min,hits}));}
  if(min===0)break outer;
 }
}
fs.writeFileSync(path.join(out,'rock-hit-down-route.json'),JSON.stringify(best||{found:false}));console.log(JSON.stringify(best?{...best,inputs:best.inputs.length}:{found:false}));
