const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),cp=require('child_process');
const root=path.resolve(__dirname,'../verification-current');
const dirs=['dev','pkg'].map(k=>path.join(root,'v114-r2-'+k));
const read=dir=>JSON.parse(fs.readFileSync(path.join(dir,'report.json'),'utf8'));
const [dev,pkg]=dirs.map(read),prior=read(path.join(root,'v112-r2-pkg'));
const ids=Object.keys(pkg).filter(id=>/^[1378]-/.test(id));
for(const data of [dev,pkg]){
 assert(!data.error);assert.equal(data.trace.at(-1).k,'8/6/0/false');
 assert.deepEqual(data.control.checkpoints,prior.control.checkpoints);
 for(const id of ids){
  const r=data[id];assert.equal(r.stats.gl,0);assert.equal(r.frame,pkg[id].frame);
  assert.deepEqual(r.stats.tiles,pkg[id].stats.tiles);
  if(r.level===7&&r.stats.states.exit)assert.deepEqual(r.stats.door.core,[204,129]);
 }
 assert.equal(data['7-04920'].stats.door.open,false);
 assert.equal(data['7-05400'].stats.door.open,true);
}
console.log(ids.map(id=>[id,pkg[id].routine,pkg[id].stats.states.exit]));
for(const cwd of dirs){
 const render=(inputs,filter,name)=>{
  if(fs.existsSync(path.join(cwd,name)))return;
  cp.execFileSync('ffmpeg',['-loglevel','error',...inputs.flatMap(f=>['-i',f]),'-filter_complex',filter,name],{cwd});
 };
 const shots=['7-04920','7-05400'];
 render(shots.map(f=>f+'.jpg'),'[0:v]crop=334:312:588:144[a];[1:v]crop=334:312:588:144[b];[a][b]hstack','hatch.png');
 for(const id of shots){
  render([id+'.jpg',id+'.png'],'[0:v]format=rgb24,crop=334:312:588:144[a];[1:v]scale=960:540:flags=neighbor,format=rgb24,crop=334:312:588:144[b];[a][b]blend=all_mode=average','overlay-'+id+'.png');
 }
}
