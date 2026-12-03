/* Produce replayable, input-only stage-one observations. No RAM pokes. */
'use strict';const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v013/source');fs.mkdirSync(out,{recursive:true});
const rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),pad=jsnes.Controller;
const rows=[];
for(const period of [48,56,64,72,80,90,110,140]){
 const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,'stage-1.json'))));
 let scroll=0,last=n.cpu.mem[0xfd],max=0,deaths=0,prevState=n.cpu.mem[0x90];const marks=[],inputs=[];
 for(let f=0;f<4200;f++){
  const held=[pad.BUTTON_RIGHT,...(f%8<3?[pad.BUTTON_B]:[]),...(f%period<2?[pad.BUTTON_A]:[])];inputs.push(held);
  for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
  const m=n.cpu.mem,dx=(m[0xfd]-last+256)%256;if(dx<8)scroll+=dx;last=m[0xfd];max=Math.max(max,scroll);
  if(m[0x90]===2&&prevState!==2)deaths++;prevState=m[0x90];
  if(scroll>=marks.length*256){const name=`route-${period}-${marks.length}`;fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(n.toJSON()));fs.writeFileSync(path.join(out,name+'.u32'),Buffer.from(Uint32Array.from(n.ppu.buffer).buffer));marks.push({name,f,scroll,x:m[0x334],y:m[0x31a],state:m[0x90]});}
  if(m[0x30]!==0||m[0x18]!==5)break;
 }
 const row={period,max,deaths,stage:n.cpu.mem[0x30],marks};rows.push(row);console.log(JSON.stringify(row));fs.writeFileSync(path.join(out,'inputs-'+period+'.json'),JSON.stringify(inputs));
}
fs.writeFileSync(path.join(out,'exploration.json'),JSON.stringify(rows,null,2));
