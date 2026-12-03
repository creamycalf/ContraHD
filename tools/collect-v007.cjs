'use strict';
// Capture real ROM states using controller input only. Never edit game RAM.
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');
require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),out=path.join(__dirname,'fixtures-v007');
fs.mkdirSync(out,{recursive:true});
const rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'));
const pad=jsnes.Controller,records=[],states=new Set();
function core(name){const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures-v006',name+'.json'))));for(let b=0;b<8;b++)n.buttonUp(1,b);return n;}
function save(n,name,extra={}){if(states.has(name))return;states.add(name);fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(n.toJSON()));const m=n.cpu.mem;records.push({name,player:{state:m[0x90],aim:m[0xc2],sequence:m[0xbc],jump:m[0xa0],fall:m[0xa4],water:m[0xb2],death:m[0xb4],x:m[0x334],y:m[0x31a]},...extra});}
const scenarios=[
 ['idle','run',[],8],['idleleft','run',['LEFT'],8],['aimup','run',['UP'],8],['aimupleft','run',['LEFT','UP'],8],
 ['aimrun','run',['RIGHT','UP','B'],12],['aimrunleft','run',['LEFT','UP','B'],12],['prone','run',['DOWN','B'],8],
 ['jumpflat','run',['A','B'],12],['jumpup','run',['A','UP','B'],12],['jumpdiag','run',['A','UP','RIGHT','B'],12],
 ['jumpdown','run',['A','DOWN','B'],12],['jumpdowndiag','run',['A','DOWN','RIGHT','B'],12],
 ['waterup','water',['UP','B'],8],['waterleft','water',['LEFT','B'],8],['submerged','water',['DOWN'],35]
];
for(const [name,seed,buttons,frames]of scenarios){const n=core(seed);for(const b of buttons)n.buttonDown(1,pad['BUTTON_'+b]);for(let f=0;f<frames;f++){if(f===2)n.buttonUp(1,pad.BUTTON_A);n.frame();}save(n,name,{buttons:buttons.filter(b=>b!=='A')});}
const observed=new Map();
for(const [seed,mode] of [['run',0],['run',1],['run',2],['run',3],['run',4],['water',0],['turret',0],['turret',1],['turret',2],['combat',0]]){
 const n=core(seed);
 for(let f=0;f<2400;f++){
  for(let b=0;b<8;b++)n.buttonUp(1,b);
  if(seed==='run'){const turn=mode>=2?([70,90,95][mode-2]):150;if(f<turn)n.buttonDown(1,pad.BUTTON_RIGHT);if(mode===1){n.buttonDown(1,pad.BUTTON_B);if(f%120===30)n.buttonDown(1,pad.BUTTON_A)}else if(f>=turn)n.buttonDown(1,pad.BUTTON_LEFT);}
  else if(seed==='turret'&&mode){n.buttonDown(1,pad.BUTTON_RIGHT);n.buttonDown(1,pad.BUTTON_B);if(mode===1)n.buttonDown(1,pad.BUTTON_UP);if(mode===2&&f%80<2)n.buttonDown(1,pad.BUTTON_A);}
  else{if(f%400<200)n.buttonDown(1,pad.BUTTON_B);if(f%400>=200&&f%400<300)n.buttonDown(1,pad.BUTTON_UP);if(f%400>=300)n.buttonDown(1,pad.BUTTON_DOWN);}
  n.frame();const m=n.cpu.mem;
  if(m[0x90]===2&&ContraJP.getPlayer(n.ppu))save(n,(m[0xb4]&2)?'deathright':'deathleft',{seed,frame:f});
  if(m[0xb2]&128&&ContraJP.getPlayer(n.ppu))save(n,'waterexit',{seed,frame:f,buttons:['RIGHT']});
  if(m[0x90]===1&&m[0xa4]&&!m[0xa0]&&!m[0xb2]&&ContraJP.getPlayer(n.ppu))save(n,'fall',{seed,frame:f});
  for(let slot=0;slot<16;slot++){
   const type=m[0x528+slot],routine=m[0x4b8+slot],code=m[0x30a+slot];
   if(![4,5,6,7].includes(type)||!routine)continue;
   const key=`${type}-${routine}-${code}-${m[0x568+slot]}-${m[0x5b8+slot]}`;
   if(!observed.has(key))observed.set(key,{type,routine,code,phase:m[0x568+slot],aim:m[0x5b8+slot],attributes:m[0x5a8+slot],seed,frame:f});
   const visible=ContraJP.getEntity(n.ppu,slot+10);
   if(visible&&[5,6].includes(type))save(n,`enemy${type}code${code}routine${routine}`,{seed,frame:f,slot});
   if([4,7].includes(type)&&routine>=3&&routine<=7)save(n,`turret${type}routine${routine}phase${m[0x568+slot]}`,{seed,frame:f,slot});
  }
 }
}
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify({inputOnly:true,records,enemyStates:[...observed.values()]},null,2));
console.log(JSON.stringify({fixtures:records.length,player:records.filter(r=>!r.name.startsWith('enemy')&&!r.name.startsWith('turret')),enemyStates:observed.size},null,2));
