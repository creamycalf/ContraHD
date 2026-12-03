'use strict';
// Read-only observation of the unmodified Japanese ROM, real controller input.
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v019/source');fs.mkdirSync(O,{recursive:true});const n=new jsnes.NES({emulateSound:true,onFrame:()=>{}});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes')));ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(R,'tools/stage-7.json'))));
const inputs=[],seen=new Set(),states=[],screenSet=new Set();
for(let f=0;f<5000;f++){
 const m=n.cpu.mem,held=[];if(f%8<3)held.push(jsnes.Controller.BUTTON_B);held.push(jsnes.Controller.BUTTON_RIGHT);if(f%64<2)held.push(jsnes.Controller.BUTTON_A);
 inputs.push(held);for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();screenSet.add(m[0x64]);
 const hazards=[];for(let i=0;i<16;i++)if([16,17,18].includes(m[0x528+i])&&m[0x4b8+i])hazards.push({slot:i,type:m[0x528+i],routine:m[0x4b8+i],attr:m[0x5a8+i],x:m[0x33e+i],y:m[0x324+i],vars:[m[0x5b8+i],m[0x5c8+i],m[0x5d8+i],m[0x5e8+i]]});
 if(f%30===0||hazards.some(h=>!seen.has(h.type+'/'+h.routine+'/'+h.y))){const key='run-'+f;for(const h of hazards)seen.add(h.type+'/'+h.routine+'/'+h.y);if(hazards.length){states.push({name:key,f,screen:m[0x64],offset:m[0x65],hazards});fs.writeFileSync(path.join(O,key+'.json'),JSON.stringify(n.toJSON()));}}
 if(m[0x30]!==6||m[0x2c]>10)break;
}
const report={kind:'native-controller-hangar-probe',frames:inputs.length,screens:[...screenSet],states,inputs,fullStageClear:n.cpu.mem[0x30]===7};fs.writeFileSync(path.join(O,'route.json'),JSON.stringify(report));console.log(JSON.stringify({frames:inputs.length,screens:report.screens,states:states.length,types:[...new Set(states.flatMap(s=>s.hazards.map(h=>h.type)))],poses:[...seen].slice(0,22)}));
