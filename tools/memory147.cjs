const {chromium}=require(process.env.PW||'C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const {createDevServer}=require('./serve-dev.cjs'),fs=require('fs'),path=require('path');
(async()=>{
for(const [root,id] of [['build-cache/mobile'+process.argv[2]+'/assets/www','new']]){
 const s=createDevServer(path.resolve(root),path.resolve(root,'local-game.nes'));
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
 try{
 const p=await b.newPage({viewport:{width:892,height:412},deviceScaleFactor:2.75,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>console.log('error',e.message));
 await p.addInitScript(()=>{
 window.refs147=[];
 const record=(o,n)=>{refs147.push([new WeakRef(o),n]);return o};
 const create=document.createElement;
 document.createElement=function(k,...args){const o=create.call(this,k,...args);return k==='canvas'||k==='img'?record(o,new Error().stack.split('\n')[2]):o};
 window.Image=new Proxy(Image,{construct:(t,args)=>record(new t(...args),'img')});
 const bitmap=createImageBitmap;
 window.createImageBitmap=async function(...args){const n=new Error().stack.split('\n')[2];return record(await bitmap.apply(window,args),n)};
 });
 await p.goto('http://127.0.0.1:'+s.address().port+'/pc-app/index.html',{waitUntil:'domcontentloaded'});
 p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,100))});await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:45000}).catch(async e=>{console.log(await p.evaluate(()=>[document.body.innerText.slice(0,200),window.gameBootState]));throw e});
 await p.tap('#story109',{timeout:5000});
 console.log(id,'tap',await p.evaluate(()=>[$('new-game').hidden,$('new-game').disabled,document.body.dataset.front]));
 const cdp=await p.context().newCDPSession(p);
 const out={};
 for(const n of [0,1,3,5,6,7,8,1]){
 if(n)await p.evaluate(async n=>{setNewArtTrial(true);await campaign059.start(n-1,'campaign','blue');paused=false},n);
 await p.waitForTimeout(1400);await p.evaluate(()=>{paused=true;paint()});
 await cdp.send('HeapProfiler.collectGarbage');
 const stats=await p.evaluate(()=>refs147.flatMap(([ref,name])=>{
 const o=ref.deref();if(!o)return [];
 const w=o.naturalWidth||o.width,h=o.naturalHeight||o.height;
 return w*h>64000?[[w,h,o.src?.slice(-85)||name]]:[]
 }));
 const mem=await cdp.send('Runtime.getHeapUsage');
 out[Object.keys(out).length]={n,stats,mem};
 console.log(n,stats.length,Math.round(stats.reduce((a,[w,h])=>a+w*h*4/1048576,0)),Math.round(mem.usedSize/1048576));
 fs.writeFileSync('verification-current/memory'+process.argv[2]+'.json',JSON.stringify(out));
 }
 }finally{await b.close();s.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
