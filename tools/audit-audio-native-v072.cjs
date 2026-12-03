'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source');
for(let stage=1;stage<=8;stage++){
 const route=JSON.parse(fs.readFileSync(path.join(O,`clear${stage}.json`))),seed=JSON.parse(fs.readFileSync(path.join(O,`clear${stage}-seed.json`)));
 let sample=0;const n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){sample++;}});
 ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;ContraJP.restoreState(n,seed);
 const gain=[];let last=-1;
 for(let f=0;f<route.inputs.length;f++){
  const h=route.inputs[f];for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
  const sfx=!!(n.cpu.mem[0x10a]||n.cpu.mem[0x10b]);if(Number(sfx)!==last){gain.push({f,sample,sfx});last=Number(sfx);}
 }
 const m=n.cpu.mem,out={stage,frames:route.inputs.length,samples:sample,finalStage:m[0x30],gameOver:m[0x38],completed:m[0x30]===stage||stage===8&&m[0x18]===6,gain};
 if(!out.completed||out.gameOver)throw Error('Native audio replay mismatch '+stage);
 fs.writeFileSync(path.join(O,`audio-native-gain-${stage}.json`),JSON.stringify(out));console.log('GAIN',stage,out.completed,sample,gain.length);
}
