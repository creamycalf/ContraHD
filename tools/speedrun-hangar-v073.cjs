const {fs,path,O,core,step,enemies,save}=require('./speedrun-core-v073.cjs'),snapshot=require('./speedrun-snapshot-v073.cjs'),n=core(),j=JSON.parse(fs.readFileSync(path.join(O,'insert7-checkpoint.json'))),seed=JSON.parse(fs.readFileSync(path.join(O,'clear7-seed.json'))),ground=m=>m[0x90]===1&&!(m[0xa0]&1)&&!m[0xa4]&&!m[0xc6],progress=m=>m[0x64]*256+m[0x65]+m[0x334];
ContraJP.restoreState(n,structuredClone(seed));let anchor=null;for(let f=0;f<j.inputs.length-48;f++){step(n,j.inputs[f]);if(ground(n.cpu.mem)&&progress(n.cpu.mem)<=760)anchor={state:snapshot(n),length:f+1};}if(!anchor)throw Error('No ground checkpoint');ContraJP.restoreState(n,anchor.state);let inputs=j.inputs.slice(0,anchor.length),f0=0;if(process.argv.includes('--resume')){const c=JSON.parse(fs.readFileSync(path.join(O,'hangar-forward-checkpoint.json')));ContraJP.restoreState(n,c.state);inputs=c.inputs;f0=c.f;}const life=n.cpu.mem[0x32];console.log('GROUND',inputs.length,progress(n.cpu.mem),n.cpu.mem[0x31a]);
function policy(f,k,jump,aim,ctl,delay2){const m=n.cpu.mem,h=f%2===0?[1]:[];if(m[0x2c]!==4)return [];if(jump===-9){if(!ctl.dropped&&ground(m)){ctl.dropped=true;ctl.dropHold=3;}if(ctl.dropHold>0){ctl.dropHold--;return h.concat([5,0]);}}h.push(7);if(aim===1)h.push(5);if(aim===2)h.push(4);if(jump<=-2&&jump!==-9){if(!ground(m)){if(ctl.wasGround)ctl.jumps++;ctl.wasGround=false;ctl.ground=0;}else{ctl.wasGround=true;if(ctl.ground++>=(ctl.jumps?delay2:[0,4,8,12,16,24,32][-jump-2]))h.push(0);}}else if(jump>=0&&k>=jump&&k<jump+3)h.push(0);return h;}
for(let f=f0;f<7000;){
 const m=n.cpu.mem;if(m[0x2c]>=8){for(let i=0;i<2400&&m[0x30]===6;i++){step(n,[]);inputs.push([]);}if(m[0x30]!==7)throw Error('Exit did not advance');save(7,n,inputs,{zeroDeaths:true,guide:'reference-contra.fm2',routePolicy:'native forward forecasts'});console.log('SUCCESS',inputs.length);break;}
 const state=snapshot(n),base=progress(m),foes=enemies(n);let chosen=null;
 forecast:for(const horizon of [96,64,40]){chosen=null;
 search:for(const wait of [0,-8,-16,-24,8,16,32,48])for(const jump of (ground(m)?[-1,-9,-2,-4,-6,0,16,32,48,64]:[-1,-9,-2,16,32,48]))for(const delay2 of (jump<=-2&&jump!==-9?[0,8,16]:[0]))for(const aim of [0,1,2]){
  ContraJP.restoreState(n,structuredClone(state));let dead=false;const seq=[],ctl={ground:0,jumps:0,wasGround:true};
  for(let k=0;k<horizon;k++){const h=k<Math.abs(wait)?[...((f+k)%2===0?[1]:[]),...(wait<0?[6]:[])]:policy(f+k,k-Math.abs(wait),jump,aim,ctl,delay2);step(n,h);seq.push(h);const q=n.cpu.mem;if(q[0x90]===2||q[0x32]<life||q[0x38]){dead=true;break;}if(q[0x2c]>=8)break;}
  const q=n.cpu.mem,pp=progress(q),es=enemies(n),damage=foes.reduce((s,t)=>s+([17,18,22,23].includes(t.t)&&t.hp>0&&t.hp<200?t.hp-(es.find(e=>e.i===t.i&&e.t===t.t&&e.r<6)?.hp||0):0),0),score=(q[0x2c]>=8?1e6:0)+(pp-base)*5+damage*30+(dead?-1e5:0)-Math.max(0,q[0x31a]-208)*2-aim*.1;
  if(!chosen||score>chosen.score)chosen={jump,aim,wait,horizon,score,dead,pp,seq};if(!dead&&(pp-base>24||damage>0))break search;
 }
 if(!chosen.dead)break forecast;}
 if(chosen.dead){console.log('BLOCKED',f,base,chosen);break;}
 ContraJP.restoreState(n,structuredClone(state));const commit=chosen.seq.length;for(const h of chosen.seq){step(n,h);inputs.push(h);if(n.cpu.mem[0x90]===2)throw Error('Committed death');}f+=commit;
 console.log('RUN',f,progress(n.cpu.mem),n.cpu.mem[0x31a],chosen.jump,chosen.aim,chosen.score,enemies(n).filter(e=>e.hp<200&&[17,18,22,23].includes(e.t)));
 fs.writeFileSync(path.join(O,'hangar-forward-checkpoint.json'),JSON.stringify({state:n.toJSON(),inputs,f}));
}
