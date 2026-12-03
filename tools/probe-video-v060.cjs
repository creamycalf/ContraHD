'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/enhanced-v060/source');fs.mkdirSync(O,{recursive:true});
const jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const n=new jsnes.NES({sampleRate:48000,emulateSound:true,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes')));
const seed=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(R,'art/v048-entries/entry-1.json.gz'))));ContraJP.restoreState(n,seed);
const first=JSON.parse(fs.readFileSync(path.join(R,'verification-v013/source/final-replay.json')));
console.log('entry',JSON.stringify([0x18,0x2c,0x30,0x32,0x31a,0x334].map(i=>[i,n.cpu.mem[i]])));
function step(held){for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
const marks=[];let last='',f;
for(f=0;f<first.inputs.length;f++){step(first.inputs[f]);const m=n.cpu.mem,k=[m[0x30],m[0x2c],m[0x38],m[0x32]].join('/');if(k!==last){marks.push({f,key:k});last=k;}if(m[0x30]||m[0x38])break;}
fs.writeFileSync(path.join(O,'probe-stage1.json'),JSON.stringify({f,marks,final:{stage:n.cpu.mem[0x30],life:n.cpu.mem[0x32],over:n.cpu.mem[0x38]}}));
console.log('first',JSON.stringify({f,marks,final:{stage:n.cpu.mem[0x30],life:n.cpu.mem[0x32],over:n.cpu.mem[0x38]}}));
if(n.cpu.mem[0x30]===1){
 for(let f=0;f<1000;f++){step([]);if(n.cpu.mem[0x2c]===4&&n.cpu.mem[0x90]===1&&!n.cpu.mem[0xa0])break;}
 fs.writeFileSync(path.join(O,'continuous-stage2-entry.json'),JSON.stringify(n.toJSON()));
 console.log('second-entry',n.cpu.mem[0x32],n.cpu.mem[0x334],n.cpu.mem[0x31a]);
}
