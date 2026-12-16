const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder})=>{fs.mkdirSync(folder,{recursive:true});let errors=[];win.webContents.on('console-message',(_,l,m)=>{if(l>=3)errors.push(m)});win.webContents.on('render-process-gone',(_,d)=>errors.push(d));const run=s=>win.webContents.executeJavaScript(s),sleep=ms=>new Promise(r=>setTimeout(r,ms)),report={cases:[],errors,scope:'Packaged exe; ordinary inputs; accelerated progression is not realtime performance or full clearance'};
try{
 win.show();win.setContentSize(1920,1080);await win.webContents.debugger.attach('1.3');await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>1800)throw Error('boot timeout');await sleep(100)}
 await run(`window.addEventListener('error',e=>(window.releaseErrors??=[]).push(String(e.message)));window.addEventListener('unhandledrejection',e=>(window.releaseErrors??=[]).push(String(e.reason)));verifying=true;const v107Begin=begin;begin=async(...a)=>{try{return await v107Begin(...a)}finally{paused=true}};void 0;`);
 for(let stage=1;stage<=8;stage++){
 await run(`campaign059.home();document.getElementById('practice').click();document.querySelectorAll('#stage-grid .mission')[${stage-1}].click();document.getElementById('launch-run').click();`);
 for(let i=0;!await run('started&&!booting&&!window.stagePresentationLoading106');i++){if(i>1800)throw Error('stage timeout '+stage);await sleep(100)}
 await run(`paused=true;document.body.dataset.display='stretch';setWidescreenAspect('auto',false);paint();`);
 for(const point of ['opening','progress']){
 if(point==='progress')await run(`(()=>{deferFramePaint=true;try{for(let i=0;i<1800;i++){const up=[2,3,4].includes(level+1);for(let k=0;k<8;k++){const down=k===1&&i%6<3||k===7&&!up||k===4&&up||k===0&&i%120<40;down?nes.buttonDown(1,k):nes.buttonUp(1,k);}tick();}}finally{deferFramePaint=false;releaseKeys();paint();}})()`);
 await sleep(700);const file=`stage${stage}-${point}-stretch.png`;fs.writeFileSync(path.join(folder,file),(await win.webContents.capturePage()).toPNG());report.cases.push(await run(`({requestedStage:${stage},point:'${point}',file:'${file}',stage:level+1,frame,origin:renderer.getOrigin(renderer.worldStages[level],nes.ppu),fx:window.fxClaude?.audit,fxError:window.fxClaude?.error||null,gl:renderer.gl.getError(),pageErrors:window.releaseErrors||[]})`));
 }
 // Measure live rendering with normal unpaused game clock, using actual RAF timestamps.
 const perf=await run(`new Promise(resolve=>{releaseKeys();paused=false;const a=[];let prev;const end=performance.now()+10000;function f(t){if(prev!==undefined)a.push(t-prev);prev=t;if(performance.now()<end)requestAnimationFrame(f);else{paused=true;resolve({samples:a.length,averageMs:a.reduce((s,v)=>s+v,0)/a.length,worstMs:Math.max(...a),over33:a.filter(v=>v>33.333).length})}}requestAnimationFrame(f)})`);report.cases.push({stage,performance:perf});
 if([1,3].includes(stage)){await run(`document.body.dataset.display='original';setWidescreenAspect('auto',false);paint()`);fs.writeFileSync(path.join(folder,`stage${stage}-original.png`),(await win.webContents.capturePage()).toPNG())}
 fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));
 }
 report.pageErrors=await run('window.releaseErrors||[]');report.completed=true;
}catch(e){errors.push(String(e.stack||e));}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.quit()}};


