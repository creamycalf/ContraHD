const {fs,path,R,O,core,step,enemies}=require('./speedrun-core-v073.cjs');
const D=path.join(R,'video/eight-speedrun-v074/source');fs.mkdirSync(D,{recursive:true});
const routes=Array.from({length:8},(_,i)=>JSON.parse(fs.readFileSync(path.join(O,`clear${i+1}.json`)))),seed=JSON.parse(fs.readFileSync(path.join(O,'clear1-seed.json')));
outer:for(const [advance,until] of [[24,140],[32,140],[16,140],[24,200],[32,200],[24,270],[16,270]]){
 const n=core();ContraJP.restoreState(n,structuredClone(seed));const accepted=[];console.log('VARIANT',advance,until);
 for(let stage=1;stage<=8;stage++){
  const original=routes[stage-1],start=n.toJSON(),inputs=original.inputs.map((h,f)=>stage===1&&f<until&&original.inputs[f+advance]?.includes(1)?[...new Set(h.concat(1))]:h.slice());let dead=false;
  for(let f=0;f<inputs.length;f++){step(n,inputs[f]);const m=n.cpu.mem;if(m[0x90]===2||m[0x38]){console.log('DEATH',stage,f,m[0x64],m[0x334],m[0x31a]);dead=true;break;}}
  if(dead)continue outer;
  const m=n.cpu.mem,completed=m[0x30]===stage||stage===8&&m[0x18]===6;console.log('REPLAY',stage,completed,m[0xaa],m[0x30],m[0x2c]);if(!completed)continue outer;
  accepted.push({seed:start,route:{...original,inputs,state:n.toJSON(),zeroDeaths:true,readableFireAdvance:stage===1?advance:0,final:{stage:m[0x30],routine:m[0x2c],screen:m[0x64],x:m[0x334],y:m[0x31a],reserves:m[0x32],over:m[0x38]}}});
 }
 for(let i=0;i<8;i++){fs.writeFileSync(path.join(D,`clear${i+1}-seed.json`),JSON.stringify(accepted[i].seed));fs.writeFileSync(path.join(D,`clear${i+1}.json`),JSON.stringify(accepted[i].route));}
 fs.writeFileSync(path.join(D,'controller-verified.json'),JSON.stringify({advance,until,continuousCampaign:true,zeroDeaths:true,stages:8,gameplayEdits:false}));console.log('SUCCESS',advance,until);break;
}
