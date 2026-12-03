'use strict';const {fs,path,O,core,step,enemies,save,movie,refs}=require('./speedrun-core-v073.cjs');const n=core();
for(let f=0;f<448;f++)step(n,movie[f+1]||[]);
fs.writeFileSync(path.join(O,'clear1-seed.json'),JSON.stringify(n.toJSON()));
let inputs=[],cursor=448,last=-1;if(process.argv.includes('--resume')){const j=JSON.parse(fs.readFileSync(path.join(O,'clear1.json')));ContraJP.restoreState(n,j.state);inputs=j.inputs;cursor=j.cursor;}const p=m=>m[0x64]*256+m[0x65]+m[0x334];
function held(offset,v){let h=(movie[cursor+offset+1]||[]).slice();if(offset<16){if(v===1)h=[...h.filter(b=>b!==5),0];if(v===2)h=[...h.filter(b=>![0,7,6].includes(b)),5];if(v===3)h=h.filter(b=>b!==7);if(v===4)h=[...h.filter(b=>b!==5),0,7];if(v===5)h=[...h.filter(b=>![5,7].includes(b)),0,6];}return [...new Set(h)];}
for(let it=0;it<1100;it++){
 const m=n.cpu.mem;if(m[0x30]!==0||m[0x38])break;
 if(m[0x64]>=12){
  const h=inputs.length%2===0?[1]:[];if(m[0x334]<190)h.push(7);step(n,h);inputs.push(h);if(inputs.length%120===0)console.log('BOSS',inputs.length,m[0x334],m[0x31a],enemies(n));continue;
 }
 const state=structuredClone(n.toJSON()),life=m[0x32],start=p(m);let chosen=0,best=-Infinity;
 for(let v=0;v<6;v++){
  ContraJP.restoreState(n,structuredClone(state));let dead=false;
  for(let k=0;k<100;k++){step(n,held(k,v));if(n.cpu.mem[0x90]===2||n.cpu.mem[0x32]<life){dead=true;break;}if(n.cpu.mem[0x30]!==0)break;}
  const q=n.cpu.mem,r=refs(cursor+102),score=(dead?-100000:0)+(p(q)-start)*5-Math.abs(p(q)-p(r))*2-Math.abs(q[0x31a]-r[0x31a])*.2-v*.1;
  if(score>best){best=score;chosen=v;}if(v===0&&!dead)break;
 }
 const commit=chosen?8:32;ContraJP.restoreState(n,structuredClone(state));for(let k=0;k<commit;k++){const h=held(k,chosen);step(n,h);inputs.push(h);}cursor+=commit;
 // Realign only forward around the matching terrain position, preserving the
 // guide's intended platform and vertical posture rather than chasing enemies.
 let distance=Infinity,at=cursor;for(let f=Math.max(448,cursor-12);f<Math.min(4000,cursor+30);f++){const r=refs(f+2);if(r[0x30])continue;const d=Math.abs(p(n.cpu.mem)-p(r))*3+Math.abs(n.cpu.mem[0x31a]-r[0x31a])*.5+Math.abs(f-cursor)*.2;if(d<distance){distance=d;at=f;}}cursor=at;
 if(inputs.length-last>240){last=inputs.length;console.log('RUN',inputs.length,cursor,p(n.cpu.mem),n.cpu.mem[0x31a],n.cpu.mem[0x32]);save(1,n,inputs,{cursor});}
}
console.log('FINAL',JSON.stringify({...save(1,n,inputs,{cursor}),state:undefined,inputs:undefined}));
