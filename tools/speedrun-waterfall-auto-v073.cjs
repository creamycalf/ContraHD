const {fs,path,R,O}=require('./speedrun-core-v073.cjs'),{spawnSync}=require('node:child_process');
for(let i=0;i<40;i++){
 let r=JSON.parse(fs.readFileSync(path.join(O,'clear3.json')));if(r.completed)break;const before=r.inputs.length;
 for(const name of ['speedrun-waterfall-v073.cjs','speedrun-waterfall-beam-v073.cjs']){
  r=JSON.parse(fs.readFileSync(path.join(O,'clear3.json')));if(r.completed)break;
  console.log('RUN',i,name,r.inputs.length,r.waypoint);const log=fs.openSync(path.join(O,`waterfall-auto-${i}-${name}.log`),'w');
  const result=spawnSync(process.execPath,[path.join(R,'tools',name),'--resume'],{cwd:R,env:process.env,stdio:['ignore',log,log],windowsHide:true});fs.closeSync(log);if(result.status!==0)throw Error('Planner failed '+result.status);
 }
 r=JSON.parse(fs.readFileSync(path.join(O,'clear3.json')));console.log('PROGRESS',r.completed,r.inputs.length,r.waypoint,r.final);if(r.inputs.length===before)break;
}
