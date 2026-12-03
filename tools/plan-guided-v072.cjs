'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source'),stage=Number(process.argv.find(x=>x.startsWith('--stage='))?.slice(8)||3),mfile=path.join(O,`guided${stage}.json`);
const n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;
const seed=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(R,`art/v048-entries/entry-${stage}.json.gz`))));seed.cpu.mem[0x32]=98;ContraJP.restoreState(n,seed);fs.writeFileSync(path.join(O,`guided${stage}-seed.json`),JSON.stringify(n.toJSON()));
const data=fs.readFileSync(path.join(O,'reference-ram.bin')),refs=Array.from({length:data.length/2048},(_,i)=>data.subarray(i*2048,(i+1)*2048)),entries=JSON.parse(fs.readFileSync(path.join(O,'reference-entries.json'))),start=entries[stage-1].frame,end=(entries[stage]?.frame||31745);
const movie=fs.readFileSync(path.join(O,'reference-contra.fm2'),'utf8').split(/\r?\n/).filter(x=>x.startsWith('|')).map(x=>Array.from(x.split('|')[2]).flatMap((v,i)=>v==='.'?[]:[7-i]));
let inputs=[],cursor=start,simulated=0,adjustments=0,lastP=-1,stuck=0,marks=[];
const es=()=>{const m=n.cpu.mem;return Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i]})).filter(e=>e.r);};
const step=h=>{for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();};
const progress=m=>stage===3?m[0x64]*240+m[0x65]+208-m[0x31a]:[2,4].includes(stage)?m[0x64]*256:m[0x64]*256+m[0x65]+m[0x334];
const distance=(a,b)=>Math.abs(progress(a)-progress(b))*2+Math.abs(a[0x31a]-b[0x31a])*.35+Math.abs(a[0x334]-b[0x334])*.6+(a[0x90]!==b[0x90]?30:0)+((a[0xa0]&1)!==(b[0xa0]&1)?12:0)+(a[0x2c]!==b[0x2c]?30:0)+(a[0x40]!==b[0x40]?120:0);
const align=(wide=false)=>{const m=n.cpu.mem;let best=Infinity,at=cursor;for(let i=Math.max(start,cursor-(wide?800:progress(refs[cursor])-progress(m)>80?1000:0));i<Math.min(end,cursor+(wide?800:100));i++){const ref=refs[i];if(ref[0x30]!==stage-1)continue;const score=distance(m,ref)+Math.abs(i-cursor)*.06;if(score<best){best=score;at=i;}}cursor=at;};
align(true);
if(process.argv.includes('--resume')){const j=JSON.parse(fs.readFileSync(mfile));ContraJP.restoreState(n,j.state);inputs=j.inputs;cursor=j.cursor;marks=j.marks;}
const save=()=>{const m=n.cpu.mem,j={stage,completed:m[0x30]!==stage-1||m[0x18]===6,cursor,inputs,marks,simulated,adjustments,controllerOnly:true,offlineSearch:true,initialLives:99,final:{main:m[0x18],stage:m[0x30]+1,screen:m[0x64],offset:m[0x65],x:m[0x334],y:m[0x31a],reserves:m[0x32],over:m[0x38],enemies:es()},state:n.toJSON()};fs.writeFileSync(mfile,JSON.stringify(j));console.log(JSON.stringify({...j,inputs:undefined,state:undefined,marks:undefined}));};
function fallback(f){const m=n.cpu.mem,h=f%8<3?[1]:[],targets=es().filter(e=>e.hp&&e.hp<220&&![1,5,11,12,17].includes(e.t)),t=targets.sort((a,b)=>b.hp-a.hp)[0];if(stage===3){if(m[0x334]<120)h.push(7);else if(m[0x334]>136)h.push(6);h.push(4);if(f%55<2)h.push(0);return h;}if(t){const dx=t.x-m[0x334],dy=t.y-m[0x31a];if(Math.abs(dx)>18)h.push(dx>0?7:6);if(dy<-20)h.push(4);if(dy>25)h.push(5);if(Math.abs(dx)<55&&Math.abs(dy)<24)h.splice(h.indexOf(dx>0?7:6),1);}else h.push(7);if(f%72<2)h.push(0);return h;}
function hFor(f,variant){let h=(movie[Math.min(end-1,cursor+f)-1]||[]).slice();if(cursor>=end-100)h=fallback(inputs.length+f);if(f<12&&variant){if(variant===1)h=[...h.filter(b=>![4,7,6,0].includes(b)),5];if(variant===2)h=[...h.filter(b=>![5].includes(b)),0];if(variant===3)h=[...h.filter(b=>![5,4,7,6].includes(b)),6,0];if(variant===4)h=[...h.filter(b=>![5,4,7,6].includes(b)),7,0];if(variant===5)h=h.filter(b=>![4,5,6,7,0].includes(b));if(variant===6)h=[...h.filter(b=>![5,7,6].includes(b)),4];if(variant===7)h=[5,0,...(f%6===0?[1]:[])];if(variant===8)h=[4,7,...(f%6===0?[1]:[])];if(variant===9)h=[4,6,...(f%6===0?[1]:[])];}return [...new Set(h)];}
for(let it=0;it<3000;it++){
 const m=n.cpu.mem;if(m[0x30]!==stage-1||m[0x18]===6||m[0x38])break;
 align();const state=structuredClone(n.toJSON()),life=m[0x32],base=progress(m);let chosen=0,best=-Infinity,baselineBad=false;
 for(let v=0;v<10;v++){
  ContraJP.restoreState(n,structuredClone(state));let dead=false;
  for(let f=0;f<48;f++){step(hFor(f,v));simulated++;if(n.cpu.mem[0x90]===2||n.cpu.mem[0x32]<life||n.cpu.mem[0x38]){dead=true;break;}if(n.cpu.mem[0x30]!==stage-1)break;}
  const q=n.cpu.mem,ref=refs[Math.min(end-1,cursor+48)],score=(q[0x30]!==stage-1?1e7:0)+(dead?-20000:0)+(q[0x32]-life)*2000+(progress(q)-base)*3-distance(q,ref)-v*.02;
  if(score>best){best=score;chosen=v;}if(v===0){baselineBad=dead||score<-120||stuck>15;if(!baselineBad)break;}
 }
 ContraJP.restoreState(n,structuredClone(state));if(chosen)adjustments++;
 for(let f=0;f<12;f++){const h=hFor(f,chosen);inputs.push(h);step(h);if(n.cpu.mem[0x30]!==stage-1||n.cpu.mem[0x38])break;}
 cursor=Math.min(end-1,cursor+12);const p=progress(n.cpu.mem);if(p>lastP+2){lastP=p;stuck=0;}else stuck++;
 if(it%20===0){marks.push({f:inputs.length,cursor,p,chosen,score:best});save();}
 if(stuck>150){save();break;}
}
save();
