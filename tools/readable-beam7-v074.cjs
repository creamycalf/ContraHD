const {fs,path,R,core,step,enemies}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),D=path.join(R,'video/eight-speedrun-v074/source'),n=core(),r=JSON.parse(fs.readFileSync(path.join(D,'adapt7-checkpoint.json'))),seed=JSON.parse(fs.readFileSync(path.join(D,'clear6.json'))).state,p=m=>m[0x64]*256+m[0x65]+m[0x334],ground=m=>m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6],rewind=Number(process.argv[2]||64),goal=Number(process.argv[3]||1480);
ContraJP.restoreState(n,structuredClone(seed));const prefix=r.inputs.slice(0,r.inputs.length-rewind);for(const h of prefix)step(n,h);let beam=[{state:snapshot(n),seq:[],score:p(n.cpu.mem),p:p(n.cpu.mem),y:n.cpu.mem[0x31a],damage:0}];console.log('BEGIN',prefix.length,p(n.cpu.mem),n.cpu.mem[0x31a],goal);
outer:for(let d=0;d<80;d++){
 const next=[];
 for(const node of beam)for(const mode of [0,1,2,3,4,5,6,7,8,9]){
  ContraJP.restoreState(n,structuredClone(node.state));const seq=[],jump=ground(n.cpu.mem),foes=enemies(n).filter(e=>[17,18].includes(e.t)&&e.hp<200);let dead=false;
  for(let f=0;f<12;f++){const h=(node.seq.length+f)%4===0?[1]:[];if([0,1,2,6,7,8].includes(mode))h.push(7);if(mode===9)h.push(6);if([1,4,7].includes(mode))h.push(4);if([2,5,8].includes(mode))h.push(5);if(mode>=6&&mode<=8&&jump&&f<3)h.push(0);step(n,h);seq.push(h);if(n.cpu.mem[0x90]===2||n.cpu.mem[0x38]){dead=true;break;}}
  if(dead)continue;const m=n.cpu.mem,pp=p(m),y=m[0x31a],es=enemies(n),damage=node.damage+foes.reduce((s,e)=>s+Math.max(0,e.hp-(es.find(q=>q.i===e.i&&q.t===e.t)?.hp||0)),0),s=node.seq.concat(seq),end=snapshot(n),score=pp+damage*.5-(d+1)*.06-Math.max(0,y-196)*2;
  if(pp>=goal&&y<205&&ground(m)){
   let viable=false;for(const action of [0,1,2,3]){ContraJP.restoreState(n,structuredClone(end));let ok=true;for(let f=0;f<24;f++){const h=f%4===0?[1]:[];if(action===0||action===3)h.push(7);if(action===2)h.push(6);if(action===3&&f<3)h.push(0);step(n,h);if(n.cpu.mem[0x90]===2){ok=false;break;}}if(ok){viable=true;break;}}
   ContraJP.restoreState(n,structuredClone(end));if(viable){const refs=JSON.parse(fs.readFileSync(path.join(D,'ref7-positions.json'))),best=refs.filter(q=>q.routine===4).sort((a,b)=>(Math.abs(a.p-pp)*5+Math.abs(a.y-y)*2+(a.ground?0:16))-(Math.abs(b.p-pp)*5+Math.abs(b.y-y)*2+(b.ground?0:16)))[0];fs.writeFileSync(path.join(D,'adapt7-before-beam.json'),JSON.stringify(r));fs.writeFileSync(path.join(D,'adapt7-checkpoint.json'),JSON.stringify({state:n.toJSON(),inputs:prefix.concat(s),cursor:best.f}));console.log('SUCCESS',d,pp,y,best.f,s.length);break outer;}
  }
  next.push({state:end,seq:s,score,p:pp,y,vy:m[0xc6],jump:m[0xa0],fall:m[0xa4],damage,hp:es.filter(e=>[17,18].includes(e.t)).map(e=>e.t+':'+e.hp).join(',')});
 }
 next.sort((a,b)=>b.score-a.score);const bins=new Set();beam=[];for(const node of next){const key=[Math.floor(node.p/12),Math.floor(node.y/12),Math.sign(node.vy>127?node.vy-256:node.vy),!!node.jump,!!node.fall,node.hp].join('/');if(bins.has(key))continue;bins.add(key);beam.push(node);if(beam.length>=8)break;}console.log('DEPTH',d,beam.map(q=>[q.p,q.y]));if(!beam.length){console.log('EXHAUSTED');break;}
}
