/* Offline controller planning with state rollback. The saved route itself is
 * replayed from its untouched native entry, with no mid-run state edits. */
'use strict';const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source'),n=new jsnes.NES({sampleRate:48000,emulateSound:true,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes')));
const seed=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(R,'art/v048-entries/entry-4.json.gz'))));seed.cpu.mem[0x32]=98;ContraJP.restoreState(n,seed);n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;fs.writeFileSync(path.join(O,'clear4-seed.json'),JSON.stringify(n.toJSON()));
function step(h){for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
function enemies(){const m=n.cpu.mem;return Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i]})).filter(e=>e.r);}
function policy(f,variant=0){
 const m=n.cpu.mem,es=enemies(),boss=!!(m[0x40]&128),h=f%8<3?[1]:[];let tx=128;
 if(!boss){
  const targets=es.filter(t=>t.t===20&&t.hp>0&&t.r<6),t=targets.sort((a,b)=>Math.abs(a.x-m[0x334])-Math.abs(b.x-m[0x334]))[0];tx=t?128+(t.x-128)*3:128;
  const bullet=es.some(e=>e.t===1&&e.y>=125&&Math.abs(e.x-m[0x334])<70);
  if(t&&(t.y>=112||bullet)&&!m[0x6a])h.push(5);
  if(m[0x334]<tx-2)h.push(7);else if(m[0x334]>tx+2)h.push(6);
  if(m[0x6a]||!targets.length){h.splice(0,h.length,...h.filter(b=>b!==5&&b!==6&&b!==7));h.push(4);if(m[0x334]<127)h.push(7);else if(m[0x334]>129)h.push(6);return h;}
 }else{
  const t=es.find(t=>[8,10].includes(t.t)&&t.r<=3&&t.hp>0&&t.hp<240);tx=t?t.x:128;
  if(m[0x334]<tx-2)h.push(7);else if(m[0x334]>tx+2)h.push(6);h.push(4);
 }
 if(variant){
  const keep=h.filter(b=>![4,5,6,7].includes(b));h.splice(0,h.length,...keep);
  if(variant===1)h.push(5);
  if(variant===2)h.push(5,6);
  if(variant===3)h.push(5,7);
  if(variant===4)h.push(6);
  if(variant===5)h.push(7);
  if(variant===6)h.push(4);
  if(variant===7)h.push(0,4);
 }
 return h;
}
function score(initial){const m=n.cpu.mem;return (m[0x38]||m[0x90]===2?-1e6:0)+(m[0x32]-initial.life)*1e6+(m[0x30]-3)*1e7+(m[0x64]-initial.screen)*10000+((m[0x6a]?1:0)-initial.clear)*5000+(initial.hp-enemies().filter(e=>[20,8,10].includes(e.t)&&e.r<6).reduce((s,e)=>s+e.hp,0))*10;}
const inputs=[],marks=[];let last='',choices=0;
for(let f=0;f<24000;){
 const m=n.cpu.mem,es=enemies(),danger=es.some(e=>([1,17,18,23].includes(e.t)||m[0x40]&128)&&e.y>120&&Math.abs(e.x-m[0x334])<85);
 let variant=0;
 if(danger&&m[0x90]===1&&!m[0x38]){
  const state=structuredClone(n.toJSON()),initial={life:m[0x32],screen:m[0x64],clear:m[0x6a]?1:0,hp:es.filter(e=>[20,8,10].includes(e.t)&&e.r<6).reduce((s,e)=>s+e.hp,0)};let best=-Infinity;
  for(let v=0;v<8;v++){
   ContraJP.restoreState(n,structuredClone(state));for(let j=0;j<40;j++){step(policy(f+j,j<16?v:0));if(n.cpu.mem[0x38]||n.cpu.mem[0x90]===2)break;}
   const value=score(initial)-v*.001;if(value>best){best=value;variant=v;}if(v===0&&n.cpu.mem[0x90]!==2&&!n.cpu.mem[0x38]&&n.cpu.mem[0x32]===initial.life)break;
  }
  ContraJP.restoreState(n,state);choices++;
 }
 const count=danger?8:8;
 for(let j=0;j<count&&f<24000;j++,f++){
  const h=policy(f,variant);inputs.push(h);step(h);const m=n.cpu.mem,k=[m[0x30],m[0x2c],m[0x64],m[0x32],m[0x38],m[0x40]].join('/');
  if(k!==last){const row={f,key:k};marks.push(row);last=k;}
  if(m[0x30]===4||m[0x38])break;
 }
 if(n.cpu.mem[0x30]===4||n.cpu.mem[0x38])break;
 if(f%240===0)fs.writeFileSync(path.join(O,'search4-progress.json'),JSON.stringify({f,choices,screen:n.cpu.mem[0x64],life:n.cpu.mem[0x32]}));
}
const report={inputs,marks,completed:n.cpu.mem[0x30]===4,seed:'art/v048-entries/entry-4.json.gz',controllerOnly:true,offlineSearch:true,choices,final:{stage:n.cpu.mem[0x30],reserves:n.cpu.mem[0x32],over:n.cpu.mem[0x38]}};
fs.writeFileSync(path.join(O,'clear4.json'),JSON.stringify(report));console.log('DONE',report.completed,inputs.length,JSON.stringify(report.final));
