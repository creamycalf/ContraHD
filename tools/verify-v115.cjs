const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),cp=require('child_process');
const root=path.resolve(__dirname,'../verification-current');
const read=d=>JSON.parse(fs.readFileSync(path.join(root,d,'report.json'),'utf8'));
const dirs=['v115-r5-dev','v115-r5-pkg'];
const [dev,pkg]=dirs.map(read);
const prior=read('v114-r2-pkg');
const ids=Object.keys(pkg).filter(k=>/^\d-\d+$/.test(k));
const info={samples:ids.length,feet:[],reflections:[],timing:[]};
for(const r of [dev,pkg]){
 assert(!r.error&&!r.control.loadError);assert.equal(r.trace.at(-1).k,'8/6/0/false');
 assert.deepEqual(r.control.checkpoints,prior.control.checkpoints);
 for(const id of ids){
  assert.equal(r[id].stats.gl,0,id);
  assert.equal(r[id].frame,pkg[id].frame,id);
  assert.deepEqual(r[id].stats.tiles,pkg[id].stats.tiles,id);
 }
 const rows=[];
 for(let i=1;i<=8;i++){
  assert(r['guide'+i]);
  const samples=r.feet.filter(v=>v[0]===i&&v[3]?.standing&&v[5]==='source-pose-hd');
  const offsets=samples.filter(v=>v[3].target!==undefined).map(v=>Math.abs(v[3].foot-v[3].target));
  rows.push({stage:i,standing:samples.length,measured:offsets.length,maxTargetResidual:offsets.length?Math.max(...offsets):null,overOne:offsets.filter(n=>n>1).length});
 }
 info.feet.push(rows);
}
const lum=(dir,id,x,y,w,h)=>{
 const data=cp.execFileSync('ffmpeg',['-loglevel','error','-i',path.join(root,dir,id+'.jpg'),'-vf','crop='+[w,h,x,y].join(':' )+',format=gray','-f','rawvideo','-']);
 return {mean:Math.round(data.reduce((a,b)=>a+b,0)/data.length),bright:data.filter(n=>n>=160).length};
};
for(const [id,wx,top] of [['1-00720',832,170],['1-01020',1120,170],['1-02940',3040,227],['1-03000',3120,227]]){
 const x=Math.round((wx-pkg[id].stats.origin.x)*3.75)-52,y=Math.round(top*2.25);
 info.reflections.push({id,wx,before:lum('v115-probe-dev',id,x,y,104,538-y),after:lum(dirs[1],id,x,y,104,538-y)});
}
for(const s of ['','-skip']){
 const readTime=dir=>read(dir+'-pkg-timing'+s).transitions;
 const old=readTime('v114-r1'),a=readTime('v115-r5');
 assert.equal(a.length,7);
 info.timing.push(a.map((r,i)=>{
  assert.equal(r.control,old[i].control);
  return [i+1,Math.round(old[i].elapsed),Math.round(r.elapsed),Math.round(old[i].maxPresentGap),Math.round(r.maxPresentGap),r.uploaded,r.slowestFrame-r.control];
 }));
}
const summary=path.join(root,'v115-r5-summary');fs.mkdirSync(summary,{recursive:true});
fs.writeFileSync(path.join(summary,'metrics.json'),JSON.stringify(info,null,2));
const links=(name,items)=>'<h2>'+name+'</h2>'+items.map(([label,dir,id])=>'<figure><figcaption>'+label+'</figcaption><a href="../'+dir+'/'+id+'.jpg"><img loading="lazy" src="../'+dir+'/'+id+'.jpg"></a></figure>').join('');
let html='<!doctype html><meta charset=utf-8><title>v115 画面对照</title><style>body{background:#101823;color:white;font:16px system-ui;margin:3%}figure{width:48%;display:inline-block;margin:1%}img{width:100%}figcaption{padding:8px}</style><h1>v115 画面对照</h1>点击可查看截图。青线是脚底参考，橙线为修正前。室内透视关保留原位置。';
for(const [label,id]of [['旋转机关','alt-2760'],['墙面机关','alt-2430'],['第一座桥','1-00720'],['第二座桥','1-01020'],['要塞前','1-02940'],['雪地','5-00900']]){
 const alt=id.startsWith('alt');
 html+=links(label,[['修改前',alt?'v115-long-alt-dev':'v115-probe-dev',id],['独立包',alt?'v115-r5-pkg-alt':dirs[1],id]]);
}
for(let i=1;i<=8;i++)html+=links('第'+i+'关 · '+pkg['guide'+i],[['画面',dirs[1],pkg['guide'+i]],['参考线',dirs[1],'guide'+i]]);
fs.writeFileSync(path.join(summary,'index.html'),html);console.log(JSON.stringify(info));
