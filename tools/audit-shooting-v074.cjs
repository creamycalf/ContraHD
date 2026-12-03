const {fs,path,R,O,core,step,enemies}=require('./speedrun-core-v073.cjs');
const D=path.join(R,'video/shooting-audit-v074');fs.mkdirSync(D,{recursive:true});
const stage=Number(process.argv[2]||1),route=JSON.parse(fs.readFileSync(path.join(O,`clear${stage}.json`))),seed=JSON.parse(fs.readFileSync(path.join(O,`clear${stage}-seed.json`)));
const summaries=[];
for(const removeFire of [false,true]){
 const n=core();ContraJP.restoreState(n,structuredClone(seed));const rows=[],events=[];let prev=[],firstDeath=null;const max=stage===1?Math.min(3600,route.inputs.length):route.inputs.length;
 for(let f=0;f<max;f++){
  const h=removeFire?route.inputs[f].filter(x=>x!==1):route.inputs[f];step(n,h);const m=n.cpu.mem,es=enemies(n),bullets=Array.from({length:8},(_,i)=>ContraJP.getEntity(n.ppu,i+2)).filter(Boolean),row={f,fire:h.includes(1),stage:m[0x30],routine:m[0x2c],x:m[0x334],y:m[0x31a],screen:m[0x64],state:m[0x90],weapon:m[0xaa],spawnProtection:m[0xae],barrier:m[0xb0],bulletSprites:bullets.length,enemies:es};
  rows.push(row);for(const e of es){const p=prev.find(q=>q.i===e.i&&q.t===e.t);if(p&&p.hp>0&&p.hp<200&&e.hp<p.hp)events.push({f,fire:row.fire,bullets:row.bulletSprites,p:p,e});}prev=es;
  if(m[0x90]===2&&firstDeath===null)firstDeath=f;
  if(!removeFire&&stage===1&&[120,180,240,300,360,420,480,540,600].includes(f)){
   const b=Buffer.alloc(256*240*3),pixels=n.ppu.buffer;for(let i=0;i<256*240;i++){b[i*3]=pixels[i]&255;b[i*3+1]=(pixels[i]>>8)&255;b[i*3+2]=(pixels[i]>>16)&255;}fs.writeFileSync(path.join(D,`native-${f}.ppm`),Buffer.concat([Buffer.from('P6\n256 240\n255\n'),b]));
  }
  if(removeFire&&firstDeath!==null&&f>firstDeath+120)break;
 }
 fs.writeFileSync(path.join(D,`stage${stage}-${removeFire?'no-fire':'baseline'}-trace.json`),JSON.stringify({rows,events}));
 const summary={stage,removeFire,frames:rows.length,fireFrames:rows.filter(x=>x.fire).length,evenBulletFrames:rows.filter(x=>x.f%2===0&&x.bulletSprites).length,oddBulletFrames:rows.filter(x=>x.f%2===1&&x.bulletSprites).length,firstFire:rows.find(x=>x.fire)?.f,firstBullet:rows.find(x=>x.bulletSprites)?.f,firstDeath,barrierFrames:rows.filter(x=>x.barrier).length,maxSpawnProtection:Math.max(...rows.map(x=>x.spawnProtection)),damageEvents:events.length,firstDamage:events.slice(0,8)};summaries.push(summary);console.log(JSON.stringify(summary));
}
fs.writeFileSync(path.join(D,`stage${stage}-summary.json`),JSON.stringify(summaries,null,2));
