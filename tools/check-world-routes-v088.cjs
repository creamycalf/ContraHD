const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const R=path.resolve(__dirname,'..'),G=R,Q=path.join(R,'verification-v088/routes');fs.mkdirSync(Q,{recursive:true});app.setPath('userData',path.join(Q,'isolated-scaling-profile'));let win,server;
const delay=t=>new Promise(r=>setTimeout(r,t));
app.whenReady().then(async()=>{const report={scope:'Same native snow-stage frame; presentation scaling comparison only'};try{
 server=http.createServer((req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname,f=p==='/local-game.nes'?path.join(R,'private/local-game.nes'):path.resolve(G,'.'+(p==='/pc-app/'?'/pc-app/preview-v088.html':p.endsWith('/')?p+'index.html':p));if(!f.startsWith(G+path.sep)&&f!==path.join(R,'private/local-game.nes'))throw Error('path');res.writeHead(200,{'Content-Type':{'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ogg':'audio/ogg','.gz':'application/gzip'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1920,height:1080,webPreferences:{sandbox:true,offscreen:true,backgroundThrottling:false}});const js=s=>win.webContents.executeJavaScript(s);
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);win.webContents.debugger.attach('1.3');await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
 for(let i=0;!await js('campaign059.ready&&renderAssetsReady');i++){if(i>80)throw Error('boot: '+JSON.stringify(await js('({boot:window.gameBootState,detail:document.getElementById("boot-detail")?.textContent})')));await delay(100);}

 await js('verifying=true;void 0');
 await js('campaign059.start(0,"campaign","blue").then(()=>{paused=true;paint();})');
 await js('campaign059.active=false;void 0');
 report.scope='Eight retained controller routes replayed from isolated per-stage seeds, full-frame native simulation with sampled presentation checks. Not a new continuous campaign, manual play, all-frame visual review or full-world widescreen acceptance.';
 report.stages=[];
 for(let stage=1;stage<=8;stage++){
  const route=JSON.parse(fs.readFileSync(path.join(R,'video/eight-speedrun-v074/source/clear'+stage+'.json')));
  const seed=JSON.parse(fs.readFileSync(path.join(R,'video/eight-speedrun-v074/source/clear'+stage+'-seed.json')));
  await js('window.route086='+JSON.stringify({seed,inputs:route.inputs})+';void 0');
  await js(`createCore();ContraJP.restoreState(nes,route086.seed);actors.reset();started=true;booting=false;paused=true;compatibleSession=false;campaign059.active=false;camera={x:0,y:0};lastLevel=-1;frame=0;clock=0;updateLevel();window.row086={stage:${stage},nativeFrames:0,paints:0,paintWrites:0,glErrors:[],branches:{},spawnPositions:[],retirePositions:[]};window.previousSlots086=new Array(16).fill(0);void 0`);
  for(let f=0;f<route.inputs.length;f+=300){
   const result=await js(`(()=>{const r=row086;for(let f=${f};f<Math.min(${f+300},route086.inputs.length);f++){
    const h=route086.inputs[f];for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);syncWideWorld088();r.nativeFrames++;
    const m=nes.cpu.mem;for(let i=0;i<16;i++){const active=m[0x4b8+i],old=previousSlots086[i];if(!old&&active&&r.spawnPositions.length<200)r.spawnPositions.push({f,slot:i,x:m[0x33e+i],y:m[0x324+i],type:m[0x528+i]});if(old&&!active&&r.retirePositions.length<200)r.retirePositions.push({f,slot:i,x:m[0x33e+i],y:m[0x324+i]});previousSlots086[i]=active;}
    if(f%120===0||f===route086.inputs.length-1){surface.lastKey=null;const before=JSON.stringify(nes.toJSON());paint();r.paints++;if(before!==JSON.stringify(nes.toJSON()))r.paintWrites++;const e=renderer.gl.getError();if(e)r.glErrors.push({f,e});const a=wideAudit083;if(a.errors?.length)r.glErrors.push({f,errors:a.errors});r.branches[a.branch]=(r.branches[a.branch]||0)+1;
     if(f===({1:2880,2:3480,3:4440,4:5280,5:6240,6:4440,7:4200,8:5400})[r.stage])r.capture={f,image:document.getElementById('wide-screen').toDataURL()};}
   }const result={stage:r.stage,nativeFrames:r.nativeFrames,paints:r.paints,paintWrites:r.paintWrites,glErrors:r.glErrors,capture:r.capture};r.capture=null;return result;})()`);
   if(result.capture){fs.writeFileSync(path.join(Q,'stage-'+stage+'-frame-'+result.capture.f+'.png'),Buffer.from(result.capture.image.split(',')[1],'base64'));delete result.capture;}fs.writeFileSync(path.join(Q,'progress.json'),JSON.stringify(result,null,2));
  }
  const row=await js('row086');
  const cpu=await js('nes.cpu.toJSON()');row.finalCpuMemoryMatches=cpu.mem.every((v,i)=>v===route.state.cpu.mem[i]);row.finalRegistersMatch=['REG_ACC','REG_X','REG_Y','REG_PC','REG_SP'].every(k=>cpu[k]===route.state.cpu[k]);
  row.completed=await js(`nes.cpu.mem[0x30]===${stage}||${stage}===8&&nes.cpu.mem[0x18]===6`);
  row.presentationChecksPassed=row.paintWrites===0&&row.glErrors.length===0;
  report.stages.push(row);
  const data=await js('document.getElementById("wide-screen").toDataURL()');fs.writeFileSync(path.join(Q,'stage-'+stage+'-last.png'),Buffer.from(data.split(',')[1],'base64'));
 }
 report.passed=report.stages.length===8&&report.stages.every(s=>s.completed&&s.finalCpuMemoryMatches&&s.finalRegistersMatch&&s.presentationChecksPassed);
 report.deliveryReady=false;report.remaining=['World simulation still native 256x240','Stages 2/3/4 projection unsupported','Snow regions 02-10 unfinished','No Android device validation'];

 }catch(e){report.passed=false;report.error=e.stack;report.shader=await win.webContents.executeJavaScript('renderer.pendingWhole048?.shaders.map(s=>renderer.gl.getShaderInfoLog(s))');fs.writeFileSync(path.join(Q,'fragment.glsl'),await win.webContents.executeJavaScript('renderer.pendingWhole048?.fragment||""')); }finally{fs.writeFileSync(path.join(Q,'scaling-report.json'),JSON.stringify(report,null,2));win?.destroy();server?.close();app.quit();}});
setTimeout(()=>app.exit(1),1800000).unref();
