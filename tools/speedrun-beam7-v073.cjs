const {fs,path,O,core,step,enemies}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),n=core(),r=JSON.parse(fs.readFileSync(path.join(O,'hangar-forward-checkpoint.json'))),seed=JSON.parse(fs.readFileSync(path.join(O,'clear7-seed.json'))),p=m=>m[0x64]*256+m[0x65]+m[0x334],ground=m=>!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6];
const rewind=Number(process.argv[2]||160),goal=Number(process.argv[3]||2580);ContraJP.restoreState(n,structuredClone(seed));const prefix=r.inputs.slice(0,r.inputs.length-rewind);for(const h of prefix)step(n,h);const life=n.cpu.mem[0x32];let beam=[{state:snapshot(n),seq:[],score:p(n.cpu.mem),p:p(n.cpu.mem),y:n.cpu.mem[0x31a]}];console.log('BEGIN',rewind,p(n.cpu.mem),n.cpu.mem[0x31a]);
outer:for(let d=0;d<64;d++){
const next=[];
for(const node of beam)for(const mode of [0,1,2,3,4,5,6,7,8,9]){
 ContraJP.restoreState(n,structuredClone(node.state));const seq=[],jump=ground(n.cpu.mem);let dead=false;
 for(let f=0;f<12;f++){
  const h=(node.seq.length+f)%2===0?[1]:[];
  if([0,1,2,6,7,8].includes(mode))h.push(7);if(mode===9)h.push(6);
  if([1,4,7].includes(mode))h.push(4);if([2,5,8].includes(mode))h.push(5);
  if(mode>=6&&mode<=8&&jump&&f<3)h.push(0);
  step(n,h);seq.push(h);if(n.cpu.mem[0x90]===2||n.cpu.mem[0x32]<life){dead=true;break;}
 }
 if(dead)continue;const m=n.cpu.mem,pp=p(m),y=m[0x31a],s=node.seq.concat(seq),score=pp-(d+1)*.06-Math.max(0,y-196)*2;
 if(pp>=goal&&y<205){fs.writeFileSync(path.join(O,'hangar-prebeam.json'),JSON.stringify(r));fs.writeFileSync(path.join(O,'hangar-forward-checkpoint.json'),JSON.stringify({state:n.toJSON(),inputs:prefix.concat(s),f:r.f-rewind+s.length}));console.log('SUCCESS',d,pp,y,s.length);break outer;}
 next.push({state:snapshot(n),seq:s,score,p:pp,y,vy:m[0xc6],jump:m[0xa0],fall:m[0xa4]});
}
next.sort((a,b)=>b.score-a.score);const bins=new Set();beam=[];for(const node of next){const key=[Math.floor(node.p/12),Math.floor(node.y/12),Math.sign(node.vy>127?node.vy-256:node.vy),!!node.jump,!!node.fall].join('/');if(bins.has(key))continue;bins.add(key);beam.push(node);if(beam.length>=8)break;}
console.log('DEPTH',d,beam.map(x=>[x.p,x.y,x.vy]));if(!beam.length){console.log('EXHAUSTED');break;}
}
