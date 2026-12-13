const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../verification-current'),out=path.join(root,'v112-review');
const dirs=['v112-r3-dev','v112-r2-pkg'];
const reports=dirs.map(d=>JSON.parse(fs.readFileSync(path.join(root,d,'report.json'),'utf8')));
const ids=Object.keys(reports[0]).filter(k=>/^\d-\d+$/.test(k));
for(const a of reports){
 assert(!a.error);assert.equal(a.trace.at(-1).k,'8/6/0/false');
 assert.equal(a['7-04950'].stats.door.open,false);assert.equal(a['7-05400'].stats.door.open,true);
 for(const id of ids){
  const r=a[id];assert.equal(r.frame,reports[0][id].frame);
  assert.equal(r.stats.gl,0);assert.equal(r.stats.wind.enabled,[1,3,5].includes(r.level));
  assert.deepEqual(r.stats.tiles,reports[0][id].stats.tiles);
 }
}
const shots=['7-04950','7-05400','8-03450','8-03600','8-03750','8-03900'];
const tests=ids.filter(id=>fs.existsSync(path.join(root,dirs[1],id+'-wind.jpg')));
for(const dir of dirs)for(const id of tests){
 const img=s=>fs.readFileSync(path.join(root,dir,id+s+'.jpg'));
 assert(!img('').equals(img('-wind')),dir+id);
}
const html=`<!doctype html><meta charset=utf-8><title>v112 场景复核</title>
<style>body{max-width:1100px;background:#10151b;color:#edf1f5;margin:auto;font:17px/1.55 system-ui;padding:24px}img{max-width:100%;display:block}button{font:inherit;padding:7px 16px;margin:4px;border-radius:6px;border:0;background:#364756;color:white;cursor:pointer}button.on{background:#e1bd70;color:#181818}nav{position:sticky;top:0;background:#10151bef;padding:12px 0}small{color:#bbd7d7}</style>
<h1>v112 场景对照</h1>
<p>关底可切换上版与新版。植被部分只改变风动时间，便于对比细小变化。两张静帧无法反映实际播放速度。</p>
<nav id="options"></nav><main></main><script>
const dirs=${JSON.stringify(dirs)},shots=${JSON.stringify(shots)},tests=${JSON.stringify(tests)};
function show(n){
 document.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',i===n));
 document.querySelector('main').innerHTML=(n===0?shots.filter(id=>!['8-03450','8-03750'].includes(id)):n<3?shots:tests).map(id=>{
 const dir=n===0?'v111-r2-pkg':n===1?dirs[0]:dirs[1];
 const suffix=n===4?'-wind':n===5?'-still':'';
 return '<p><small>第'+id[0]+'关 · '+id+'</small><img width="960" height="540" src="../'+dir+'/'+id+suffix+'.jpg"></p>'
 }).join('');
}
['关底旧包','关底预览','关底新包','植被时点一','一秒后','关闭新增风动'].forEach((s,i)=>{const b=document.createElement('button');b.textContent=s;b.onclick=()=>show(i);document.querySelector('nav').append(b)});show(2);
</script>`;
fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'index.html'),html);
console.log({samples:ids.length,tests,end:reports.map(a=>a.trace.at(-1).f)});
