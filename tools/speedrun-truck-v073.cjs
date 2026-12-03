const {fs,path,O,core,step,enemies}=require('./speedrun-core-v073.cjs'),n=core(),r=JSON.parse(fs.readFileSync(path.join(O,'insert5-checkpoint.json'))),life=r.state.cpu.mem[0x32];
outer:for(const period of [4,6,3,8,2])for(const jump of [-1,0,8,16,24]){
 ContraJP.restoreState(n,structuredClone(r.state));const seq=[];let destroyed=-1,dead=false;
 for(let f=0;f<240;f++){
  const h=f%period<Math.min(2,period-1)?[1]:[];if(f===0)h.push(7);if(jump>=0&&f>=jump&&f<jump+3)h.push(0);step(n,h);seq.push(h);
  const m=n.cpu.mem,truck=enemies(n).find(t=>t.t===18&&t.r<6&&t.hp>0&&t.hp<240);
  if(!truck&&destroyed<0)destroyed=f;
  if(m[0x90]===2||m[0x32]<life||m[0x38]){dead=true;break;}
  if(destroyed>=0&&f>destroyed+32){fs.writeFileSync(path.join(O,'insert5-before-truck.json'),JSON.stringify(r));fs.writeFileSync(path.join(O,'insert5-checkpoint.json'),JSON.stringify({state:n.toJSON(),inputs:r.inputs.concat(seq),cursor:r.cursor}));console.log('SUCCESS',period,jump,seq.length,destroyed);break outer;}
 }
 console.log('TRY',period,jump,seq.length,dead,enemies(n).filter(t=>t.t===18));
}
