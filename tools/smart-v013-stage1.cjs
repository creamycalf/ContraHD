/* Native collision observations drive controller inputs only. */
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v013/source'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),pad=jsnes.Controller,results=[];
function code(m,x,y){if(x<0||x>255||y<0||y>=224)return 0;let sy=y+m[0xfc];if(sy>=240)sy+=16;const sx=x+m[0xfd],t=(m[0xff]&1)^(sx>=256?1:0),o=((sy&255)>>2&60)|((sx&255)>>6)|t*64,shift=6-(((sx&255)>>4&3)*2);return m[0x680+o]>>shift&3}
for(const ahead of [-8,-4,0,4,8]){
 const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(out,'finish-12.json'))));
 const inputs=[],marks=[],trace=[];let lastScreen=-1,cooldown=0,max=0;
 for(let f=0;f<3000;f++){
  const m=n.cpu.mem,x=m[0x334],feet=m[0x31a]+17,ground=!m[0xa0]&&!m[0xa4]&&!m[0xb2],edge=![1,3].includes(code(m,x+ahead,feet+7)),higher=[1,3].includes(code(m,x+ahead,feet-20));
  const jump=ground&&cooldown<=0&&(edge||higher);if(jump)cooldown=5;else cooldown--;
  if(f<200&&f%5===0)trace.push({f,x,y:m[0x31a],jump:!!jump,ground,edge,higher,a0:m[0xa0],a4:m[0xa4],code:code(m,x+ahead,feet+7),screen:m[0x64],offset:m[0x65]});
  const held=[pad.BUTTON_RIGHT,...(f%8<3?[pad.BUTTON_B]:[]),...(jump?[pad.BUTTON_A]:[])];inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
  const p=m[0x64]*256+m[0x65]+m[0x334];max=Math.max(max,p);
  if(m[0x64]!==lastScreen){const name='smart-'+ahead+'-'+f;fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(n.toJSON()));fs.writeFileSync(path.join(out,name+'.u32'),Buffer.from(Uint32Array.from(n.ppu.buffer).buffer));marks.push({name,f,p,screen:m[0x64],x:m[0x334],y:m[0x31a],lives:m[0x32]});lastScreen=m[0x64]}
  if(m[0x30]!==0||m[0x38])break;
 }
 const row={ahead,max,stage:n.cpu.mem[0x30],lives:n.cpu.mem[0x32],gameOver:n.cpu.mem[0x38],marks};results.push(row);console.log(JSON.stringify(row));fs.writeFileSync(path.join(out,'smart-inputs-'+ahead+'.json'),JSON.stringify({seed:'finish-12',inputs,marks,trace}));
}
fs.writeFileSync(path.join(out,'smart-results.json'),JSON.stringify(results,null,2));
