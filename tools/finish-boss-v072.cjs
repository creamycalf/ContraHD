'use strict';
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source'),stage=Number(process.argv.find(x=>x.startsWith('--stage='))?.slice(8)||5),file=process.argv.find(x=>x.startsWith('--route='))?.slice(8)||`guided${stage}.json`,j=JSON.parse(fs.readFileSync(path.join(O,file))),n=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});
ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;ContraJP.restoreState(n,j.state);const inputs=j.inputs.slice(),marks=[];let winAt=-1;
const es=()=>{const m=n.cpu.mem;return Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i]})).filter(e=>e.r);};
for(let f=0;f<12000;f++){
 const m=n.cpu.mem,e=es(),h=f%6===0?[1]:[];
 if(stage===3){const tx=128;if(m[0x334]<tx-2)h.push(7);else if(m[0x334]>tx+2)h.push(6);h.push(4);if(f%70===0)h.push(0);}
 if(stage===5){const boss=e.find(e=>e.t===20),tx=boss?.x||128;if(m[0x334]<tx-2)h.push(7);else if(m[0x334]>tx+2)h.push(6);h.push(4);const danger=e.some(t=>t.t===21&&Math.abs(t.x-m[0x334])<20&&Math.abs(t.y-m[0x31a])<25);if(danger&&f%2===0)h.push(0);}
 if(stage===6){const boss=e.find(e=>e.t===19);if(boss){const dx=boss.x-m[0x334];if(dx>0)h.push(7);else h.push(6);if(Math.abs(dx)<70){h.splice(h.indexOf(dx>0?7:6),1);if(boss.y<m[0x31a]-25)h.push(4);}if(Math.abs(dx)<50&&f%48===0)h.push(0);}else h.push(7);}
 if(stage===7){const target=e.filter(t=>[22,23].includes(t.t)&&t.hp&&t.hp<240).sort((a,b)=>a.y-b.y)[0];if(target){const dx=target.x-m[0x334],dy=target.y-m[0x31a];if(Math.abs(dx)>65)h.push(dx>0?7:6);if(dy<-25){h.push(4);if(Math.abs(dx)>15&&!h.includes(7)&&!h.includes(6))h.push(dx>0?7:6);}if(f%62===0)h.push(0);}else h.push(7);}
 if(stage===8){const target=e.find(t=>t.t===22)||e.find(t=>t.t===16);if(target){const dx=target.x-m[0x334],dy=target.y-m[0x31a];if(Math.abs(dx)>50)h.push(dx>0?7:6);else if(dy<-15)h.push(4);if(dy<-15&&Math.abs(dx)>15&&!h.includes(7)&&!h.includes(6))h.push(dx>0?7:6);if(f%70===0)h.push(0);}else h.push(7);}
 if(winAt>=0)h.splice(0,h.length);
 inputs.push(h);for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();
 if(m[0x30]!==stage-1||m[0x18]===6){winAt=winAt<0?f:winAt;if(stage!==8||f-winAt>=1800)break;}
 if(f%300===0){marks.push({f:inputs.length,stage:m[0x30],screen:m[0x64],lives:m[0x32],enemies:es()});console.log(JSON.stringify(marks.at(-1)));}
 if(m[0x38])break;
}
const m=n.cpu.mem,out={stage,completed:m[0x30]!==stage-1||m[0x18]===6,inputs,marks,seed:`video/eight-clear-v072/source/clear${stage}-seed.json`,controllerOnly:true,initialLives:99,final:{main:m[0x18],stage:m[0x30],reserves:m[0x32],over:m[0x38]},state:n.toJSON()};fs.writeFileSync(path.join(O,`clear${stage}.json`),JSON.stringify(out));if(stage!==4)fs.copyFileSync(path.join(O,stage===3?'guided3-seed.json':`guided${stage}-seed.json`),path.join(O,`clear${stage}-seed.json`));console.log('DONE',stage,out.completed,inputs.length,JSON.stringify(out.final));
