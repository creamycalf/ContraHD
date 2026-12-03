/* Controller-only route search. Backtracking restores unmodified native states;
 * it never teleports actors or changes lives, weapons, enemies or collision. */
'use strict';const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v013/source');
const rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),pad=jsnes.Controller,n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);
const start=JSON.parse(fs.readFileSync(path.join(out,'finish-12.json')));ContraJP.restoreState(n,start);
let inputs=[],milestones=[],lastScreen=-1,stuck=0,lastProgress=-1;
const position=()=>{const m=n.cpu.mem;return m[0x64]*256+m[0x65]+m[0x334]};
function buttons(f,jumpAt,dir=1,aim=0){return [...(dir?[dir===1?pad.BUTTON_RIGHT:pad.BUTTON_LEFT]:[]),...(f%8<3?[pad.BUTTON_B]:[]),...(f>=jumpAt&&f<jumpAt+2?[pad.BUTTON_A]:[]),...(aim?[pad.BUTTON_UP]:[])]}
function step(held){for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame()}
for(let iteration=0;iteration<360;iteration++){
 const state=n.toJSON(),base=position(),life=n.cpu.mem[0x32],choices=[];
 for(const jumpAt of [-100,0,8,16,24,32,48,64])for(const dir of [1,0,-1]){
  ContraJP.restoreState(n,state);let dead=false,max=base;
  for(let f=0;f<60;f++){step(buttons(f,jumpAt,dir));if(n.cpu.mem[0x90]===2||n.cpu.mem[0x38]){dead=true;break}max=Math.max(max,position())}
  const m=n.cpu.mem,score=(dead?-100000:0)+(m[0x30]>0?100000:0)+(position()-base)*10+(max-base)*2+(m[0xa0]?-5:0)-Math.max(0,m[0x31a]-180)*.2;
  choices.push({jumpAt,dir,score,progress:position(),y:m[0x31a],dead});
 }
 choices.sort((a,b)=>b.score-a.score);const best=choices[0];ContraJP.restoreState(n,state);
 for(let f=0;f<15;f++){const held=buttons(f,best.jumpAt,best.dir);inputs.push(held);step(held);}
 const m=n.cpu.mem,p=position();if(p<=lastProgress)stuck++;else stuck=0;lastProgress=p;
 if(m[0x64]!==lastScreen||iteration%12===0){const name='finish2-'+iteration;fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(n.toJSON()));fs.writeFileSync(path.join(out,name+'.u32'),Buffer.from(Uint32Array.from(n.ppu.buffer).buffer));milestones.push({name,iteration,progress:p,screen:m[0x64],x:m[0x334],y:m[0x31a],life:m[0x32]});lastScreen=m[0x64];console.log(JSON.stringify({iteration,p,life:m[0x32],best,stuck}));}
 if(m[0x30]>0||m[0x38]||stuck>15)break;
}
fs.writeFileSync(path.join(out,'finish2-inputs.json'),JSON.stringify({seed:'finish-12',inputs,milestones},null,2));
