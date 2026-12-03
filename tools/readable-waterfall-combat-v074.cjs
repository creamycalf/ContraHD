const {fs,path,R,core,step,enemies}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs');const O=path.join(R,'video/eight-speedrun-v074/source');function save(stage,n,inputs,extra={}){const m=n.cpu.mem,j={stage,completed:m[0x30]===stage,inputs,controllerOnly:true,state:n.toJSON(),final:{stage:m[0x30],routine:m[0x2c],screen:m[0x64],x:m[0x334],y:m[0x31a],reserves:m[0x32],over:m[0x38]},...extra};fs.writeFileSync(path.join(O,'clear'+stage+'.json'),JSON.stringify(j));return j;}
const n=core(),j=JSON.parse(fs.readFileSync(path.join(O,'clear3.json')));ContraJP.restoreState(n,structuredClone(j.state));let inputs=j.inputs.slice(),armsSeen=false,f0=0;const life=n.cpu.mem[0x32];if(process.argv.includes('--resume')){const c=JSON.parse(fs.readFileSync(path.join(O,'boss3-combat-checkpoint.json')));ContraJP.restoreState(n,c.state);inputs=c.inputs;armsSeen=c.armsSeen;f0=c.f;console.log('RESUME',f0);}
function policy(f,jumpAt,delta=0){const m=n.cpu.mem,e=enemies(n),tips=e.filter(e=>e.t===21&&e.hp>0&&e.hp<240);if(tips.length)armsSeen=true;const left=tips.find(e=>e.x<128),right=tips.find(e=>e.x>=128),tx=(left?46:right?210:armsSeen?128:46)+delta,h=f%2===0?[1]:[];if(m[0x2c]===4){h.push(4);if(m[0x334]<tx-1)h.push(7);else if(m[0x334]>tx+1)h.push(6);if(f>=jumpAt&&f<jumpAt+3)h.push(0);}return h;}
for(let f=f0;f<2600;){
 if(n.cpu.mem[0x30]===3){save(3,n,inputs,{zeroDeaths:true,guide:'reference-contra.fm2',bossPolicy:'native-lookahead'});console.log('SUCCESS',inputs.length);break;}
 const anchor=snapshot(n),seen=armsSeen,foes=enemies(n),aliveHP=e=>e.filter(t=>(t.t===21||t.t===20)&&t.hp>0&&t.hp<240).reduce((s,t)=>s+t.hp,0);let chosen=null;
 search:for(const jump of [-1,0,8,16,24,32,48,64,80])for(const delta of [0,-10,10]){
  ContraJP.restoreState(n,structuredClone(anchor));armsSeen=seen;let dead=false;
  for(let k=0;k<112;k++){step(n,policy(f+k,jump<0?1e9:f+jump,delta));const m=n.cpu.mem;if(m[0x90]===2||m[0x32]<life||m[0x38]){dead=true;break;}if(m[0x30]===3)break;}
  const e=enemies(n),m=n.cpu.mem,damage=foes.reduce((s,t)=>s+((t.t===21||t.t===20)&&t.hp>0&&t.hp<240?t.hp-(e.find(q=>q.i===t.i&&q.t===t.t&&q.r<6)?.hp||0):0),0),score=(m[0x30]===3?1e6:0)+(m[0x2c]>=8?10000:0)+(m[0x64]*240+m[0x65])*2+damage*100+(dead?-1e5:0)-Math.abs(delta)*.1-(jump>=0?1:0);
  if(!chosen||score>chosen.score)chosen={jump,delta,score,dead};
  if(jump===-1&&delta===0&&!dead&&m[0x64]>=8&&(damage>0||!foes.some(e=>e.t===21&&e.hp>0&&e.hp<240)||m[0x2c]>=8))break search;
 }
 if(chosen.dead){console.log('BLOCKED',f,chosen);break;}
 ContraJP.restoreState(n,structuredClone(anchor));armsSeen=seen;
 for(let k=0;k<16;k++){const h=policy(f+k,chosen.jump<0?1e9:f+chosen.jump,chosen.delta);step(n,h);inputs.push(h);}
 f+=16;
 if(f%64===0)console.log('FIGHT',f,n.cpu.mem[0x334],n.cpu.mem[0x31a],chosen,enemies(n).filter(e=>[20,21].includes(e.t)&&e.hp<240));
 fs.writeFileSync(path.join(O,'boss3-combat-checkpoint.json'),JSON.stringify({state:n.toJSON(),inputs,f,armsSeen}));
}
