const {chromium}=require(process.env.PW||'C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const {createDevServer}=require('./serve-dev.cjs'),fs=require('fs'),path=require('path');
(async()=>{
for(const [root,id] of [['build-cache/mobile142/assets/www','new'],['build-cache/verified140/assets/www','old']]){
 const s=createDevServer(path.resolve(root),path.resolve(root,'local-game.nes'));
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
 try{
 const p=await b.newPage({viewport:{width:892,height:412},deviceScaleFactor:2.75,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>console.log('error',e.message));
 await p.goto('http://127.0.0.1:'+s.address().port+'/pc-app/index.html',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:90000});
 await p.tap('#story109',{timeout:5000});
 console.log(id,'tap',await p.evaluate(()=>[$('new-game').hidden,$('new-game').disabled,document.body.dataset.front]));
 const cdp=await p.context().newCDPSession(p);
 for(const stage of [3,6,7,8]){
 await p.evaluate(async n=>{setNewArtTrial(true);await campaign059.start(n-1,'campaign','blue');paused=false;releaseKeys()},stage);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:2});
 const result=await p.evaluate(async()=>{
 const raf=()=>new Promise(requestAnimationFrame);
 const data=[];let t0=await raf(),last=t0;
 const prev=paint,cost=[];paint=function(){const t=performance.now();prev();cost.push(performance.now()-t)};
 let n=0;const first=frame;
 while(last-t0<10000){nes.buttonDown(1,7);nes.buttonDown(1,1);if(n++%40<7)nes.buttonDown(1,0);else nes.buttonUp(1,0);
 const t=await raf();data.push(t-last);last=t;}
 paint=prev;paused=true;
 const stats=a=>{a.sort((x,y)=>x-y);return [a.length,...[.5,.95,1].map(q=>+a[Math.floor(q*(a.length-1))].toFixed(2)),a.filter(x=>x>50).length]};
 return {elapsed:last-t0,steps:frame-first,display:document.body.dataset.display,quality:mobileHeight130,raf:stats(data),paint:stats(cost),gl:renderer.gl.getError()}
 });
 console.log(id,stage,JSON.stringify(result));
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 }
 if(id==='new')console.log('clock',await p.evaluate(()=>{
  const raf=requestAnimationFrame,results=[];
  try{
   window.requestAnimationFrame=()=>0;
   for(const [mode,native] of [['stretch',false],['original',false],['original',true]]){
    document.body.dataset.display=mode;window.native122=native;
    paused=false;lag=0;previous=1000;const f=frame;
    for(let i=1;i<=120;i++)loop(1000+i*1000/120);
    results.push([mode,native,frame-f]);
   }
  }finally{window.requestAnimationFrame=raf;paused=true;window.native122=false}
  return results;
 }));
 console.log(id,'loss',await p.evaluate(async()=>{
 const r=campaign059;r.profile.run.restartRequired=true;nes.cpu.mem[0x18]=7;nes.cpu.mem[0x106]=110;r.afterFrame(nes);paint();await Promise.resolve();
 return [r.failed,document.body.dataset.front,window.presentationFlowStats063?.branch,getComputedStyle($('failure-menu')).backgroundColor]
 }));
 }finally{await b.close();s.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
