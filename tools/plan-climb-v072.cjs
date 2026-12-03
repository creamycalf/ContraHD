'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source'),j=JSON.parse(fs.readFileSync(path.join(O,fs.existsSync(path.join(O,'climb3.json'))?'climb3.json':'guided3.json'))),n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;
let beam=[{state:j.state,inputs:j.inputs}],best=beam[0],simulated=0;const seen=new Map();
const step=h=>{for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();simulated++;};
const progress=m=>m[0x64]*240+m[0x65]+208-m[0x31a];
const save=b=>{const m=b.state.cpu.mem;fs.writeFileSync(path.join(O,'climb3.json'),JSON.stringify({stage:3,completed:m[0x30]!==2,inputs:b.inputs,state:b.state,initialLives:99,simulated,controllerOnly:true,offlineSearch:true,final:{screen:m[0x64],offset:m[0x65],x:m[0x334],y:m[0x31a],reserves:m[0x32]}}));console.log(JSON.stringify({f:b.inputs.length,simulated,p:progress(m),screen:m[0x64],y:m[0x31a],x:m[0x334]}));};
for(let it=0;it<100;it++){
 const candidates=[];
 for(const b of beam)for(const dir of [-1,0,1])for(const duration of [16,32,48,64])for(const wait of [0,24,36]){
  if(dir===0&&(duration!==16||wait!==0))continue;
  ContraJP.restoreState(n,structuredClone(b.state));const life=n.cpu.mem[0x32],added=[];let jumped=false,dead=false;
  for(let f=0;f<100;f++){
   const m=n.cpu.mem,h=f%8<3?[1]:[];if(f<duration&&dir)h.push(dir>0?7:6);
   if(!jumped&&f>=wait&&!(m[0xa0]&1)&&!m[0xa4]){h.push(0);jumped=true;}
   if(m[0x64]>=8)h.push(4);
   step(h);added.push(h);if(m[0x90]===2||m[0x32]<life||m[0x38]){dead=true;break;}
   if(f>12&&jumped&&!(m[0xa0]&1)&&!m[0xa4]||m[0x30]!==2)break;
  }
  if(dead)continue;const m=n.cpu.mem,p=progress(m),key=[m[0x64],Math.floor(m[0x65]/8),Math.floor(m[0x334]/12),Math.floor(m[0x31a]/8),m[0x1a]>>6].join('/'),len=b.inputs.length+added.length;
  if(seen.has(key)&&seen.get(key)<=len)continue;seen.set(key,len);candidates.push({state:structuredClone(n.toJSON()),inputs:b.inputs.concat(added),p,score:p*10-len*.035-Math.abs(m[0x334]-(p<1550?143:p<1590?193:p<1850?176:150))*.3});
 }
 candidates.sort((a,b)=>b.score-a.score);beam=[];const bins=new Set();for(const c of candidates){const m=c.state.cpu.mem,key=[Math.floor(c.p/20),Math.floor(m[0x334]/24),m[0x1a]>>6].join('/');if(bins.has(key))continue;bins.add(key);beam.push(c);if(beam.length===2)break;}
 if(!beam.length){save(best);break;}best=beam[0];save(best);
 if(best.state.cpu.mem[0x64]>=8||best.state.cpu.mem[0x30]!==2)break;
}
