'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(R,p),'utf8'));
const route=read('verification-v034/source/route.json'),n=new jsnes.NES({emulateSound:false});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes')));ContraJP.restoreState(n,read('verification-v034/source/entry-99.json'));
const rows=[];
for(let f=0;f<800;f++){
 const held=route.inputs[f]||[];for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
 if(f>=460&&f<500||f>=540&&f<565){const m=n.cpu.mem;rows.push({f,state:m[0x90],position:[m[0x334],m[0x31a]],timers:Array.from(m.slice(0xa0,0xb5)),near:Array.from({length:16},(_,s)=>({s,type:m[0x528+s],routine:m[0x4b8+s],collision:m[0x598+s],hp:m[0x578+s],dx:Math.abs(m[0x334]-m[0x334+s+10]),dy:Math.abs(m[0x31a]-m[0x31a+s+10])})).filter(e=>e.routine&&e.dx<28&&e.dy<36)});}
}
fs.writeFileSync(path.join(R,'verification-v046/rock-immunity-trace.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows.filter(r=>r.near.some(e=>e.type===19)).slice(0,14)));
