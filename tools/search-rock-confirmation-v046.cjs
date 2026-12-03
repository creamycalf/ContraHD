'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),read=p=>JSON.parse(fs.readFileSync(path.join(R,p),'utf8')),rom=fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'));
const make=seed=>{const n=new jsnes.NES({emulateSound:false});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,structuredClone(seed));return n},step=(n,h)=>{for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame()};
const route=read('verification-v034/source/route.json'),n=make(read('verification-v034/source/entry-99.json'));
for(let f=0;f<430;f++)step(n,route.inputs[f]);const seed=n.toJSON();fs.writeFileSync(path.join(R,'verification-v046/rock-contact-entry.json'),JSON.stringify(seed));
const report={nativeInputsOnly:true,contacts:[],damage:[],kills:[],cases:0};
for(const target of[64,72,80,88,96])for(const delay of[0,6,12])for(const aim of[[],[4,1],[1],[4,1,'tap']]){
 const q=make(seed),inputs=[],trace=[],damage=[];let oldState=q.cpu.mem[0x90],hp=q.cpu.mem[0x578+4];report.cases++;
 for(let f=0;f<125;f++){
  const m=q.cpu.mem,x=m[0x334],move=f>=delay&&Math.abs(x-target)>1?(x<target?7:6):null,buttons=aim.filter(b=>typeof b==='number'&&!(aim.includes('tap')&&b===1&&f%6>=2)),h=move===null?buttons:[move,...buttons];inputs.push(h);step(q,h);
  const now=m[0x578+4];if(m[0x528+4]===19&&now<hp){damage.push({f,from:hp,to:now,routine:m[0x4b8+4]});report.damage.push({target,delay,aim,...damage[damage.length-1]});if(now===0){report.kills.push({target,delay,aim,damage:damage.slice()});if(report.kills.length===1)fs.writeFileSync(path.join(R,'verification-v046/rock-confirmed-destroy-route.json'),JSON.stringify({seed:'verification-v046/rock-contact-entry.json',inputs}));}}hp=now;
  const near=[];for(let s=0;s<16;s++){const e=s+10,dx=Math.abs(m[0x334]-m[0x334+e]),dy=Math.abs(m[0x31a]-m[0x31a+e]);if(m[0x4b8+s]&&dx<36&&dy<42)near.push({slot:s,type:m[0x528+s],routine:m[0x4b8+s],hp:m[0x578+s],collision:m[0x598+s],dx,dy});}
  trace.push({f,state:m[0x90],player:[m[0x334],m[0x31a]],respawn:m[0xae],barrier:m[0xb0],near});if(trace.length>6)trace.shift();
  if(oldState===1&&m[0x90]===2&&near.some(e=>e.type===19&&e.collision===14)&&!near.some(e=>e.type!==19)){
   report.contacts.push({target,delay,aim,trace:trace.slice()});if(report.contacts.length===1)fs.writeFileSync(path.join(R,'verification-v046/rock-isolated-contact-route.json'),JSON.stringify({seed:'verification-v046/rock-contact-entry.json',inputs}));
  }
  oldState=m[0x90];if(oldState!==1)break;
 }
}
report.passed=report.contacts.length>0&&report.damage.length>0;fs.writeFileSync(path.join(R,'verification-v046/rock-confirmation-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({cases:report.cases,contacts:report.contacts.length,damage:report.damage.length,kills:report.kills}));
