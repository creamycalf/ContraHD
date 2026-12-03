'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),B=path.join(R,process.env.PRACTICE_ASSETS||'build-cache/mobile-v030-assets/www'),O=path.join(R,process.env.PRACTICE_OUTPUT||'verification-v031/reproduce');
fs.mkdirSync(O,{recursive:true});app.setPath('userData',path.join(R,'build-cache/v031-practice-'+(process.env.PRACTICE_PROFILE||'reproduce')));
const report={platform:'Chromium touch emulation, not a physical Android device',stages:[],errors:[]};let win,server;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');if(req.method==='POST'){const a=[];req.on('data',c=>a.push(c));req.on('end',()=>{fs.writeFileSync(path.join(O,path.basename(u.pathname)+'.png'),Buffer.from(Buffer.concat(a).toString().split(',')[1],'base64'));res.end('ok')});return;}
  let f=path.resolve(B,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(B+path.sep))throw Error('Invalid path');if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  if(process.env.PRACTICE_FAIL==='1'&&u.pathname.endsWith('/v018-worlds/campaign.json')){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});if(process.env.PRACTICE_PENDING==='1'&&u.pathname.endsWith('/v018-worlds/campaign.json'))setTimeout(()=>fs.createReadStream(f).pipe(res),14000);else fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:844,height:390,useContentSize:true,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 const js=s=>win.webContents.executeJavaScript(s,false);
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);win.webContents.debugger.attach('1.3');const cdp=(n,a)=>win.webContents.debugger.sendCommand(n,a);
 await cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 for(let n=0;!await js('!!window.mobileBoot?.ready');n++){if(n>300)throw Error('Boot timeout');await pause(100)}
 await js('window.pcReady');if(process.env.PRACTICE_PENDING!=='1'&&process.env.PRACTICE_FAIL!=='1'&&!await js('window.hdReady'))throw Error('HD not ready');await js('verifying=true;void 0');
 async function tap(selector){const p=await js(`(()=>{const b=document.querySelector(${JSON.stringify(selector)});if(!b||b.disabled)throw Error('Control unavailable');b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,...p,radiusX:7,radiusY:7,force:1}]});await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 const stages=process.env.PRACTICE_FAIL==='1'?[2]:process.env.PRACTICE_CANCEL==='1'?[5]:process.env.PRACTICE_PENDING==='1'?[2]:[1,2,3,4,5,6,7,8];
 for(const stage of stages){
  if(stage!==stages[0])await tap('#menu-button');await tap('#practice');
  if(process.env.PRACTICE_CANCEL==='1'){
   await tap('.mission:nth-child(2)');if(!await js("practiceReadyState.pending&&!started"))throw Error('Practice did not wait for HD');
   await tap('#stage-back');if(!await js("practiceReadyState.stage===null&&!started&&document.getElementById('stage-menu').hidden"))throw Error('Back failed to cancel queued practice');
   report.queuedPracticeCancelled=true;await tap('#practice');
  }
  await tap('.mission:nth-child('+stage+')');
  if(process.env.PRACTICE_FAIL==='1'){
   for(let n=0;!await js("window.practiceReadyState?.mode==='hd-error'");n++){if(n>150)throw Error('HD failure was not shown in selection');await pause(100)}
   report.hdFailureDidNotSilentlyStart=await js("!started&&!booting&&!document.getElementById('practice-ready').hidden&&!document.getElementById('practice-reload').hidden&&document.getElementById('practice-ready-text').textContent.includes('campaign.json')");
   if(!report.hdFailureDidNotSilentlyStart)throw Error('Failure silently entered or lacked actual resource error');
   fs.writeFileSync(path.join(O,'hd-failure-selection.png'),(await win.webContents.capturePage()).toPNG());await tap('#practice-compatible');
  }
  for(let n=0;!await js(`started&&!booting&&practice&&level===${stage-1}`);n++){if(n>300)throw Error('Practice '+stage+' timed out: '+await js("document.getElementById('loading').textContent"));await pause(100)}
  await js('paused=true;void 0');
  const result=await js(`(async()=>{
   const samples=[];
   for(const advance of [12,108]){
    for(let n=0;n<advance;n++)tick();paint();const before=JSON.stringify(nes.toJSON());
    const on=ctx.getImageData(0,0,1024,960).data;await fetch('/stage-${stage}-'+(advance===12?'entry':'idle')+'-hd',{method:'POST',body:screen.toDataURL()});
    const previousHD=showHD,previousMaterials=materials;showHD=false;materials=false;paint();const off=ctx.getImageData(0,0,1024,960).data;
    await fetch('/stage-${stage}-'+(advance===12?'entry':'idle')+'-native',{method:'POST',body:screen.toDataURL()});showHD=previousHD;materials=previousMaterials;paint();
    let changed=0;for(let y=0;y<240;y++)for(let x=0;x<256;x++){const j=(y*4*1024+x*4)*4;if(on[j]!==off[j]||on[j+1]!==off[j+1]||on[j+2]!==off[j+2])changed++;}
    samples.push({advance,frame,stage:level+1,routine:nes.cpu.mem[0x2c],location:nes.cpu.mem[0x40],mode:nes.cpu.mem[0x18],bank0:nes.mmap.toJSON().jpChrBanks?.[0],play:gameplayPresentationActive(),hd:hdAvailable(),showHD,materials,coreUnchanged:before===JSON.stringify(nes.toJSON()),changed,whole:renderer.wholeStats,actor:actors.lastDraw,webglError:renderer.gl.getError()});
   }return{requestedStage:${stage},samples};
  })()`);
  report.stages.push(result);fs.writeFileSync(path.join(O,'partial.json'),JSON.stringify(report,null,2));console.log('stage '+stage+' '+JSON.stringify(result.samples.map(s=>({play:s.play,hd:s.hd,changed:s.changed,whole:s.whole?.masterPixels,matches:s.whole?.sourceMatches,samples:s.whole?.sourceSamples}))));
 }
 report.passed=report.stages.length===stages.length&&report.stages.every(s=>s.samples.every(f=>f.stage===s.requestedStage&&f.play&&(process.env.PRACTICE_FAIL==='1'?!f.hd&&f.changed===0:f.hd&&f.changed>10000)&&f.coreUnchanged&&!f.webglError));
}catch(e){report.passed=false;report.failure=e.stack||String(e);process.exitCode=1}finally{fs.writeFileSync(path.join(O,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({passed:report.passed,failure:report.failure}));win?.destroy();server?.closeAllConnections();server?.close();app.quit()}});
setTimeout(()=>{fs.writeFileSync(path.join(O,'timeout.txt'),'Practice verification timed out');app.quit()},360000).unref();
