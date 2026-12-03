'use strict';const {fs,path,R,core,step,enemies,movie,refs}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs');const O=path.join(R,'video/eight-speedrun-v074/source');function save(stage,n,inputs,extra={}){const m=n.cpu.mem,j={stage,completed:m[0x30]===stage,inputs,controllerOnly:true,state:n.toJSON(),final:{stage:m[0x30],routine:m[0x2c],screen:m[0x64],x:m[0x334],y:m[0x31a],reserves:m[0x32],over:m[0x38]},...extra};fs.writeFileSync(path.join(O,'clear'+stage+'.json'),JSON.stringify(j));return j;}
const n=core(),previous=JSON.parse(fs.readFileSync(path.join(O,'clear2.json'))),seed=structuredClone(previous.state);if(!previous.completed)throw Error('Stage2 incomplete');ContraJP.restoreState(n,structuredClone(seed));let inputs=[],resume=null;if(process.argv.includes('--resume')){resume=JSON.parse(fs.readFileSync(path.join(O,'clear3.json')));ContraJP.restoreState(n,resume.state);inputs=resume.inputs;}fs.writeFileSync(path.join(O,'clear3-seed.json'),JSON.stringify(seed));
const progress=m=>m[0x64]*240+m[0x65]+208-m[0x31a],ground=m=>m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6];
const jumps=[];let from=null;
for(let f=7330;f<10200;f++){const a=refs(f-1),b=refs(f);if(ground(a)&&!ground(b))from={f:f-1,x:a[0x334],p:progress(a),input:movie[f-1]};if(from&&ground(b)){jumps.push({...from,end:f,tx:b[0x334],tp:progress(b)});from=null;}}
fs.writeFileSync(path.join(O,'waterfall-guide-jumps.json'),JSON.stringify(jumps,null,2));
for(let f=0;f<2400;f++){const m=n.cpu.mem;if(m[0x30]===2&&m[0x2c]===4&&ground(m))break;step(n,[]);inputs.push([]);}
console.log('START',inputs.length,n.cpu.mem[0x334],progress(n.cpu.mem),JSON.stringify(jumps));
let wi=resume?.waypoint||0;
for(let it=0;it<80;it++){
 const m=n.cpu.mem;if(progress(m)>=1940||m[0x64]>=8||m[0x30]!==2)break;
 const p=progress(m);while(wi<jumps.length&&(jumps[wi].tp<p-3||Math.abs(jumps[wi].tp-p)<=3&&Math.abs(jumps[wi].tx-m[0x334])<8))wi++;
 const w=jumps[wi];if(!w)break;
 const anchor=snapshot(n),life=m[0x32],candidates=[];
 outer:for(const delay of [0,4,8,12,16,24,32,48,64])for(const mode of [3,0,1,2])for(const dx of [0,-3,3,-6,6,-10,10])for(const endDx of [0]){
  ContraJP.restoreState(n,structuredClone(anchor));const hseq=[];let launched=false,landed=false,dead=false,airFrame=0;
  for(let d=0;d<delay;d++){const h=[5,...(d%2===0?[1]:[])];step(n,h);hseq.push(h);if(n.cpu.mem[0x90]===2||n.cpu.mem[0x32]<life){dead=true;break;}}if(dead)continue;
  const takeoff=Math.max(8,Math.min(248,w.x+dx)),target=Math.max(8,Math.min(248,w.tx+endDx));
  for(let f=0;f<180;f++){
   const q=n.cpu.mem;let h=f%2===0?[1]:[];
   if(!launched){if(q[0x334]<takeoff-1)h.push(7);else if(q[0x334]>takeoff+1)h.push(6);h.push(4);if(Math.abs(q[0x334]-takeoff)<=1&&ground(q)){launched=true;airFrame=0;}}
   if(launched){const guide=movie[w.f-1+airFrame]||[];h=guide.filter(b=>b!==1&&b!==0&&b!==5);if(f%2===0)h.push(1);if(!h.includes(4))h.push(4);if(mode===1&&!h.includes(7)&&!h.includes(6)&&airFrame<28)h.push(7);if(mode===2&&airFrame<28){h=h.filter(b=>b!==7&&b!==6);h.push(airFrame%2?6:7);}if(mode===3){h=h.filter(b=>b!==7&&b!==6);if(q[0x334]<target-1)h.push(7);else if(q[0x334]>target+1)h.push(6);}if(airFrame<3)h.push(0);airFrame++;}
   step(n,h);hseq.push(h);
   if(q[0x90]===2||q[0x32]<life||q[0x38]){dead=true;break;}
   if(launched&&f>8&&ground(q)){landed=true;for(let s=0;s<3;s++){step(n,[]);hseq.push([]);if(!ground(n.cpu.mem)){landed=false;break;}}break;}
  }
   const q=n.cpu.mem,pp=progress(q);if(!dead&&landed&&(pp>=w.tp-3||pp>=p+16)&&(w.tp>p+3||Math.abs(q[0x334]-w.tx)<10)){candidates.push({inputs:hseq,state:snapshot(n),p:pp,x:q[0x334],score:hseq.length+Math.abs(q[0x334]-w.tx)*.2});if(dx===0&&endDx===0)break outer;}
 }
 candidates.sort((a,b)=>a.score-b.score);const best=candidates[0];
 if(!best){console.log('BLOCKED',it,wi,p,w);ContraJP.restoreState(n,structuredClone(anchor));break;}
 ContraJP.restoreState(n,best.state);inputs.push(...best.inputs);if(best.p>=w.tp-3)wi++;console.log('JUMP',it,wi,inputs.length,best.p,best.x,n.cpu.mem[0x32]);save(3,n,inputs,{waypoint:wi,zeroDeaths:true,guide:'reference-contra.fm2'});
}
console.log('FINAL',JSON.stringify({...save(3,n,inputs,{waypoint:wi,zeroDeaths:n.cpu.mem[0x32]>=seed.cpu.mem[0x32],guide:'reference-contra.fm2'}),inputs:undefined,state:undefined}));
