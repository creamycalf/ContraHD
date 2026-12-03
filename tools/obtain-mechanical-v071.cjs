'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v071');
global.jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');vm.runInThisContext(fs.readFileSync(path.join(R,'pc-app/world.js'),'utf8')+';globalThis.WorldSurface=WorldSurface;');
const rom=fs.readFileSync(path.join(R,'dist/ContraHD-PC-v069-99Lives/resources/app/private/local-game.nes'));
const nes=new jsnes.NES({emulateSound:false,onFrame(){}});ContraJP.loadJapan(nes,rom);ContraJP.restoreState(nes,JSON.parse(fs.readFileSync(path.join(R,JSON.parse(fs.readFileSync(path.join(Q,'best-state.json'),'utf8'))[2]),'utf8')));
const surface=new WorldSurface(),pad=jsnes.Controller,inputs=[],report={start:JSON.parse(fs.readFileSync(path.join(Q,'best-state.json'),'utf8'))[2],writes:0,checkpoints:[],final:null};let last=-1,bossStart=-1;
for(let f=0;f<24000;f++){
 const m=nes.cpu.mem,x=m[0x334],feet=m[0x31a]+16,grounded=!(m[0xa0]&1)&&!(m[0xa4]&1),ahead=surface.codeAt(m,Math.min(255,x+14),feet+1),high=surface.codeAt(m,Math.min(255,x+14),feet-12),world=m[100]*256+m[101];
 const buttons=[pad.BUTTON_B];
 if(world<2816)buttons.push(pad.BUTTON_RIGHT);
 if(world<2816&&grounded&&(ahead!==1&&ahead!==3||high===1||high===3))buttons.push(pad.BUTTON_A);
 for(const b of [pad.BUTTON_RIGHT,pad.BUTTON_LEFT,pad.BUTTON_UP,pad.BUTTON_DOWN,pad.BUTTON_A,pad.BUTTON_B])buttons.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
 inputs.push(buttons);nes.frame();
 if(m[100]!==last){last=m[100];console.log(JSON.stringify({f,screen:last,offset:m[101],reserves:m[50],routine:m[44]}));}
 const slot=Array.from({length:16},(_,n)=>n).find(n=>m[0x528+n]===19&&m[0x4b8+n]>0);
 if(m[100]>=11){if(bossStart<0)bossStart=f;if(f-bossStart>=150){fs.writeFileSync(path.join(Q,'native-boss-checkpoint.json'),JSON.stringify(nes.toJSON()));break;}}
 if(slot!==undefined){if(bossStart<0)bossStart=f;const routine=m[0x4b8+slot];if(!report.checkpoints.some(c=>c.routine===routine)){
  const file='native-ufo-routine-'+routine+'.json';fs.writeFileSync(path.join(Q,file),JSON.stringify(nes.toJSON()));report.checkpoints.push({file,f,routine,slot,x:m[0x33e+slot],y:m[0x324+slot]});console.log('Boss',routine,f);
 }if(f-bossStart>=1800)break;}
 if(m[48]!==5||m[56]||m[44]===11)break;
}
report.final={stage:nes.cpu.mem[48],screen:nes.cpu.mem[100],offset:nes.cpu.mem[101],reserves:nes.cpu.mem[50],routine:nes.cpu.mem[44]};fs.writeFileSync(path.join(Q,'native-route.json'),JSON.stringify({...report,inputs}));console.log(JSON.stringify(report));
