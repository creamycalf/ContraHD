const {fs,path,O,core,step}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),n=core(),r=JSON.parse(fs.readFileSync(path.join(O,'hangar-forward-checkpoint.json'))),seed=JSON.parse(fs.readFileSync(path.join(O,'clear7-seed.json'))),p=m=>m[0x64]*256+m[0x65]+m[0x334];
outer:for(const rewind of [80,120,160,200]){
 ContraJP.restoreState(n,structuredClone(seed));const prefix=r.inputs.slice(0,r.inputs.length-rewind);for(const h of prefix)step(n,h);const anchor=snapshot(n),life=n.cpu.mem[0x32];console.log('ANCHOR',rewind,p(n.cpu.mem),n.cpu.mem[0x31a]);
 for(const wait of [0,8,16,32,64])for(const aim of [0,4,5]){
  ContraJP.restoreState(n,structuredClone(anchor));const seq=[];let dead=false;
  for(let f=0;f<160+wait;f++){const h=f%2===0?[1]:[];if(f>=wait){h.push(7);if(aim)h.push(aim);}step(n,h);seq.push(h);if(n.cpu.mem[0x90]===2||n.cpu.mem[0x32]<life){dead=true;break;}}
  if(!dead&&p(n.cpu.mem)>2438+24){fs.writeFileSync(path.join(O,'hangar-before-repair.json'),JSON.stringify(r));fs.writeFileSync(path.join(O,'hangar-forward-checkpoint.json'),JSON.stringify({state:n.toJSON(),inputs:prefix.concat(seq),f:r.f-rewind+seq.length}));console.log('SUCCESS',rewind,wait,aim,p(n.cpu.mem),n.cpu.mem[0x31a]);break outer;}
  console.log('TRY',rewind,wait,aim,dead,p(n.cpu.mem),n.cpu.mem[0x31a]);
 }
}
