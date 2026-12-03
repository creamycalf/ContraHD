'use strict';const {fs,path,O,OLD,core,step,enemies,save}=require('./speedrun-core-v073.cjs');const stage=Number(process.argv[2]||4),n=core(),seed=process.argv.includes('--carry')?JSON.parse(fs.readFileSync(path.join(O,`clear${stage-1}.json`))).state:JSON.parse(fs.readFileSync(path.join(OLD,`clear${stage}-seed.json`)));ContraJP.restoreState(n,seed);fs.writeFileSync(path.join(O,`clear${stage}-seed.json`),JSON.stringify(seed));const inputs=[];let targetSlot=-1,lastScreen=-1,lastTarget='',shootClock=0;
function policy(f,variant=0){
 const m=n.cpu.mem,e=enemies(n),boss=!!(m[0x40]&128),h=f%2===0?[1]:[];let tx=128,duck=false;
 if(m[0x2c]!==4)return m[0x25]?[3]:[];
 if(!boss){
  if(m[0x64]!==lastScreen){targetSlot=-1;lastScreen=m[0x64];}
  let t=e.find(x=>x.i===targetSlot&&x.t===20&&x.r<6);
  if(!t){t=e.filter(x=>x.t===20&&x.r<6).sort((a,b)=>Math.abs(128+(a.x-128)*3-m[0x334])-Math.abs(128+(b.x-128)*3-m[0x334]))[0];targetSlot=t?.i??-1;}
  if(m[0x6a]||!t){h.push(4);return h;}
  duck=t.y>=112;const high=t.y<100;tx=Math.round(128+(t.x-128+(high?0:duck?1:-1))*64/22);
  if(high){if(!(m[0xa0]&1)&&f%2===0)h.push(0);if(Math.abs(m[0x31a]-(t.y+42))>8){const b=h.indexOf(1);if(b>=0)h.splice(b,1);}}
  // Probe nearby native aim positions, without changing the target to a
  // different enemy or restarting a blind scale/crouch cycle.
  tx+=variant===1?-5:variant===2?5:0;
 }else{
  const plates=e.filter(x=>x.t===10&&x.hp&&x.hp<240),gems=e.filter(x=>x.t===28&&x.r<5&&x.trueHP>0),core=e.find(x=>x.t===8&&x.hp&&x.hp<240),t=plates.sort((a,b)=>Math.abs(a.x-m[0x334])-Math.abs(b.x-m[0x334]))[0]||gems.sort((a,b)=>Math.abs(a.anchor-m[0x334])-Math.abs(b.anchor-m[0x334]))[0]||core;
  tx=t?(t.t===28?t.anchor:t.x):128;h.push(4);
  if(t?.t===28&&!(m[0xa0]&1)&&f%2===0)h.push(0);
 }
 if(m[0x334]<tx-1)h.push(7);else if(m[0x334]>tx+1)h.push(6);else if(duck)h.push(5);
 if(variant===3&&!(m[0xa0]&1))h.push(0);
 if(variant===4){for(const b of [4,7,6]){const i=h.indexOf(b);if(i>=0)h.splice(i,1);}h.push(5);}
 return h;
}
function merit(life,startHP,startCount){const m=n.cpu.mem,e=enemies(n),wall=e.filter(x=>x.t===20&&x.r<6),hp=wall.reduce((s,x)=>s+x.hp,0),bossHP=e.filter(x=>x.t===28&&x.r<5).reduce((s,x)=>s+x.trueHP,0);return (m[0x30]===stage?1e8:0)+(m[0x64]-lastScreen)*10000+(m[0x6a]?3000:0)+(startCount-wall.length)*500+(startHP-hp)*15-bossHP*5+(m[0x90]===2||m[0x32]<life?-100000:0);}
for(let f=0;f<11000;){
 const m=n.cpu.mem;if(m[0x30]===stage||m[0x38])break;
 const e=enemies(n);policy(f);const baseState=structuredClone(n.toJSON()),slot=targetSlot,scr=lastScreen,life=m[0x32],wall=e.filter(x=>x.t===20&&x.r<6),hp=wall.reduce((s,x)=>s+x.hp,0);let chosen=0,best=-Infinity;
 for(let v=0;v<5;v++){
  ContraJP.restoreState(n,structuredClone(baseState));targetSlot=slot;lastScreen=scr;
  for(let k=0;k<64;k++){step(n,policy(f+k,k<24?v:0));if(n.cpu.mem[0x90]===2||n.cpu.mem[0x32]<life||n.cpu.mem[0x30]!==stage-1)break;}
  const s=merit(life,hp,wall.length)-v*.1;if(s>best){best=s;chosen=v;}if(v===0&&n.cpu.mem[0x90]!==2&&n.cpu.mem[0x32]===life)break;
 }
 ContraJP.restoreState(n,structuredClone(baseState));targetSlot=slot;lastScreen=scr;
 for(let k=0;k<(chosen?8:40);k++,f++){const h=policy(f,chosen);step(n,h);inputs.push(h);if(n.cpu.mem[0x30]!==stage-1||n.cpu.mem[0x38])break;}
 if(f%240<16){console.log('RUN',stage,f,n.cpu.mem[0x64],n.cpu.mem[0x334],n.cpu.mem[0x32],JSON.stringify(enemies(n).filter(x=>[20,10,28,8].includes(x.t))));save(stage,n,inputs);}
}
console.log('FINAL',JSON.stringify({...save(stage,n,inputs),inputs:undefined,state:undefined}));
