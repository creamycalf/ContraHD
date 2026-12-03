'use strict';
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v070');
global.jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const nes=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(nes,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v069-99Lives/resources/app/private/local-game.nes')));ContraJP.restoreState(nes,JSON.parse(fs.readFileSync(path.join(Q,'native-ufo-routine-5.json'),'utf8')));
const pad=jsnes.Controller,inputs=[],states=[],seen=new Set();let defeated=false;
for(let f=0;f<12000;f++){
 const m=nes.cpu.mem,slot=Array.from({length:16},(_,n)=>n).find(n=>m[0x528+n]===20&&m[0x4b8+n]),r=slot===undefined?0:m[0x4b8+slot],tx=slot===undefined?192:m[0x33e+slot],px=m[0x334],buttons=[pad.BUTTON_B];
 if(r>=10)defeated=true;
 if(defeated)buttons.push(pad.BUTTON_RIGHT);else if(Math.abs(tx-px)>3)buttons.push(tx<px?pad.BUTTON_LEFT:pad.BUTTON_RIGHT);else buttons.push(pad.BUTTON_UP);
 for(let b=0;b<8;b++)buttons.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
 inputs.push(buttons);nes.frame();
 if(!seen.has(r)){seen.add(r);const name='native-ufo-fight-'+r+'.json';fs.writeFileSync(path.join(Q,name),JSON.stringify(nes.toJSON()));states.push({f,routine:r,file:name});}
 if(defeated&&f%30===0&&r>=10&&r<=12){const name='native-ufo-exit-'+f+'.json';fs.writeFileSync(path.join(Q,name),JSON.stringify(nes.toJSON()));states.push({f,routine:r,file:name});}
 if(m[48]!==4||m[56])break;
}
fs.writeFileSync(path.join(Q,'native-fight.json'),JSON.stringify({start:'native-ufo-routine-5.json',inputs,states,defeated,final:{stage:nes.cpu.mem[48],screen:nes.cpu.mem[100],routine:nes.cpu.mem[44],reserves:nes.cpu.mem[50]}}));
