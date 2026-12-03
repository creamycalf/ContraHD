const {fs,path,R,core,step}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs');
const O=path.join(R,'video/eight-speedrun-v074/source');function save(stage,n,inputs,extra={}){const m=n.cpu.mem,j={stage,completed:m[0x30]===stage,inputs,controllerOnly:true,state:n.toJSON(),final:{stage:m[0x30],routine:m[0x2c],screen:m[0x64],x:m[0x334],y:m[0x31a],reserves:m[0x32],over:m[0x38]},...extra};fs.writeFileSync(path.join(O,'clear'+stage+'.json'),JSON.stringify(j));return j;}
const route=JSON.parse(fs.readFileSync(path.join(O,'clear3.json'))),w=JSON.parse(fs.readFileSync(path.join(O,'waterfall-guide-jumps.json')))[route.waypoint],n=core();
const p=m=>m[0x64]*240+m[0x65]+208-m[0x31a],ground=m=>m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6];
ContraJP.restoreState(n,structuredClone(route.state));const initial=p(n.cpu.mem),life=n.cpu.mem[0x32];let beam=[{state:structuredClone(route.state),inputs:[],score:initial}],best=null;
for(let f=0;f<65;f++){
 const next=[];
 for(const a of beam)for(const dir of [null,7,6]){
  ContraJP.restoreState(n,structuredClone(a.state));const m=n.cpu.mem,h=[4,...(f%2===0?[1]:[]),...(dir===null?[]:[dir]),...(f<3?[0]:[])];step(n,h);
  if(m[0x90]!==1||m[0x32]<life||m[0x38])continue;
  const pp=p(m),inputs=a.inputs.concat([h]);
  if(f>8&&ground(m)){
   if(pp>initial+16){let stable=true;for(let s=0;s<3;s++){step(n,[]);inputs.push([]);if(!ground(n.cpu.mem))stable=false;}if(stable&&(!best||pp>best.p||pp===best.p&&inputs.length<best.inputs.length))best={p:pp,state:structuredClone(n.toJSON()),inputs};}continue;
  }
  next.push({state:snapshot(n),inputs,score:pp-Math.abs(m[0x334]-w.tx)*.08,p:pp,x:m[0x334],coef:m[0x94]});
 }
 next.sort((a,b)=>b.score-a.score);const seen=new Set();beam=[];for(const a of next){const key=[a.p,a.x,a.coef].join('/');if(seen.has(key))continue;seen.add(key);beam.push(a);if(beam.length===12)break;}
 if(f%10===0)console.log('BEAM',f,beam.map(a=>[a.p,a.x,a.coef]),best?.p);
 if(!beam.length||best&&best.p>=w.tp-3)break;
}
if(best){ContraJP.restoreState(n,best.state);route.inputs.push(...best.inputs);save(3,n,route.inputs,{waypoint:route.waypoint+(best.p>=w.tp-3?1:0),zeroDeaths:true,guide:'reference-contra.fm2'});console.log('SUCCESS',best.p,route.inputs.length);}else console.log('NO LANDING');
