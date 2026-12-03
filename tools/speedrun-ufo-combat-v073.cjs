const {fs,path,O,core,step,enemies,save}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),n=core(),j=JSON.parse(fs.readFileSync(path.join(O,'boss5-entry.json')));ContraJP.restoreState(n,structuredClone(j.state));let inputs=j.inputs.slice(),f0=0;const life=n.cpu.mem[0x32];if(process.argv.includes('--resume')){const c=JSON.parse(fs.readFileSync(path.join(O,'boss5-combat-checkpoint.json')));ContraJP.restoreState(n,c.state);inputs=c.inputs;f0=c.f;}
function policy(f,jumpAt,delta=0){const m=n.cpu.mem,b=enemies(n).find(e=>e.t===20),tx=Math.max(24,Math.min(232,(b?.x||128)+delta)),h=f%2===0?[1]:[];if(m[0x2c]===4){h.push(4);if(m[0x334]<tx-1)h.push(7);else if(m[0x334]>tx+1)h.push(6);if(f>=jumpAt&&f<jumpAt+3)h.push(0);}return h;}
for(let f=f0;f<2600;){
 const m=n.cpu.mem;
 if(m[0x2c]>=8){for(let i=0;i<2200&&m[0x30]===4;i++){step(n,[]);inputs.push([]);}if(m[0x30]!==5)throw Error('Exit did not advance');save(5,n,inputs,{zeroDeaths:true,guide:'reference-contra.fm2',bossPolicy:'native-lookahead'});console.log('SUCCESS',inputs.length);break;}
 const anchor=snapshot(n),foes=enemies(n);let chosen=null;
 search:for(const jump of [-1,0,8,16,24,32,48,64])for(const delta of [0,-10,10]){
  ContraJP.restoreState(n,structuredClone(anchor));let dead=false;
  for(let k=0;k<112;k++){step(n,policy(f+k,jump<0?1e9:f+jump,delta));const q=n.cpu.mem;if(q[0x90]===2||q[0x32]<life||q[0x38]){dead=true;break;}if(q[0x2c]>=8)break;}
  const e=enemies(n),q=n.cpu.mem,damage=foes.reduce((s,t)=>s+(t.t===20&&t.hp>0&&t.hp<240?t.hp-(e.find(z=>z.i===t.i&&z.t===20)?.hp||0):0),0),score=(q[0x2c]>=8?1e6:0)+damage*100+(dead?-1e5:0)-Math.abs(delta)*.1-(jump>=0?1:0);
  if(!chosen||score>chosen.score)chosen={jump,delta,score,dead};
  if(jump===-1&&delta===0&&!dead)break search;
 }
 if(chosen.dead){console.log('BLOCKED',f,chosen);break;}
 ContraJP.restoreState(n,structuredClone(anchor));const commit=Math.max(16,chosen.jump+3);
 for(let k=0;k<commit;k++){const h=policy(f+k,chosen.jump<0?1e9:f+chosen.jump,chosen.delta);step(n,h);inputs.push(h);if(n.cpu.mem[0x90]===2)throw Error('Committed death');}
 f+=commit;
 if(f%64<16)console.log('FIGHT',f,n.cpu.mem[0x334],n.cpu.mem[0x31a],chosen,enemies(n).filter(e=>e.t===20));
 fs.writeFileSync(path.join(O,'boss5-combat-checkpoint.json'),JSON.stringify({state:n.toJSON(),inputs,f}));
}
