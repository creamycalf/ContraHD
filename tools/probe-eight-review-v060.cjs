'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/visual-review-v060/source');fs.mkdirSync(O,{recursive:true});
const n=new jsnes.NES({sampleRate:48000,emulateSound:true,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v060/resources/app/private/local-game.nes')));
const rows=[];
for(let stage=1;stage<=8;stage++){
 const route=stage===1?'verification-v013/source/final-replay.json':stage===2?'video/enhanced-v060/source/stage2-route-fast.json':stage===3?'verification-v034/source/route.json':`verification-v035/source/stage-${stage}-route.json`;
 const rr=JSON.parse(fs.readFileSync(path.join(R,route))),seed=stage===1?'tools/stage-1.json':`art/v048-entries/entry-${stage}.json.gz`;
 ContraJP.restoreState(n,JSON.parse(seed.endsWith('.gz')?zlib.gunzipSync(fs.readFileSync(path.join(R,seed))):fs.readFileSync(path.join(R,seed))));
 const initialLives=n.cpu.mem[0x32]+1;let last='',marks=[],f=0;
 const end=stage<=2?960:Math.min(rr.inputs.length,3000);
 for(;f<end;f++){for(let b=0;b<8;b++)rr.inputs[f].includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();const m=n.cpu.mem,k=[m[0x30],m[0x2c],m[0x64],m[0x32],m[0x38]].join('/');if(k!==last){marks.push({f,key:k});last=k;}if(m[0x38]){f++;break;}}
 rows.push({stage,seed,route,initialLives,inputFrames:f,marks,final:{stage:n.cpu.mem[0x30]+1,screen:n.cpu.mem[0x64],reserves:n.cpu.mem[0x32],gameOver:n.cpu.mem[0x38]}});
}
fs.writeFileSync(path.join(O,'planned-routes.json'),JSON.stringify(rows,null,2));console.log(JSON.stringify(rows.map(({marks,...r})=>r),null,2));
