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

for(const [start,end] of [[0,45750]]){
 const result=await run(`(async()=>{
  deferFramePaint=true;
  try{while(frame<${start}){tick();if(frame%90===0)await sleep(0)}}finally{deferFramePaint=false}
  if(level===2)await renderer.trialScenes.apply(3);
  paint();await new Promise(requestAnimationFrame);
  const rows=[],old=tick,p=paint,f=audio.flush,c=campaign059.capture,gl=renderer.gl,g=gl.texImage2D,h=gl.texSubImage2D;
  window.trace126={large:[],long:[],switches:[]};
  const obs=new PerformanceObserver(list=>{for(const e of list.getEntries())trace126.long.push([e.startTime,e.duration])});
  obs.observe({entryTypes:['longtask']});
  let cpu=0,draw=0,sound=0,save=0,upload=0;
  tick=function(){const t=performance.now();old();cpu+=performance.now()-t};
  paint=function(){const t=performance.now();p();draw+=performance.now()-t};
  audio.flush=function(){const t=performance.now();f.call(this);sound+=performance.now()-t};
  campaign059.capture=function(){const t=performance.now();c.call(this);save+=performance.now()-t};
  gl.texImage2D=function(...a){const t=performance.now();g.apply(this,a);const dt=performance.now()-t;upload+=dt;
  if(dt>3){const img=a.at(-1);trace126.large.push([frame,level+1,dt,img?.width||a[3],img?.height||a[4],new Error().stack.slice(0,480)])}};
  gl.texSubImage2D=function(...a){const t=performance.now();h.apply(this,a);upload+=performance.now()-t};
  let previous=0,at=-1;lag=0;paused=false;
  try{
   while(frame<${end}&&nes.cpu.mem[0x18]!==6){
    const now=await new Promise(requestAnimationFrame);
    if(frame===at)continue;
    rows.push([frame,previous?now-previous:0,cpu,draw,sound,save,upload,level+1,renderer.wholeStats?.origin?.y,nes.cpu.mem[0x90],campaign059.stats.writes,nes.cpu.mem[0x2c],nes.cpu.mem[0x334],nes.cpu.mem[0x31a],window.contactAudit111?.standing,window.contactAudit111?.foot,window.contactAudit111?.target,window.contactAudit111?.lift,actors.lastDraw?.label,renderer.wholeStats?.origin?.x,now,performance.now()-now]);
    if(rows.length%900===0)console.info('audit125 '+frame+' '+level);
    previous=now;at=frame;cpu=draw=sound=save=upload=0;
   }
  }finally{paused=true;tick=old;paint=p;audio.flush=f;campaign059.capture=c;gl.texImage2D=g;gl.texSubImage2D=h}
  obs.disconnect();return rows
 })()`);
 report.trace=await run("({...trace126,uploads:window.uploaded115,loads:window.earlyLoad111,err:window.preloadError111})");
 report[start]=result;await snap('combat'+start);
 fs.writeFileSync(path.join(folder,'progress.json'),JSON.stringify(report));
}
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report));app.exit(0)}
};
