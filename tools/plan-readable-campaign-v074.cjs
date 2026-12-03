const {fs,path,R,O,core,step}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs');
const D=path.join(R,'video/eight-speedrun-v074/source');fs.mkdirSync(D,{recursive:true});const n=core(),ground=m=>m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6];
const startStage=Number(process.argv.find(x=>/^\d+$/.test(x))||1),initial=startStage===1?JSON.parse(fs.readFileSync(path.join(O,'clear1-seed.json'))):JSON.parse(fs.readFileSync(path.join(D,`clear${startStage-1}.json`))).state;ContraJP.restoreState(n,structuredClone(initial));
for(let stage=startStage;stage<=8;stage++){
 const original=JSON.parse(fs.readFileSync(path.join(O,`clear${stage}.json`))),record=JSON.parse(fs.readFileSync(path.join(O,`stage${stage}-recording.json`))),expected=JSON.parse(fs.readFileSync(path.join(R,`video/shooting-audit-v074/stage${stage}-baseline-trace.json`))).rows,seed=structuredClone(n.toJSON());let inputs=[],cursor=stage===1?0:record.marks.find(x=>Number(x.key.split('/')[2])===4).f+1,safe=[];
 const guide=original.inputs.map((h,f)=>stage===1&&f<140&&original.inputs[f+24]?.includes(1)?[...new Set(h.concat(1))]:h.slice());
 while(n.cpu.mem[0x2c]!==4&&inputs.length<2400){step(n,[]);inputs.push([]);}console.log('ENTRY',stage,inputs.length,cursor);
 if(process.argv.includes('--resume')){const p=path.join(D,`adapt${stage}-checkpoint.json`);if(fs.existsSync(p)){const c=JSON.parse(fs.readFileSync(p));inputs=c.inputs;cursor=c.cursor;const diff=inputs.length-cursor;ContraJP.restoreState(n,structuredClone(seed));let wasGround=false;for(let f=0;f<inputs.length;f++){const gr=ground(n.cpu.mem);if(f>inputs.length-320&&gr&&(!wasGround||(f-diff)%8===0))safe.push({state:snapshot(n),cursor:f-diff,index:f});wasGround=gr;step(n,inputs[f]);}ContraJP.restoreState(n,c.state);console.log('RESUME',stage,inputs.length,cursor,'ground checkpoints',safe.length);}}
 function simulate(state,at,count,delay=0,mode=0){ContraJP.restoreState(n,structuredClone(state));const seq=[],checkpoints=[];let dead=false,done=false,wasGround=false;
  for(let k=0;k<delay+count;k++){
   const m=n.cpu.mem,gr=ground(m);if(k>=delay&&gr&&(!wasGround||(at+k-delay)%8===0))checkpoints.push({state:snapshot(n),cursor:at+k-delay,index:seq.length});wasGround=gr;
   let h=k<delay?[...(mode===0?[5]:mode===1?[4]:[]),...(k%4===0?[1]:[])]:[...(guide[at+k-delay]||[])];
   if(k<delay&&mode===3&&k<3)h.push(0);if(k<delay&&mode===4&&k<2)h.push(7);if(m[0x2c]>=8||m[0x18]===6)h=[];
   step(n,h);seq.push(h);if(m[0x90]===2||m[0x38]){dead=true;break;}
   if(m[0x30]===stage||stage===8&&m[0x18]===6){done=true;break;}
  }
  return {state:snapshot(n),seq,checkpoints,dead,done,cursor:at+Math.max(0,seq.length-delay)};
 }
 let completed=false;
 for(let it=0;it<100;it++){
  const anchor=snapshot(n),base=inputs.length,trial=simulate(anchor,cursor,256);
  if(!trial.dead){inputs.push(...trial.seq);cursor=trial.cursor;safe.push(...trial.checkpoints.map(c=>({...c,index:base+c.index})));ContraJP.restoreState(n,structuredClone(trial.state));}
  else{
   const cp=safe.concat(trial.checkpoints.map(c=>({...c,index:base+c.index}))).filter(c=>c.cursor<=trial.cursor-16&&c.cursor>=trial.cursor-192).reverse();let accepted=null;
   search:for(const c of cp.filter((c,i)=>i%3===0))for(const delay of [2,4,8,12,16,24,32,48,64,96])for(const mode of [2,4,0,1,3]){const probe=simulate(c.state,c.cursor,160,delay,mode),q=n.cpu.mem,ref=expected[probe.cursor-1],aligned=!ref||q[0x2c]>=8||Math.abs(q[0x31a]-ref.y)<24&&q[0x64]===ref.screen;if(!probe.dead&&aligned){accepted={c,probe,delay,mode};break search;}}
   if(!accepted){console.log('BLOCKED',stage,cursor,trial.cursor,'checkpoints',cp.length);break;}
   const {c,probe,delay,mode}=accepted;inputs=inputs.slice(0,Math.min(base,c.index)).concat(c.index>base?trial.seq.slice(0,c.index-base):[],probe.seq);cursor=probe.cursor;safe=safe.filter(x=>x.index<c.index);safe.push(...probe.checkpoints.map(x=>({...x,index:c.index+x.index})));ContraJP.restoreState(n,structuredClone(probe.state));console.log('WAIT',stage,c.cursor,delay,mode,cursor);
  }
  safe=safe.slice(-36);const m=n.cpu.mem;console.log('RUN',stage,inputs.length,cursor,m[0x64],m[0x334],m[0x31a],m[0x2c]);fs.writeFileSync(path.join(D,`adapt${stage}-checkpoint.json`),JSON.stringify({state:n.toJSON(),inputs,cursor}));
  if(m[0x30]===stage||stage===8&&m[0x18]===6){if(stage===8){let credits=0;for(let f=0;f<6000;f++){step(n,[]);inputs.push([]);if(n.cpu.mem[0x19]>=5)credits++;if(credits>=240)break;}}const mm=n.cpu.mem;fs.writeFileSync(path.join(D,`clear${stage}-seed.json`),JSON.stringify(seed));fs.writeFileSync(path.join(D,`clear${stage}.json`),JSON.stringify({...original,inputs,state:n.toJSON(),zeroDeaths:true,guide:'reference-contra.fm2',routePolicy:'earlier visible first shot and native timing repair',final:{stage:mm[0x30],routine:mm[0x2c],screen:mm[0x64],x:mm[0x334],y:mm[0x31a],reserves:mm[0x32],over:mm[0x38]}}));console.log('SUCCESS',stage,inputs.length);completed=true;break;}
  if(cursor>guide.length+1500){console.log('GUIDE EXHAUSTED',stage);break;}
 }
 if(!completed)break;
}
