const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder,routes})=>{
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n)),report={};
 const snap=async name=>{await wait(36);const img=await win.webContents.capturePage();fs.writeFileSync(path.join(folder,name+'.jpg'),img.resize({width:960}).toJPEG(90))};
 try{
 if(folder.endsWith('-skip'))await run('window.testSkip111=true');win.show();win.setContentSize(1920,1080);
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>1200)throw Error('boot timeout');await wait(100)}
await run(`(async()=>{window.CONTRA_PC_FULL_ATLAS=true;verifying=true;transitionFastForwardEnabled=true;window.checkpoints111=[];window.skipTest111=location.search.includes('skip111')||Boolean(window.testSkip111);window.testKeys111=[];window.trace109=[];window.skip109=0;window.count109={};setNewArtTrial(true);await campaign059.start(0,'campaign','blue');paused=true;})()`);
const windowSkip=await run("skipTest111");const base=routes||path.join(__dirname,'campaign-inputs');const seed=JSON.parse(fs.readFileSync(path.join(base,'initial-seed.json'),'utf8'));await run(`(()=>{createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;
document.body.dataset.display='stretch';setWidescreenAspect('auto',false);paint()})()`);
const route=Array.from({length:8},(_,i)=>JSON.parse(fs.readFileSync(path.join(base,(i+1)+'.json'),'utf8')).inputs).flat();
report.transitions=[];
await run(`(()=>{
 window.route111=${JSON.stringify(route)};
 const original=tick;
 window.batches111=[];
 tick=function(){
 const h=route111[frame]||[];
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
 const before=frame,t=performance.now();
 const press=skipTest111&&nes.cpu.mem[0x2c]===9;
 if(press)keys.add('KeyX');
 original();
 if(press)keys.delete('KeyX');
 if(frame-before>1)batches111.push(performance.now()-t);
 if(window.target111===level&&nativeControlReady048()){paused=true;window.target111=null}
 };
})()`);
for(let stage=1;stage<=7;stage++){
 const result=await run(`(async()=>{
 deferFramePaint=true;
 try{while(frame<route111.length&&nes.cpu.mem[0x2c]!==8){tick();if(frame%150===0)await sleep(0)}}finally{deferFramePaint=false}
 if(level!==${stage-1}||frame===route111.length)throw Error('missed settlement '+frame);
 const initial=frame;paint();batches111.length=0;
 const start=performance.now();window.target111=${stage};lag=0;paused=false;
 let worst=0,prev=start,slowestFrame=null;
 while(window.target111!==null){
  await new Promise(requestAnimationFrame);
  const now=performance.now();if(now-prev>worst){worst=now-prev;slowestFrame=frame}prev=now;
  if(now-start>45000)throw Error('control timeout '+frame);
 }
 return {stage:${stage},initial,control:frame,elapsed:performance.now()-start,nativeDuration:(frame-initial)*1000/60,slowestFrame,uploaded:window.uploaded115?.includes(level+1)||false,maxPresentGap:worst,maxBatch:Math.max(...batches111),remaining:nes.cpu.mem[0x32]+1,preload:window.earlyLoad111?.[${stage+1}]}
 })()`);
 report.transitions.push(result);fs.writeFileSync(path.join(folder,'progress.json'),JSON.stringify(report));
}
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.exit(0)}
};