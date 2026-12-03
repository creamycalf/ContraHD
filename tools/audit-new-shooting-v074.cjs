const {fs,path,R,core,step,enemies}=require('./speedrun-core-v073.cjs');
const D=path.join(R,'video/eight-speedrun-v074/source'),result=[];
for(const [stage,type,expected] of [[1,17,32],[6,19,87],[7,22,32]]){
 const route=JSON.parse(fs.readFileSync(path.join(D,`clear${stage}.json`))),seed=JSON.parse(fs.readFileSync(path.join(D,`clear${stage}-seed.json`))),n=core();
 ContraJP.restoreState(n,structuredClone(seed));let previous=[],events=[],fireFrames=0;
 for(let f=0;f<route.inputs.length;f++){
  const h=route.inputs[f];step(n,h);if(h.includes(1))fireFrames++;
  const current=enemies(n).filter(e=>e.t===type);
  for(const e of current){const p=previous.find(q=>q.i===e.i&&q.t===e.t);if(p&&p.hp>0&&p.hp<200&&e.hp<p.hp)events.push({f,from:p.hp,to:e.hp,fire:h.includes(1),heroX:n.cpu.mem[0x334],bossX:e.x});}
  previous=current;
 }
 const damage=events.reduce((s,e)=>s+e.from-e.to,0);if(damage!==expected)throw Error(`Unexpected Boss damage ${stage}: ${damage}`);
 result.push({stage,type,damage,hitEvents:events.length,fireFrames,firstHit:events[0],lastHit:events.at(-1),events});console.log('BOSS',stage,damage,events.length);
}
fs.writeFileSync(path.join(D,'new-route-boss-shooting.json'),JSON.stringify(result,null,2));
