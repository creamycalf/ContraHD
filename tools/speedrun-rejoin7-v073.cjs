const {fs,path,O,core,step,save,movie,refs}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),n=core(),r=JSON.parse(fs.readFileSync(path.join(O,'hangar-forward-checkpoint.json'))),seed=JSON.parse(fs.readFileSync(path.join(O,'clear7-seed.json'))),entry=24639,p=m=>m[0x64]*256+m[0x65]+m[0x334];
let best=null;
outer:for(const rewind of [80,120,160,200,240]){
 ContraJP.restoreState(n,structuredClone(seed));const prefix=r.inputs.slice(0,r.inputs.length-rewind);for(const h of prefix)step(n,h);const anchor=snapshot(n),life=n.cpu.mem[0x32],m=n.cpu.mem;
 const candidates=[];for(let c=1800;c<2700;c++){const a=refs(entry+c),score=Math.abs(p(a)-p(m))*4+Math.abs(a[0x31a]-m[0x31a])*2+Math.abs(a[0xc6]-m[0xc6])*3;candidates.push({c,score});}candidates.sort((a,b)=>a.score-b.score);
 console.log('ANCHOR',rewind,p(m),m[0x31a],candidates.slice(0,3));
 for(const {c} of candidates.slice(0,12))for(const wait of [0,2,4,8,16,32]){
  ContraJP.restoreState(n,structuredClone(anchor));const seq=[];let dead=false;
  for(let f=0;f<2200+wait;f++){const q=n.cpu.mem,h=q[0x2c]>=8?[]:f<wait?(f%2===0?[1]:[]):movie[entry+c+f-wait-1]||[];step(n,h);seq.push(h);if(q[0x90]===2||q[0x32]<life){dead=true;break;}if(q[0x30]===7){save(7,n,prefix.concat(seq),{zeroDeaths:true,guide:'reference-contra.fm2',routePolicy:'native forecast then guide rejoin'});console.log('SUCCESS',prefix.length+seq.length);break outer;}}
  const progress=p(n.cpu.mem);console.log('TRY',rewind,c,wait,dead,seq.length,progress,n.cpu.mem[0x31a]);
  if(!best||progress>best.progress)best={progress,state:n.toJSON(),inputs:prefix.concat(seq),f:r.f-rewind+seq.length,dead};
  if(!dead&&progress>2900){fs.writeFileSync(path.join(O,'hangar-forward-checkpoint.json'),JSON.stringify(best));console.log('ADVANCED',progress);break outer;}
 }
}
