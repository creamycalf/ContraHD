const {fs,path,O,core,step}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),n=core(),r=JSON.parse(fs.readFileSync(path.join(O,'hangar-forward-checkpoint.json'))),seed=JSON.parse(fs.readFileSync(path.join(O,'clear7-seed.json'))),p=m=>m[0x64]*256+m[0x65]+m[0x334],ground=m=>!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6];
outer:for(const rewind of [120,200,280,360]){
 ContraJP.restoreState(n,structuredClone(seed));const prefix=r.inputs.slice(0,r.inputs.length-rewind);for(const h of prefix)step(n,h);const anchor=snapshot(n),life=n.cpu.mem[0x32];console.log('ANCHOR',rewind,p(n.cpu.mem),n.cpu.mem[0x31a]);
 for(const wait of [0,16,32,64,96,128,192,256])for(const jump of [-1,0,8,16,24,32,48,64])for(const aim of [0,4,5]){
 ContraJP.restoreState(n,structuredClone(anchor));const seq=[];let dead=false,jumped=false;
 for(let f=0;f<200+wait;f++){const h=f%2===0?[1]:[];if(f>=wait){h.push(7);if(f>=wait+jump&&jump>=0&&!jumped&&ground(n.cpu.mem)){h.push(0);jumped=true;}if(f===wait+jump+1||f===wait+jump+2)h.push(0);}if(aim)h.push(aim);step(n,h);seq.push(h);if(n.cpu.mem[0x90]===2||n.cpu.mem[0x32]<life){dead=true;break;}}
 if(!dead&&p(n.cpu.mem)>2500){fs.writeFileSync(path.join(O,'hangar-precart.json'),JSON.stringify(r));fs.writeFileSync(path.join(O,'hangar-forward-checkpoint.json'),JSON.stringify({state:n.toJSON(),inputs:prefix.concat(seq),f:r.f-rewind+seq.length}));console.log('SUCCESS',rewind,wait,jump,aim,p(n.cpu.mem),n.cpu.mem[0x31a]);break outer;}
 if(aim===0)console.log('TRY',rewind,wait,jump,dead,p(n.cpu.mem),n.cpu.mem[0x31a]);
 }
}
