'use strict';const {fs,path,O,core,step,save,movie}=require('./speedrun-core-v073.cjs');const n=core();for(let f=0;f<448;f++)step(n,movie[f+1]||[]);const seed=structuredClone(n.toJSON());fs.writeFileSync(path.join(O,'clear1-seed.json'),JSON.stringify(seed));
let checkpoint=null,prefix=[],ground=0;for(let f=0;f<3000;f++){step(n,movie[f+449]||[]);const m=n.cpu.mem;if(m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6]&&m[0x32]>=2)ground=f+1;}
ContraJP.restoreState(n,structuredClone(seed));for(let f=0;f<ground;f++){const h=movie[f+449]||[];step(n,h);prefix.push(h);}checkpoint={state:structuredClone(n.toJSON()),inputs:prefix,f:ground};
console.log('CHECKPOINT',checkpoint.f,checkpoint.state.cpu.mem[0x64],checkpoint.state.cpu.mem[0x31a]);
for(const delay of [0,1,2,3,4,5,6,7,8,10,12,16,20,24,28,32,40,48,56,64]){
 ContraJP.restoreState(n,structuredClone(checkpoint.state));const inputs=checkpoint.inputs.slice();let died=false;
 for(let f=0;f<1600;f++){const h=f<delay?[]:movie[f-delay+checkpoint.f+449]||[];step(n,h);inputs.push(h);const m=n.cpu.mem;if(m[0x90]===2||m[0x32]<2||m[0x38]){died=true;console.log('DEATH',delay,inputs.length,m[0x64],m[0x334],m[0x31a]);break;}if(m[0x30]===1)break;}
 if(!died&&n.cpu.mem[0x30]===1){console.log('SUCCESS',delay,inputs.length,n.cpu.mem[0xaa]);save(1,n,inputs,{guide:'reference-contra.fm2',initialDelay:delay,zeroDeaths:true});break;}
 console.log('ATTEMPT',delay,inputs.length,n.cpu.mem[0x30],n.cpu.mem[0x64]);
}
