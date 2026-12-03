'use strict';
// Offline controller planning. Rollbacks are confined to planning; saved
// inputs replay without state writes in the recording instance.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-clear-v072/source');fs.mkdirSync(O,{recursive:true});
const stage=Number(process.argv.find(x=>x.startsWith('--stage='))?.slice(8)||5),n=new jsnes.NES({emulateSound:false,onFrame(){}});
ContraJP.loadJapan(n,fs.readFileSync(path.join(R,'dist/ContraHD-PC-v072-99Lives/resources/app/private/local-game.nes')));
n.ppu.renderBgScanline=Object.getPrototypeOf(n.ppu).renderBgScanline;
const seed=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(R,`art/v048-entries/entry-${stage}.json.gz`))));
// Same once-only normal new-attempt grant as the user's test build.
seed.cpu.mem[0x32]=98;ContraJP.restoreState(n,seed);
fs.writeFileSync(path.join(O,`stage${stage}-seed.json`),JSON.stringify(n.toJSON()));
const step=h=>{for(let b=0;b<8;b++)h.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();};
const es=()=>{const m=n.cpu.mem;return Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],x:m[0x33e+i],y:m[0x324+i],hp:m[0x578+i]})).filter(e=>e.r);};
const pos=()=>{const m=n.cpu.mem;return stage===3?m[0x64]*240+m[0x65]+208-m[0x31a]:m[0x64]*256+m[0x65]+m[0x334];};
let inputs=[],marks=[],bestP=0,stuck=0,simulated=0;
const resume=process.argv.includes('--resume');if(resume){const j=JSON.parse(fs.readFileSync(path.join(O,`stage${stage}-route.json`)));ContraJP.restoreState(n,j.state);inputs=j.inputs;}
const actions=[];for(const dir of stage===3?[0,1,-1]:[1,0,-1])for(const jump of [-1,0,6,12])actions.push({dir,jump});
function held(a,f){const h=f%8<3?[1]:[];if(a.dir)h.push(a.dir>0?7:6);if(a.jump>=0&&f>=a.jump&&f<a.jump+2)h.push(0);if(a.up)h.push(4);if(a.down)h.push(5);return h;}
const save=completed=>{const m=n.cpu.mem,j={stage,completed,controllerOnly:true,offlineSearch:true,initialLives:99,inputs,marks,simulated,final:{stage:m[0x30]+1,screen:m[0x64],offset:m[0x65],x:m[0x334],y:m[0x31a],routine:m[0x2c],lives:m[0x32]+1,player:m[0x90],enemies:es()},state:n.toJSON()};fs.writeFileSync(path.join(O,`stage${stage}-route.json`),JSON.stringify(j));console.log(JSON.stringify({stage,f:inputs.length,completed,p:pos(),stuck,...j.final}));};
for(let iteration=0;iteration<800;iteration++){
 const m=n.cpu.mem;if(m[0x30]!==stage-1||m[0x18]!==5){save(true);break;}
 const state=structuredClone(n.toJSON()),base=pos(),life=m[0x32],foes=es(),boss=stage===3?m[0x64]>=8:stage===5?m[0x64]>=19:stage===6?m[0x64]>=11:stage===7?m[0x64]>=12:stage===8?m[0x64]>=10:false;
 const options=actions.slice();if(boss)for(const dir of [0,-1,1])for(const jump of [-1,0,20])options.push({dir,jump,up:true},{dir,jump:jump,down:true});
 let selected=null,high=-Infinity;
 for(const a of options){
  ContraJP.restoreState(n,structuredClone(state));let dead=false,max=base;
  for(let f=0;f<(stage===3?100:48);f++){step(held(a,f));simulated++;max=Math.max(max,pos());if(n.cpu.mem[0x90]===2||n.cpu.mem[0x38]||n.cpu.mem[0x32]<life){dead=true;break;}if(n.cpu.mem[0x30]!==stage-1)break;}
  const q=n.cpu.mem,progress=pos(),ground=!(q[0xa0]&1),damage=foes.reduce((sum,e)=>sum+(e.hp>0&&e.hp<200?e.hp-(es().find(t=>t.i===e.i&&t.t===e.t)?.hp||0):0),0);
  let score=(q[0x30]!==stage-1?1e8:0)+(dead?-20000:0)+(q[0x32]-life)*3000+(progress-base)*8+(max-base)*1+(ground?16:0)-Math.max(0,q[0x31a]-205)*2;
  if(boss)score+=damage*14;
  if(stage===3){score+=ground?16:0;score-=Math.abs(q[0x334]-128)*.015;}
  if(stuck>8)score+=damage*5;
  if(score>high){high=score;selected=a;}
 }
 ContraJP.restoreState(n,structuredClone(state));
 for(let f=0;f<24;f++){const h=held(selected,f);inputs.push(h);step(h);if(n.cpu.mem[0x30]!==stage-1||n.cpu.mem[0x38])break;}
 const p=pos();if(p>bestP+2){bestP=p;stuck=0;}else stuck++;
 if(iteration%8===0||n.cpu.mem[0x64]!==m[0x64]){marks.push({f:inputs.length,p,action:selected,score:high});save(false);}
 if(n.cpu.mem[0x30]!==stage-1||n.cpu.mem[0x18]!==5){save(true);break;}
 if(n.cpu.mem[0x38]||stuck>90){save(false);break;}
}
save(n.cpu.mem[0x30]!==stage-1||n.cpu.mem[0x18]!==5);
