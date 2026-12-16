/* Offline review of observed samples only. No inferred tile states between captures. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const base=path.resolve(__dirname,'../verification-current'),out=path.join(base,'v111-r2-summary');
const dir=k=>'v111-r2-'+k,read=k=>JSON.parse(fs.readFileSync(path.join(base,dir(k),'report.json'),'utf8'));
fs.mkdirSync(out,{recursive:true});
const summary={},hash=v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex').slice(0,16);
const pages=['<!doctype html><meta charset=utf-8><title>v111 R2 采样对照</title><style>body{background:#111822;color:#eee;font:16px system-ui;margin:4%}img{width:33%;vertical-align:middle}img.raw{image-rendering:pixelated;width:21%}figure{margin:18px 0}a{color:#85dfdf}small{display:block;color:#abc}</style><h1>八关采样对照 · R2</h1>左为开发预览，中为独立包，右为同帧原生画面。第八关只在两个采样点附原比例高清画面。哈希范围为原生背景图块编号 x64–223、y16–191。镜头滚动也会改变哈希。<p>'];
const dev=read('dev'),pkg=read('pkg');
for(const k of ['dev','pkg']){
 const a=k==='dev'?dev:pkg,b=read(k+'-skip');
 if(a.error||b.error)throw Error(a.error||b.error);
 if(a.control.checkpoints.length!==8||b.control.checkpoints.length!==8)throw Error('missing stage');
 const parity=Array.from({length:8},(_,i)=>{
  const x=a.control.checkpoints[i],y=b.control.checkpoints[i];
  if(x.ram.length!==2048||y.ram.length!==2048)throw Error('incomplete RAM');
  return {stage:i+1,normal:x.frame,skip:y.frame,lives:[x.remaining,y.remaining],changes:x.ram.filter((v,n)=>v!==y.ram[n]).length};
 });
 summary[k]={parity,keys:b.control.testKeys,end:[a.trace.at(-1),b.trace.at(-1)],load:a.control.load,lines:Array.from({length:8},(_,i)=>a['line'+(i+1)])};
}
const images=(id,raw=false)=>['dev','pkg'].map(k=>'<img loading="lazy" src="../'+dir(k)+'/'+id+'.jpg">').join('')+(raw?'<img class="raw" loading="lazy" src="../'+dir('pkg')+'/'+id+'.png">':'');
const rows=[];
for(let i=1;i<=8;i++)pages.push('<a href="#s'+i+'">第'+i+'关</a>　');
for(let i=1;i<=8;i++){
 pages.push('<h2 id="s'+i+'">第'+i+'关</h2>脚底参考线<br>'+images('line'+i));
 for(const [id,r] of Object.entries(pkg).filter(([key])=>key.startsWith(i+'-'))){
  const d=dev[id],tiles=hash(r.stats.tiles),s=r.stats.states||{};
  const match=!!d&&d.frame===r.frame&&d.routine===r.routine&&hash(d.stats.tiles)===tiles;
  const status={id,frame:r.frame,routine:r.routine,origin:r.stats.origin,tiles,match,state:s};
  rows.push(status);
  const alt=i===8&&[1200,3600].includes(+id.slice(2))?'<img loading="lazy" src="../'+dir('pkg')+'/'+id+'-original.jpg">':'';
  pages.push('<figure>'+id+' · 帧 '+r.frame+' · 阶段 '+r.routine+' · '+(s.exit||'')+' · '+tiles+' · '+(match?'两端帧和图块一致':'需复核')+'<br>'+images(id,i!==8)+alt+'</figure>');
 }
}
summary.samples=rows.length;summary.mismatches=rows.filter(r=>!r.match).map(r=>r.id);
for(const [name,obj] of Object.entries({summary,states:rows}))fs.writeFileSync(path.join(out,name+'.json'),JSON.stringify(obj,null,2));
fs.writeFileSync(path.join(out,'index.html'),pages.join('\n'));
console.log(summary.samples,summary.mismatches,summary.pkg.parity,summary.pkg.keys,summary.dev.end);
