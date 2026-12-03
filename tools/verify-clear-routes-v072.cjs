'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source');
const n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;
for(const stage of [1,2]){
 const route=JSON.parse(fs.readFileSync(path.join(R,stage===1?'verification-v013/source/final-replay.json':'video/enhanced-v060/source/stage2-route-fast.json'))),seed=stage===1?JSON.parse(fs.readFileSync(path.join(R,'tools/stage-1.json'))):JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(R,'art/v048-entries/entry-2.json.gz'))));
 if(!process.argv.includes('--normal'))seed.cpu.mem[0x32]=98;ContraJP.restoreState(n,seed);fs.writeFileSync(path.join(O,`clear${stage}-seed.json`),JSON.stringify(n.toJSON()));const inputs=[],marks=[];let last='';
 for(const h of route.inputs){inputs.push(h);for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();const m=n.cpu.mem,k=[m[0x30],m[0x2c],m[0x64],m[0x32],m[0x38]].join('/');if(k!==last){marks.push({f:inputs.length,key:k});last=k;}if(m[0x30]===stage||m[0x38])break;}
 const j={stage,completed:n.cpu.mem[0x30]===stage,inputs,marks,seed:`video/eight-clear-v072/source/clear${stage}-seed.json`,final:{stage:n.cpu.mem[0x30],reserves:n.cpu.mem[0x32],over:n.cpu.mem[0x38]}};fs.writeFileSync(path.join(O,`clear${stage}.json`),JSON.stringify(j));console.log(JSON.stringify({...j,inputs:undefined,marks:undefined}));
}
