'use strict';const {fs,path,O,core,step,enemies,save,movie}=require('./speedrun-core-v073.cjs');const n=core();for(let f=0;f<448;f++)step(n,movie[f+1]||[]);const seed=structuredClone(n.toJSON()),prefix=[];for(let f=0;f<3000;f++){const h=movie[f+449]||[];step(n,h);prefix.push(h);}const state=structuredClone(n.toJSON());fs.writeFileSync(path.join(O,'clear1-seed.json'),JSON.stringify(seed));
outer:for(const delta of [16,-8,-4,4,8,-12,12,-16,-20,20,24,32,48,0,99])for(const mode of [1,0]){
 ContraJP.restoreState(n,structuredClone(state));const inputs=prefix.slice();let died=false;
 for(let f=0;f<3200;f++){
  const m=n.cpu.mem;let h=(movie[3449+f]||[]).slice();if(f===22)h=h.filter(b=>b!==0);if(f===22+delta)h.push(0);if(delta===99&&f===0)h=[5,0];
  const target=enemies(n).find(e=>e.t===17&&e.hp>0&&e.r<4);
  if(f>170&&target){const dx=target.x-m[0x334],sy=m[0x31a]-(m[0xa0]&1?0:12),dy=target.y-sy;h=f%2===0?[1]:[];if(dx>55||dy<-15)h.push(7);if(dy<-Math.abs(dx)*.4)h.push(4);else if(dy>Math.abs(dx)*.4)h.push(5);if(!(m[0xa0]&1)&&f%60===0)h.push(0);}
  if(mode&&f<90&&h.includes(1)){h=h.filter(b=>b!==5);if(!h.includes(4))h.push(4);}
  if(m[0x2c]>=8)h=m[0x25]?[3]:[];
  h=[...new Set(h)];step(n,h);inputs.push(h);
  if(m[0x90]===2||m[0x32]<2||m[0x38]){died=true;console.log('DEATH',delta,mode,inputs.length,m[0x64],m[0x334],m[0x31a]);break;}
  if(m[0x30]===1){save(1,n,inputs,{zeroDeaths:true,guide:'reference-contra.fm2',lastJumpDelta:delta,aimMode:mode});console.log('SUCCESS',inputs.length,delta,mode,m[0xaa]);break outer;}
 }
 if(!died)console.log('STALL',delta,mode,n.cpu.mem[0x334],n.cpu.mem[0x31a],JSON.stringify(enemies(n)));
}
