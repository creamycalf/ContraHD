const {fs,path,R,core,step,enemies}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),D=path.join(R,'video/eight-speedrun-v074/source'),n=core(),seed=JSON.parse(fs.readFileSync(path.join(D,'clear5.json'))).state,r=JSON.parse(fs.readFileSync(path.join(D,'adapt6-checkpoint.json'))),ground=m=>m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6];
ContraJP.restoreState(n,structuredClone(seed));let inputs=[];for(const h of r.inputs){step(n,h);inputs.push(h);if(n.cpu.mem[0x90]===2)throw Error('Invalid prefix');if(enemies(n).some(e=>e.t===19&&e.hp>0&&e.hp<200))break;}
fs.writeFileSync(path.join(D,'clear6-seed.json'),JSON.stringify(seed));console.log('ARENA',inputs.length,n.cpu.mem[0x334],n.cpu.mem[0x31a],enemies(n).filter(e=>e.t===19));
const boss=()=>enemies(n).find(e=>e.t===19&&e.hp>0&&e.hp<200);
function policy(f,k,target,jump,aim,ctl){const m=n.cpu.mem,e=boss(),h=f%4===0?[1]:[];if(m[0x2c]!==4)return [];const x=m[0x334],dir=(e?.x||220)>=x?7:6;let move=x<target-6?7:x>target+6?6:null;
 if(move){h.push(move);ctl.facing=move;ctl.turn=0;}else{if(ctl.facing!==dir){ctl.facing=dir;ctl.turn=3;}if(ctl.turn>0){h.push(dir);ctl.turn--;}}
 if(e&&aim===0){const dx=Math.abs(e.x-x),dy=e.y-m[0x31a];if(dy<-Math.max(18,dx*.5)){h.push(4);if(dx>32&&!h.includes(6)&&!h.includes(7))h.push(dir);}else if(dy>Math.max(18,dx*.5)&&!ground(m)){h.push(5);if(dx>32&&!h.includes(6)&&!h.includes(7))h.push(dir);}}
 if(jump>=0&&k>=jump&&k<jump+3){const i=h.indexOf(5);if(i>=0)h.splice(i,1);h.push(0);}return [...new Set(h)];}
for(let f=0;f<2600;){const m=n.cpu.mem;if(m[0x2c]>=8){for(let k=0;k<2400&&m[0x30]===5;k++){step(n,[]);inputs.push([]);}if(m[0x30]!==6)throw Error('Exit did not advance');fs.writeFileSync(path.join(D,'clear6.json'),JSON.stringify({stage:6,completed:true,inputs,controllerOnly:true,zeroDeaths:true,guide:'reference-contra.fm2',routePolicy:'native Boss aiming with visible projectile travel',state:n.toJSON(),final:{stage:m[0x30],routine:m[0x2c],screen:m[0x64],x:m[0x334],y:m[0x31a],reserves:m[0x32],over:m[0x38]}}));console.log('SUCCESS',inputs.length);break;}
 const anchor=snapshot(n),hp=boss()?.hp||0;let chosen=null;
 search:for(const target of [128,96,64,160,192])for(const jump of [-1,0,8,16,32,48,64])for(const aim of [0,1]){ContraJP.restoreState(n,structuredClone(anchor));const seq=[],ctl={facing:7,turn:0};let dead=false;for(let k=0;k<96;k++){const h=policy(f+k,k,target,jump,aim,ctl);step(n,h);seq.push(h);if(n.cpu.mem[0x90]===2||n.cpu.mem[0x38]){dead=true;break;}if(n.cpu.mem[0x2c]>=8)break;}
  const q=n.cpu.mem,e=boss(),damage=hp-(e?.hp||0),score=(q[0x2c]>=8?1e6:0)+damage*100+(dead?-1e6:0)-Math.abs(target-128)*.03-Math.max(0,32-Math.abs((e?.x||240)-q[0x334]))*.5;
  if(!chosen||score>chosen.score)chosen={target,jump,aim,seq,dead,score};if(!dead&&damage>=12)break search;
 }
 if(chosen.dead){console.log('BLOCKED',f,chosen.target,chosen.jump);break;}
 ContraJP.restoreState(n,structuredClone(anchor));for(const h of chosen.seq){step(n,h);inputs.push(h);if(n.cpu.mem[0x90]===2)throw Error('Committed death');}f+=chosen.seq.length;console.log('FIGHT',f,boss()?.hp,n.cpu.mem[0x334],n.cpu.mem[0x31a],chosen.target,chosen.jump,chosen.aim);
 fs.writeFileSync(path.join(D,'mechanical6-checkpoint.json'),JSON.stringify({state:n.toJSON(),inputs,f}));
}
