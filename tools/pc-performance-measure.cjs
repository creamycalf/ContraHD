/* Electron diagnostic entry: actual menu sessions, native inputs and CDP CPU sampling. */
const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder,headlessSurface=false})=>{
 const cpuSampling=!process.argv.includes('--perf-profile=off');
 fs.mkdirSync(folder,{recursive:true});const seconds=Number(process.argv.find(x=>x.startsWith('--perf-seconds='))?.split('=')[1]||120),stages=(process.argv.find(x=>x.startsWith('--perf-stages='))?.split('=')[1]||'1,3,5,8').split(',').map(Number);const report={scope:headlessSurface?'Browser compositor with same PC source and ordinary buttons; not packaged-exe acceptance or campaign clearance.':'Actual packaged executable, ordinary buttons; menu-start flag records whether actual practice UI was used; not campaign clearance.',stageSeconds:seconds,cpuSampling,diagnosticFocusGuard:true,cases:[],errors:[]},run=s=>win.webContents.executeJavaScript(s),debug=win.webContents.debugger;
 const summarize=a=>{if(!a.length)return{count:0,mean:0,p95:0,max:0,over33:0,over100:0};const v=[...a].sort((a,b)=>a-b);return{count:v.length,mean:v.reduce((a,b)=>a+b,0)/v.length,p95:v[Math.floor(v.length*.95)],max:v.at(-1),over33:v.filter(x=>x>33).length,over100:v.filter(x=>x>100).length};};
 win.webContents.on('console-message',(_e,level,message)=>{if(level>=3)report.errors.push(message);});win.webContents.on('render-process-gone',(_e,d)=>report.errors.push('Renderer gone: '+d.reason));
 try{
  for(let i=0;!await run('!!(window.campaign059?.ready&&renderAssetsReady)');i++){if(i>1200)throw Error('Boot timeout');await new Promise(r=>setTimeout(r,100));}
  report.gpu=await app.getGPUInfo('basic');report.renderer=await run('(()=>{const g=renderer.gl,e=g.getExtension("WEBGL_debug_renderer_info");return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER);})()');
  debug.attach('1.3');await debug.sendCommand('Profiler.enable');await debug.sendCommand('Profiler.setSamplingInterval',{interval:1000});
  const requestedSize={width:Number(process.env.CONTRA_PERF_WIDTH||1280),height:Number(process.env.CONTRA_PERF_HEIGHT||720)};
  if(!headlessSurface){const display=require('electron').screen.getPrimaryDisplay();win.setMinimumSize(0,0);win.webContents.setZoomFactor(1);win.setPosition(display.bounds.x,display.bounds.y);win.setContentSize(Math.round(requestedSize.width/display.scaleFactor),Math.round(requestedSize.height/display.scaleFactor));win.setMinimizable(false);win.setAlwaysOnTop(true,'floating');if(process.env.CONTRA_PERF_FULLSCREEN==='1'){win.setFullScreen(true);await new Promise(r=>setTimeout(r,1000));}win.showInactive();}
  // Windows applies monitor/DPI changes asynchronously. Fit from the actual
  // renderer size, not a possibly stale primary-monitor scale factor.
  if(!headlessSurface&&process.env.CONTRA_PERF_FULLSCREEN!=='1'){
   await new Promise(r=>setTimeout(r,500));
   for(let attempt=0;attempt<6;attempt++){
    const actual=await run('({w:innerWidth,h:innerHeight,dpr:devicePixelRatio})');
    if(Math.round(actual.w*actual.dpr)===requestedSize.width&&Math.round(actual.h*actual.dpr)===requestedSize.height)break;
    const [cw,ch]=win.getContentSize();win.setContentSize(Math.round(cw*requestedSize.width/(actual.w*actual.dpr)),Math.round(ch*requestedSize.height/(actual.h*actual.dpr)));
    await new Promise(r=>setTimeout(r,200));
   }
  }
  report.surfaceSize=await run('({width:innerWidth,height:innerHeight,dpr:devicePixelRatio,zoom:visualViewport.scale})');
  report.surfaceSize.physicalWidth=Math.round(report.surfaceSize.width*report.surfaceSize.dpr);report.surfaceSize.physicalHeight=Math.round(report.surfaceSize.height*report.surfaceSize.dpr);report.fullscreen=!headlessSurface&&win.isFullScreen();
  if(report.surfaceSize.physicalWidth!==requestedSize.width||report.surfaceSize.physicalHeight!==requestedSize.height)throw Error('Actual physical content size differs from requested performance resolution: '+JSON.stringify(report.surfaceSize));
  for(const stage of stages){if(!headlessSurface)win.showInactive();
   const requestedMode=process.env.CONTRA_PERF_MODE;
   if(requestedMode){if(!['stretch','wide','original'].includes(requestedMode))throw Error('Invalid performance mode');await run(`document.body.dataset.display=${JSON.stringify(requestedMode)};setWidescreenAspect('auto',false);`);}
   if(process.env.CONTRA_PERF_MENU==='1'){
    await run(`(async()=>{campaign059.home();document.getElementById('practice').click();document.querySelectorAll('#stage-grid .mission')[${stage-1}].click();document.getElementById('launch-run').click();for(let n=0;n<1800;n++){if(!booting&&!window.stagePresentationLoading106&&started&&nes.cpu.mem[0x30]===${stage-1}){paused=true;paint();return;}await new Promise(r=>setTimeout(r,100));}throw Error('Menu start timeout');})()`);
   }else{
   await run(`(async()=>{paused=true;await campaign059.start(${stage-1},"practice","blue");paused=true;await renderer.trialScenes.load(${stage});while(renderer.trialScenes.loading.has(${stage}))await new Promise(r=>setTimeout(r,0));await renderer.trialScenes.apply(${stage});paint();})()`);
   }

   if(cpuSampling)await debug.sendCommand('Profiler.start');
   await run(`(()=>{verifying=true;window.perfMeasure={start:performance.now(),firstFrame:frame,paint:[],present:[],presentEvents:[],longTasks:[],heartbeat:[],saves:[],lastPresent:null};const m=perfMeasure;if(!window.perfCaptureOriginal106){window.perfCaptureOriginal106=campaign059.capture;campaign059.capture=function(...args){const t=performance.now();try{return perfCaptureOriginal106.apply(this,args);}finally{if(window.perfMeasure)perfMeasure.saves.push({kind:'capture',at:t,duration:performance.now()-t,frame,lives:nes.cpu.mem[0x32]});}};}if(!window.perfMeasurePaintOriginal){window.perfMeasurePaintOriginal=paint;paint=function(){const z=window.perfMeasure,t=performance.now();try{return perfMeasurePaintOriginal();}finally{if(z){z.paint.push(performance.now()-t);if(z.lastPresent!==null){z.present.push(t-z.lastPresent);z.presentEvents.push({start:z.lastPresent,duration:t-z.lastPresent});}z.lastPresent=t;}}};}m.observer=new PerformanceObserver(list=>{for(const e of list.getEntries())m.longTasks.push({start:e.startTime,duration:e.duration});});m.observer.observe({type:'longtask'});m.timer=setInterval(()=>{const elapsed=performance.now()-m.start;m.heartbeat.push({ms:elapsed,frame,stage:level+1,paused,x:nes.cpu.mem[0x64]*256+nes.cpu.mem[0x65]});for(let b=0;b<8;b++)nes.buttonUp(1,b);nes.buttonDown(1,1);if(level===2){nes.buttonDown(1,4);nes.buttonDown(1,Math.floor(elapsed/1400)%2?6:7);}else nes.buttonDown(1,7);if(Math.floor(elapsed/500)%2)nes.buttonDown(1,0);},100);paused=false;})()`);
   await new Promise(r=>setTimeout(r,seconds*1000));
   const raw=await run('(()=>{paused=true;const m=perfMeasure;clearInterval(m.timer);m.observer.disconnect();const r={stage:level+1,elapsed:performance.now()-m.start,advanced:frame-m.firstFrame,start:m.start,paint:m.paint,present:m.present,longTasks:m.longTasks,heartbeat:m.heartbeat,presentEvents:m.presentEvents,saves:m.saves,gl:renderer.gl.getError(),roomCache:window.roomStateCacheAudit||null};window.perfMeasure=null;return r;})()');
   fs.writeFileSync(path.join(folder,`stage${stage}-timeline.json`),JSON.stringify({start:raw.start,heartbeat:raw.heartbeat,presentEvents:raw.presentEvents,longTasks:raw.longTasks,saves:raw.saves}));const {profile}=cpuSampling?await debug.sendCommand('Profiler.stop'):{profile:{nodes:[],samples:[],timeDeltas:[],startTime:0,endTime:0}};fs.writeFileSync(path.join(folder,`stage${stage}.cpuprofile`),JSON.stringify(profile));
   const nodes=new Map(profile.nodes.map(n=>[n.id,n])),weights=new Map();let time=0;const tasks=raw.longTasks.filter(t=>t.duration>100).map(t=>({...t,functions:new Map()}));
   for(let i=0;i<(profile.samples||[]).length;i++){const dt=profile.timeDeltas?.[i]||1000;time+=dt/1000;const id=profile.samples[i];weights.set(id,(weights.get(id)||0)+dt/1000);for(const t of tasks)if(time>=t.start-raw.start&&time<=t.start-raw.start+t.duration)t.functions.set(id,(t.functions.get(id)||0)+dt/1000);}
   const functions=map=>[...map].sort((a,b)=>b[1]-a[1]).slice(0,8).map(([id,ms])=>({name:nodes.get(id)?.callFrame.functionName||'(anonymous)',file:nodes.get(id)?.callFrame.url?.split('/').at(-1),line:(nodes.get(id)?.callFrame.lineNumber||0)+1,sampledMs:ms}));
   const row={mode:process.env.CONTRA_PERF_MODE||'default',width:Number(process.env.CONTRA_PERF_WIDTH||1280),height:Number(process.env.CONTRA_PERF_HEIGHT||720),menuStarted:process.env.CONTRA_PERF_MENU==='1',requestedStage:stage,endingStage:raw.stage,elapsed:raw.elapsed,advanced:raw.advanced,paint:summarize(raw.paint),presentationIntervals:summarize(raw.present),longTasksOver100:tasks.map(t=>({start:t.start,duration:t.duration,top:functions(t.functions)})),topFunctions:functions(weights),heartbeatMaxGap:Math.max(0,...raw.heartbeat.slice(1).map((x,i)=>x.ms-raw.heartbeat[i].ms)),stalledSamples:raw.heartbeat.slice(1).filter((x,i)=>x.frame===raw.heartbeat[i].frame&&!x.paused).length,pausedSamples:raw.heartbeat.filter(x=>x.paused).length,gl:raw.gl};row.nativeFramesPerSecond=raw.advanced/(raw.elapsed/1000);row.accepted=row.nativeFramesPerSecond>=55&&row.presentationIntervals.over33<=3&&row.presentationIntervals.over100===0&&row.paint.over100===0&&row.longTasksOver100.length===0&&row.stalledSamples===0&&row.pausedSamples===0&&!row.gl;report.cases.push(row);fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));await run('document.querySelectorAll(".overlay").forEach(e=>e.hidden=true);');fs.writeFileSync(path.join(folder,`stage${stage}.png`),(await win.webContents.capturePage()).toPNG());
  }
  report.passed=report.errors.length===0&&report.cases.length===stages.length&&report.cases.every(r=>r.accepted);
 }catch(e){report.passed=false;report.errors.push(String(e.stack||e));}
 fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.quit();
};
