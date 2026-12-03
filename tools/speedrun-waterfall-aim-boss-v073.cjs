const {fs,path,O,core,step,enemies,save}=require('./speedrun-core-v073.cjs'),n=core(),j=JSON.parse(fs.readFileSync(path.join(O,'clear3.json'))),anchor=structuredClone(j.state);ContraJP.restoreState(n,structuredClone(anchor));const life=n.cpu.mem[0x32];
outer:for(const leftX of [46,56,64,76])for(const period of [0,70,90,120,60]){
 ContraJP.restoreState(n,structuredClone(anchor));const suffix=[];let bossSeen=false,armsSpawned=false;
 for(let f=0;f<3000;f++){
  const m=n.cpu.mem,e=enemies(n),tips=e.filter(e=>e.t===21&&e.hp>0&&e.hp<240),body=e.find(e=>e.t===20);if(body)bossSeen=true;if(tips.length)armsSpawned=true;
  const left=tips.find(e=>e.x<128),right=tips.find(e=>e.x>=128),tx=left?leftX:right?256-leftX:armsSpawned?128:leftX,h=f%2===0?[1]:[];
  if(m[0x2c]===4){h.push(4);if(m[0x334]<tx-1)h.push(7);else if(m[0x334]>tx+1)h.push(6);if(f<3||period&&f%period<3)h.push(0);}
  step(n,h);suffix.push(h);
  if(f%60===0)console.log('RUN',leftX,period,f,m[0x334],m[0x31a],m[0x64],tips.map(t=>[t.x,t.y,t.hp]),body?.hp);
  if(m[0x90]===2||m[0x32]<life||m[0x38]){console.log('DEATH',leftX,period,f,m[0x334],m[0x31a]);break;}
  if(m[0x30]===3){save(3,n,j.inputs.concat(suffix),{zeroDeaths:true,guide:'reference-contra.fm2',bossLeftX:leftX,bossJumpPeriod:period});console.log('SUCCESS',j.inputs.length+suffix.length,leftX,period);break outer;}
 }
}
