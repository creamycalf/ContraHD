'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v034/source'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'));let best=null,min=5;
outer:for(const start of [783,649,925,340,541,590,832,957,1010])for(const aim of [[5,7],[4,7],[7],[5,6],[4,6],[6],[4],[5]])for(const jump of [0,1]){
 const seedFile='verification-v018/source/waterfall-'+start+'.json',seed=JSON.parse(fs.readFileSync(path.join(root,seedFile))),n=new jsnes.NES({emulateSound:false});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,structuredClone(seed));const inputs=[],hits=[],old=Array.from({length:16},(_,i)=>n.cpu.mem[0x578+i]);
 for(let f=0;f<180;f++){const held=[...aim,...(f%8<3?[1]:[]),...(jump&&f<2?[0]:[])];inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();const m=n.cpu.mem;
  for(let i=0;i<16;i++){const hp=m[0x578+i];if(m[0x528+i]===19&&hp<old[i]&&old[i]<=5){hits.push({f,slot:i,from:old[i],to:hp,routine:m[0x4b8+i],collision:m[0x598+i]});if(hp<min){min=hp;best={seed:seedFile,aim,jump,inputs:inputs.map(a=>a.slice()),hits:hits.slice()};console.log(JSON.stringify({start,aim,jump,min,hits}));}}old[i]=hp;}
  if(min===0)break outer;
 }
}
fs.writeFileSync(path.join(out,'rock-nearby-route.json'),JSON.stringify(best||{found:false}));console.log(JSON.stringify(best?{...best,inputs:best.inputs.length}:{found:false}));
