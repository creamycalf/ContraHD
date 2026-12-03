// Repair guide timing by inserting short, native stationary firing/ducking
// actions at actual grounded checkpoints. Failed forecasts never enter output.
const {fs,path,O,core,step,save,movie,refs}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),n=core(),stage=Number(process.argv[2]||5),entry=[450,4123,7328,10446,15050,20856,24639,28800][stage-1],previous=JSON.parse(fs.readFileSync(path.join(O,`clear${stage-1}.json`)));if(!previous.completed)throw Error('Previous incomplete');
const seed=structuredClone(previous.state);ContraJP.restoreState(n,structuredClone(seed));let inputs=[],cursor=0;while(n.cpu.mem[0x2c]!==4&&inputs.length<2400){step(n,[]);inputs.push([]);}const life=n.cpu.mem[0x32],ground=m=>m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6];
fs.writeFileSync(path.join(O,`clear${stage}-seed.json`),JSON.stringify(seed));
function simulate(state,at,count,delay=0,mode=0){ContraJP.restoreState(n,structuredClone(state));const seq=[],checkpoints=[];let dead=false,done=false;
 for(let f=0;f<delay+count;f++){
  const m=n.cpu.mem;if(f>=delay&&ground(m)&&(at+f-delay)%16===0)checkpoints.push({state:snapshot(n),cursor:at+f-delay,index:seq.length});
  let h=f<delay?[...(mode===0?[5]:mode===1?[4]:[]),...(f%2===0?[1]:[])]:[...(movie[entry+at+f-delay-1]||[])];
  if(f<delay&&mode===3&&f===0)h.push(7);if(f<delay&&mode===4&&f<3)h.push(0);
  if(m[0x2c]>=8)h=[];step(n,h);seq.push(h);
  if(m[0x90]===2||m[0x32]<life||m[0x38]){dead=true;break;}if(m[0x30]===stage||stage===8&&m[0x18]===6){done=true;break;}
 }
 return {state:snapshot(n),seq,checkpoints,dead,done,cursor:at+Math.max(0,seq.length-delay)};
}
if(process.argv.includes('--resume')){const r=JSON.parse(fs.readFileSync(path.join(O,`insert${stage}-checkpoint.json`)));ContraJP.restoreState(n,r.state);inputs=r.inputs;cursor=r.cursor;}
let safe=[];
function align(){const m=n.cpu.mem;if(stage!==7||m[0x2c]!==4||m[0x64]>=12)return;const world=q=>q[0x64]*256+q[0x65]+q[0x334],p=world(m),score=(q,i)=>Math.abs(world(q)-p)*4+Math.abs(q[0x31a]-m[0x31a])+((q[0xa0]&1)!==(m[0xa0]&1)?12:0)+Math.abs(i-cursor)*.01;let best=cursor,cost=score(refs(entry+cursor),cursor),initial=cost;for(let i=Math.max(0,cursor-180);i<=cursor+80;i++){const q=refs(entry+i);if(q[0x30]!==stage-1||q[0x90]!==1)continue;const s=score(q,i);if(s<cost){cost=s;best=i;}}if(initial>35&&cost<initial-20){console.log('ALIGN',cursor,best,p,m[0x31a],initial,cost);cursor=best;safe=[];}}
align();
for(let it=0;it<80;it++){
 const anchor=snapshot(n),baseInputs=inputs.length,trial=simulate(anchor,cursor,384);
 if(!trial.dead){inputs.push(...trial.seq);cursor=trial.cursor;safe.push(...trial.checkpoints.map(c=>({...c,index:baseInputs+c.index})));ContraJP.restoreState(n,structuredClone(trial.state));}
 else{
  const candidates=safe.concat(trial.checkpoints.map(c=>({...c,index:baseInputs+c.index}))).filter(c=>c.cursor<=trial.cursor-32&&c.cursor>=trial.cursor-240).reverse();let accepted=null;
  outer:for(const cp of candidates.filter((c,i)=>i%3===0))for(const delay of [2,4,8,12,16,24,32,48,64,96,128])for(const mode of [0,2,1,3,4]){
   const probe=simulate(cp.state,cp.cursor,128,delay,mode);if(!probe.dead){accepted={cp,probe,delay,mode};break outer;}
  }
  if(!accepted){ContraJP.restoreState(n,structuredClone(anchor));console.log('BLOCKED',it,cursor,trial.cursor,candidates.length);break;}
  const {cp,probe,delay,mode}=accepted;inputs=inputs.slice(0,Math.min(baseInputs,cp.index)).concat(cp.index>baseInputs?trial.seq.slice(0,cp.index-baseInputs):[],probe.seq);cursor=probe.cursor;safe=safe.filter(c=>c.index<cp.index);safe.push(...probe.checkpoints.map(c=>({...c,index:cp.index+c.index})));ContraJP.restoreState(n,structuredClone(probe.state));console.log('INSERT',cp.cursor,delay,mode,'->',cursor);
 }
 align();safe=safe.slice(-30);const m=n.cpu.mem;console.log('ADVANCE',stage,it,inputs.length,cursor,m[0x64],m[0x334],m[0x31a],m[0x2c],m[0xaa]);
 fs.writeFileSync(path.join(O,`insert${stage}-checkpoint.json`),JSON.stringify({state:n.toJSON(),inputs,cursor}));
 if(m[0x30]===stage||stage===8&&m[0x18]===6){if(stage===8){let credits=0;for(let f=0;f<6000;f++){step(n,[]);inputs.push([]);if(n.cpu.mem[0x19]>=5)credits++;if(credits>=240)break;}}save(stage,n,inputs,{zeroDeaths:true,guide:'reference-contra.fm2',guideEdits:'short native waits'});console.log('SUCCESS',stage,inputs.length);break;}
 if(cursor>15000){console.log('GUIDE EXHAUSTED');break;}
}
