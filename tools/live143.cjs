const {chromium}=require(process.env.PW||'C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const {createDevServer}=require('./serve-dev.cjs'),fs=require('fs'),path=require('path');
(async()=>{
for(const [root,id] of [['build-cache/mobile143/assets/www','new']]){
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
 await p.evaluate(fs.readFileSync(path.join(__dirname,'probe143.js'),'utf8'));
 for(const stage of [3,6,7,8]){
 await p.evaluate(async n=>{setNewArtTrial(true);await campaign059.start(n-1,'campaign','blue');paused=false;releaseKeys()},stage);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:2});
 const result=await p.evaluate(async()=>{
 const raf=()=>new Promise(requestAnimationFrame);
 let start=await raf(),t=start,n=0;
 const f=frame,intervals=[];
 while(t-start<16000){
  nes.buttonDown(1,level===2?4:7);nes.buttonDown(1,1);
  if(n++%35<8)nes.buttonDown(1,0);else nes.buttonUp(1,0);
  const now=await raf();intervals.push([frame,+(now-t).toFixed(2)]);t=now
 }
 paused=true;
 return {f,frame,events:events143.splice(0),draws:draws143.splice(0),intervals,gl:renderer.gl.getError(),display:document.body.dataset.display,quality:mobileHeight130}
 });
 fs.writeFileSync('verification-current/after143-'+stage+'.json',JSON.stringify(result));
 console.log(stage,result.f,result.frame,result.events.length,result.gl);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 }
 }finally{await b.close();s.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
