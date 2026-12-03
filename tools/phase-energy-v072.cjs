'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source'),j=JSON.parse(fs.readFileSync(path.join(O,'guided6.json'))),n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;
let inputs=j.inputs.slice(),anchor=structuredClone(j.state);
const world=m=>m[0x64]*256+m[0x65]+m[0x334];
for(let round=0;round<16;round++){
 let best=null;const start=world(anchor.cpu.mem),reserve=anchor.cpu.mem[0x32];
 for(const retreat of [0,24])for(let wait=0;wait<128;wait+=16){
  ContraJP.restoreState(n,structuredClone(anchor));const local=[];
  for(let f=0;f<retreat+wait+900;f++){
   const m=n.cpu.mem,h=f%6===0?[1]:[];
   if(f<retreat)h.push(6);else if(f<retreat+wait)h.push(5);else{h.push(7);if(m[0x31a]>=64&&!(m[0xa0]&1)&&f%2===0)h.push(0);}
   for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();local.push(h);
   if(m[0x32]<reserve-2||m[0x38])break;
   const p=world(m),score=p+.15*(196-m[0x31a])-(reserve-m[0x32])*96;
   if(m[0x90]===1&&!(m[0xa0]&1)&&score>start+.15*(196-anchor.cpu.mem[0x31a])+4&&(!best||score>best.score))best={score,p,retreat,wait,y:m[0x31a],state:structuredClone(n.toJSON()),inputs:local.slice()};
   if(m[0x64]>=12||m[0x30]!==5)break;
  }
 }
 if(!best){console.log('NO_PROGRESS',round,start);break;}
 inputs.push(...best.inputs);anchor=best.state;j.inputs=inputs;j.state=anchor;fs.writeFileSync(path.join(O,'guided6.json'),JSON.stringify(j));console.log(JSON.stringify({round,start,p:best.p,y:best.y,wait:best.wait,retreat:best.retreat,frames:inputs.length,screen:anchor.cpu.mem[0x64]}));
 if(anchor.cpu.mem[0x64]>=12||anchor.cpu.mem[0x30]!==5)break;
}
