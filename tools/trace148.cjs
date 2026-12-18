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
 await p.goto('http://127.0.0.1:'+s.address().port+'/pc-app/index.html',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:90000});
 await p.tap('#story109',{timeout:5000});
 console.log(id,'tap',await p.evaluate(()=>[$('new-game').hidden,$('new-game').disabled,document.body.dataset.front]));
 const cdp=await p.context().newCDPSession(p);
 await p.evaluate(fs.readFileSync(path.join(__dirname,'probe143.js'),'utf8'));
 for(const stage of [2]){
 await p.evaluate(async n=>{setNewArtTrial(true);await campaign059.start(n-1,'campaign','blue');paused=false;releaseKeys()},stage);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:2});
 await cdp.send('Tracing.start',{categories:'devtools.timeline,v8,blink.user_timing,gpu,cc,toplevel',transferMode:'ReturnAsStream'});
 const result=await p.evaluate(async()=>{
 const raf=()=>new Promise(requestAnimationFrame);
 let start=await raf(),t=start,n=0;
 performance.mark("begin144");const f=frame,intervals=[],costs=[],undo=[];
 for(const [o,k] of [[campaign059,'capture'],[nes,'toJSON'],[JSON,'stringify'],[Storage.prototype,'setItem'],[window,'copyNativeSnapshot106']]){
 const fn=o[k];let running=false;
 o[k]=function(...args){if(running)return fn.apply(this,args);running=true;const t=performance.now();try{return fn.apply(this,args)}finally{running=false;const dt=performance.now()-t;if(dt>1||k==='capture')costs.push([frame,k,+dt.toFixed(1)])}};
 undo.push(()=>o[k]=fn);
 }
 
 while(t-start<4800){
  nes.buttonDown(1,level===2?4:7);nes.buttonDown(1,1);
  if(n++%35<8)nes.buttonDown(1,0);else nes.buttonUp(1,0);
  const now=await raf();performance.mark("step"+frame);intervals.push([frame,+(now-t).toFixed(2)]);t=now
 }
 paused=true;await campaign059.pending;undo.forEach(fn=>fn());
 const snap=campaign059.snapshot, sizes={};
 if(snap)for(const [k,v] of Object.entries(snap.state.ppu))sizes[k]=JSON.stringify(v)?.length;
 return {costs,sizes,writes:campaign059.stats.writes,error:campaign059.saveError,f,frame,events:events143.splice(0),draws:draws143.splice(0),intervals,gl:renderer.gl.getError(),display:document.body.dataset.display,quality:mobileHeight130}
 });
 const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r));await cdp.send('Tracing.end');
 const {stream}=await done;let trace='';
 for(;;){const part=await cdp.send('IO.read',{handle:stream});trace+=part.data;if(part.eof)break}
 fs.writeFileSync('build-cache/trace148.json',trace);
 fs.writeFileSync('verification-current/trace'+process.argv[2]+'-'+stage+'.json',JSON.stringify(result));
 console.log(stage,result.f,result.frame,result.events.length,result.gl);
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
 }
 }finally{await b.close();s.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
