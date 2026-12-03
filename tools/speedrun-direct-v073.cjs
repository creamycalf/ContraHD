'use strict';const {fs,path,O,core,step,enemies,save,movie,refs}=require('./speedrun-core-v073.cjs');const entries=[450,4123,7328,10446,15050,20856,24639,28800,31745],startStage=Number(process.argv[2]||2),n=core();
for(let stage=startStage;stage<=8;stage++){
 const previous=JSON.parse(fs.readFileSync(path.join(O,`clear${stage-1}.json`)));if(!previous.completed)throw Error('Previous stage incomplete');
 const seed=structuredClone(previous.state);ContraJP.restoreState(n,structuredClone(seed));const inputs=[];let init=0;
 while(n.cpu.mem[0x2c]!==4&&init<2400){const h=n.cpu.mem[0x25]?[3]:[];step(n,h);inputs.push(h);init++;}
 const ready=structuredClone(n.toJSON()),prefix=inputs.slice();console.log('ENTRY',stage,init,n.cpu.mem[0x334],n.cpu.mem[0x31a],n.cpu.mem[0x90],n.cpu.mem[0xaa]);
 let bestReport=null,success=false;
 for(const offset of [-1,0,-2,1,-3,2,3,-4]){
 ContraJP.restoreState(n,structuredClone(ready));inputs.splice(0,inputs.length,...prefix);
 const life=n.cpu.mem[0x32];let death=null,fightEnd=null;
 for(let f=0;f<entries[stage]-entries[stage-1]+2400;f++){
  const m=n.cpu.mem;let h=(movie[entries[stage-1]+f+offset]||[]).slice();if(m[0x2c]>=8||m[0x18]===6)h=m[0x25]?[3]:[];
  if(m[0x2c]>=8&&fightEnd===null)fightEnd=inputs.length;
  step(n,h);inputs.push(h);
  if((m[0x90]===2||m[0x32]<life)&&death===null){death=inputs.length;console.log('DEATH',stage,death,m[0x64],m[0x334],m[0x31a]);break;}
  if(m[0x30]===stage||stage===8&&m[0x18]===6)break;
 }
 const m=n.cpu.mem,j={stage,offset,completed:m[0x30]===stage||stage===8&&m[0x18]===6,frames:inputs.length,init,death,fightEnd,weapon:m[0xaa],screen:m[0x64],x:m[0x334],y:m[0x31a],routine:m[0x2c],enemies:enemies(n)};
 fs.writeFileSync(path.join(O,`direct${stage}-report.json`),JSON.stringify(j));console.log('REPORT',JSON.stringify(j));
 if(j.completed){if(stage===8){let credits=0;for(let f=0;f<6000;f++){step(n,[]);inputs.push([]);if(n.cpu.mem[0x19]>=5)credits++;if(credits>=240)break;}}fs.writeFileSync(path.join(O,`clear${stage}-seed.json`),JSON.stringify(seed));save(stage,n,inputs,{zeroDeaths:death===null,guide:'reference-contra.fm2',fightEnd,initialLives:seed.cpu.mem[0x32]+1,offset});success=true;break;}
 else{fs.writeFileSync(path.join(O,`direct${stage}-failed.json`),JSON.stringify({state:n.toJSON(),inputs,seed,ready,report:j}));}
 }
 if(!success)break;
}
