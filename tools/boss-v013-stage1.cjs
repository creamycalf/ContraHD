/* Replay actual input patterns against the genuine first-stage Boss state. */
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v013/source'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),p=jsnes.Controller,results=[];
for(let mode=0;mode<7;mode++){
 const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(out,'finish2-72.json'))));
 const inputs=[],events=[];let oldHP='';
 for(let f=0;f<1300;f++){
  const held=[...(f%8<3?[p.BUTTON_B]:[]),...(mode===0?[p.BUTTON_RIGHT,p.BUTTON_UP]:mode===1?(f<16?[p.BUTTON_LEFT]:[p.BUTTON_RIGHT,p.BUTTON_UP]):mode===2?[p.BUTTON_RIGHT,...(f%70<2?[p.BUTTON_A]:[])]:mode===3?[p.BUTTON_RIGHT,...(f%50<2?[p.BUTTON_A]:[])]:mode===4?[p.BUTTON_RIGHT,...(f%90<2?[p.BUTTON_A]:[])]:mode===5?(f<24?[p.BUTTON_LEFT]:[p.BUTTON_RIGHT,...(f%70<2?[p.BUTTON_A]:[])]):[p.BUTTON_RIGHT,...(f%75<2?[p.BUTTON_A]:[]),p.BUTTON_UP])];
  inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();const m=n.cpu.mem;
  const hp=Array.from({length:16},(_,s)=>[m[0x528+s],m[0x4b8+s],m[0x578+s]]).filter(x=>x[1]&&![2,5,6].includes(x[0]));
  if(f%60===0||m[0x30]!==0){const name='boss-'+mode+'-'+f;fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(n.toJSON()));fs.writeFileSync(path.join(out,name+'.u32'),Buffer.from(Uint32Array.from(n.ppu.buffer).buffer));events.push({name,f,stage:m[0x30],lives:m[0x32],hp})}
  if(m[0x30]!==0||m[0x38])break;
 }
 const row={mode,stage:n.cpu.mem[0x30],lives:n.cpu.mem[0x32],gameOver:n.cpu.mem[0x38],frames:inputs.length,events};results.push(row);console.log(JSON.stringify(row));fs.writeFileSync(path.join(out,'boss-inputs-'+mode+'.json'),JSON.stringify({seed:'finish2-72',inputs,events}));
 if(n.cpu.mem[0x30]===1)break;
}
fs.writeFileSync(path.join(out,'boss-results.json'),JSON.stringify(results,null,2));
