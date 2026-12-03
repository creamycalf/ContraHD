const {fs,path,O,core,step,enemies,save,movie}=require('./speedrun-core-v073.cjs'),n=core(),j=JSON.parse(fs.readFileSync(path.join(O,'clear3.json'))),anchor=structuredClone(j.state);ContraJP.restoreState(n,structuredClone(anchor));const life=n.cpu.mem[0x32];
outer:for(const offset of [-1,0,-2,1,2])for(const delay of [0,4,8,16,32]){
 ContraJP.restoreState(n,structuredClone(anchor));const suffix=[];
 for(let f=0;f<2400;f++){
  const m=n.cpu.mem;let h=f<delay?[]:(movie[9149+f-delay+offset]||[]).slice();if(f>=delay&&f<delay+3&&!h.includes(0))h.push(0);
  if(f>1297+delay&&m[0x2c]===4){h=f%2===0?[1,4]:[4];if(m[0x334]<126)h.push(7);else if(m[0x334]>130)h.push(6);if(f%70<3)h.push(0);}
  if(m[0x2c]>=8)h=[];step(n,h);suffix.push(h);
  if(m[0x90]===2||m[0x32]<life||m[0x38]){console.log('DEATH',offset,delay,f);break;}
  if(m[0x30]===3){save(3,n,j.inputs.concat(suffix),{zeroDeaths:true,guide:'reference-contra.fm2',bossOffset:offset,bossDelay:delay});console.log('SUCCESS',j.inputs.length+suffix.length,offset,delay);break outer;}
  if(f%300===0)console.log('RUN',offset,delay,f,m[0x334],m[0x31a],enemies(n).filter(e=>e.hp<240));
 }
}
