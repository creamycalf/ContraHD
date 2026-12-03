const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),{createDevServer}=require('./serve-dev.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-current/pose-usage');fs.mkdirSync(out,{recursive:true});app.setPath('userData',path.join(out,'isolated-profile'));let win,server;
app.whenReady().then(async()=>{const report={scope:'Observed player crop sources in eight isolated native controller routes. This is crop usage, not campaign or widescreen acceptance.',stages:[]};try{
 server=createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1280,height:960,webPreferences:{sandbox:true,offscreen:true,backgroundThrottling:false}});const js=s=>win.webContents.executeJavaScript(s);
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);
 for(let i=0;!await js('window.campaign059?.ready&&renderAssetsReady');i++){if(i>600)throw Error('Boot timeout');await new Promise(r=>setTimeout(r,100));}
 for(let stage=1;stage<=8;stage++){
  const seed=JSON.parse(fs.readFileSync(path.join(root,`video/eight-speedrun-v074/source/clear${stage}-seed.json`))),inputs=JSON.parse(fs.readFileSync(path.join(root,`video/eight-speedrun-v074/source/clear${stage}.json`))).inputs;
  await js(`verifying=true;window.transitionFastForwardEnabled=false;campaign059.active=false;createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});started=true;paused=true;frame=0;camera={x:0,y:0};lastLevel=-1;actors.reset();document.body.dataset.display='original';void 0`);
  const result=await js(`(()=>{const usage=new Map();deferFramePaint=true;try{for(const input of ${JSON.stringify(inputs)}){for(let b=0;b<8;b++)input.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);tick();const r=actors.resolve(nes,ContraJP.getPlayer(nes.ppu));if(r){const key=r.source+':'+r.index;const row=usage.get(key)||{source:r.source,index:r.index,frames:0,firstFrame:frame};row.frames++;usage.set(key,row);}}}finally{deferFramePaint=false;}return {stage:${stage},frames:frame,completed:nes.cpu.mem[0x30]===${stage},poses:[...usage.values()]};})()`);
  report.stages.push(result);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));
 }
 report.passed=report.stages.length===8&&report.stages.every(s=>s.completed);
 }catch(e){report.passed=false;report.error=e.stack;}finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));win?.destroy();server?.close();app.exit(report.passed?0:1);}});setTimeout(()=>app.exit(1),300000).unref();
