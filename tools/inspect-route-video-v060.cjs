'use strict';const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/enhanced-v060/source'),n=new jsnes.NES({sampleRate:48000,emulateSound:true,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes')));
ContraJP.restoreState(n,JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(R,'art/v048-entries/entry-2.json.gz')))));
const replay=JSON.parse(fs.readFileSync(path.join(O,'route2-0-8.json')));let last=n.cpu.mem[0x32],history=[];
for(let f=0;f<replay.inputs.length;f++){
 const m=n.cpu.mem,h=replay.inputs[f],enemies=Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],v:m[0x5b8+i],hp:m[0x578+i],collision:m[0x588+i]})).filter(e=>e.r);
 history.push({f,h,player:{x:m[0x334],y:m[0x31a],state:m[0x90],pose:m[0x300]},enemies});if(history.length>15)history.shift();
 for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
 if(m[0x32]!==last||m[0x38]){console.log(JSON.stringify(history));last=m[0x32];}
 if(m[0x38])break;
}
