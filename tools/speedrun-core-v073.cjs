'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),OLD=path.join(R,'video/eight-clear-v072/source'),O=path.join(R,'video/eight-speedrun-v073/source');fs.mkdirSync(O,{recursive:true});
function core(){const n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v073-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;return n;}
function step(n,h){for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
function enemies(n){const m=n.cpu.mem;return Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i],anchor:m[0x5b8+i],trueHP:m[0x5e8+i]})).filter(e=>e.r);}
function save(stage,n,inputs,extra={}){const m=n.cpu.mem,out={stage,completed:m[0x30]===stage||stage===8&&m[0x18]===6,inputs,controllerOnly:true,state:structuredClone(n.toJSON()),final:{stage:m[0x30],routine:m[0x2c],screen:m[0x64],x:m[0x334],y:m[0x31a],reserves:m[0x32],over:m[0x38]},...extra};fs.writeFileSync(path.join(O,`clear${stage}.json`),JSON.stringify(out));return out;}
const movie=fs.readFileSync(path.join(OLD,'reference-contra.fm2'),'utf8').split(/\r?\n/).filter(x=>x.startsWith('|')).map(x=>Array.from(x.split('|')[2]).flatMap((v,i)=>v==='.'?[]:[7-i]));
const ref=fs.readFileSync(path.join(OLD,'reference-ram.bin'));
module.exports={fs,path,R,OLD,O,core,step,enemies,save,movie,refs:f=>ref.subarray(Math.max(0,f)*2048,(Math.max(0,f)+1)*2048)};
