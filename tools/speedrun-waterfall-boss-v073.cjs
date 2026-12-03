const {fs,path,O,core,step,enemies,save}=require('./speedrun-core-v073.cjs');const n=core(),j=JSON.parse(fs.readFileSync(path.join(O,'waterfall-boss-failed.json'))),seed=JSON.parse(fs.readFileSync(path.join(O,'clear3-seed.json'))),inputs=j.inputs.slice(0,2982);
ContraJP.restoreState(n,structuredClone(seed));for(const h of inputs)step(n,h);console.log('ANCHOR',inputs.length,n.cpu.mem[0x64],n.cpu.mem[0x334],n.cpu.mem[0x31a],enemies(n));
save(3,n,inputs,{waypoint:41,zeroDeaths:true,guide:'reference-contra.fm2'});
const anchor=structuredClone(n.toJSON()),life=n.cpu.mem[0x32];
outer:for(const tx of [128,112,144,96,160])for(const period of [60,48,72,90,120,0]){
 ContraJP.restoreState(n,structuredClone(anchor));const suffix=[];let death=false;
 for(let f=0;f<2400;f++){
  const m=n.cpu.mem,h=f%2===0?[1]:[];
  if(m[0x2c]===4){h.push(4);if(m[0x334]<tx-1)h.push(7);else if(m[0x334]>tx+1)h.push(6);if(f<3||period&&f%period<3)h.push(0);}
  step(n,h);suffix.push(h);if(m[0x90]===2||m[0x32]<life||m[0x38]){death=true;break;}
  if(m[0x30]===3){save(3,n,inputs.concat(suffix),{zeroDeaths:true,guide:'reference-contra.fm2',bossAimX:tx,bossJumpPeriod:period});console.log('SUCCESS',tx,period,inputs.length+suffix.length);break outer;}
  if(f%300===0)console.log('BOSS',tx,period,f,m[0x64],m[0x334],m[0x31a],enemies(n).filter(e=>e.hp<240));
 }
 console.log('FAILED',tx,period,suffix.length,death);
}
