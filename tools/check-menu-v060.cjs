'use strict';
const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v060');fs.mkdirSync(Q,{recursive:true});
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'source',pack=mode==='package';
const root=pack?path.join(R,'dist/ContraHD-PC-v060/resources/app/game'):R;
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.setPath('userData',path.join(Q,'profile-'+mode+'-'+process.pid));require('../pc-shell/campaign-store-v059.cjs')(app,ipcMain);require('../pc-shell/music-settings-v055.cjs')(app,ipcMain);
ipcMain.handle('load-state',()=>null);ipcMain.handle('save-state',()=>true);ipcMain.handle('fullscreen',()=>true);
let win,server;app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost'),file=u.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.pathname!=='/local-game.nes'&&!file.startsWith(root+path.sep))throw Error('path');
  if(mode==='fallback'&&u.pathname.startsWith('/art/')&&!u.pathname.startsWith('/art/v059-ui/')&&!u.pathname.endsWith('/title-menu-v001.png')){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.svg':'image/svg+xml','.gz':'application/gzip'}[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1360,height:940,webPreferences:{preload:pack?path.join(root,'../preload.cjs'):path.join(R,'pc-shell/preload-v059.cjs'),sandbox:true,nodeIntegration:false,contextIsolation:true,backgroundThrottling:false}});
 const errors=[];win.webContents.on('console-message',(_e,l,m)=>{if(l>=3)errors.push(m);});
 const url='http://127.0.0.1:'+server.address().port+'/pc-app/'+(pack?'index.html':'preview-v060.html');
 await win.loadURL(url);
 const initial=await win.webContents.executeJavaScript(`(async()=>{verifying=true;const history=[];const timer=setInterval(()=>history.push(boot059.percent),20);await pcReady;await campaignReady059;await hdReady;await new Promise(r=>setTimeout(r,50));clearInterval(timer);return {percent:boot059.percent,phases:[...boot059.phases],history,bootHidden:document.getElementById('boot-screen').hidden,errors:gameBootState.hdError};})()`);
 await win.webContents.executeJavaScript('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');await new Promise(r=>setTimeout(r,150));
 fs.writeFileSync(path.join(Q,mode+'-menu.png'),(await win.webContents.capturePage()).toPNG());
 const click=async(id)=>{const p=await win.webContents.executeJavaScript(`(()=>{const r=document.getElementById(${JSON.stringify(id)}).getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()`);win.webContents.sendInputEvent({type:'mouseDown',button:'left',clickCount:1,...p});win.webContents.sendInputEvent({type:'mouseUp',button:'left',clickCount:1,...p});await new Promise(r=>setTimeout(r,80));};
 if(mode==='fallback'){
  await click('boot-compatible');await click('new-game');await click('launch-run');
  for(let i=0;i<120;i++){if(await win.webContents.executeJavaScript('started&&!booting'))break;await new Promise(r=>setTimeout(r,50));}
  const report=await win.webContents.executeJavaScript('({started,booting,compatibleSession,core:gameBootState.coreReady,percent:boot059.percent,remaining:campaign059.profile.run?.remaining,reserves:nes?.cpu.mem[0x32]})');
  report.passed=report.started&&!report.booting&&report.compatibleSession&&report.core&&report.percent===100&&report.remaining===3&&report.reserves===2;fs.writeFileSync(path.join(Q,'fallback-report.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('Compatibility startup failed');return;
 }
 const idleBefore=await win.webContents.executeJavaScript(`(async()=>{
  await musicPreferenceReady055;await audio.init();music048.mode='rock';await music048.get('title');music048.stop();music048.titleToken=null;music048.update();
  const before={frame,nes:!!nes,started,front:document.body.dataset.front};
  const title={playing:music048.playingKey==='title'&&music048.stats.playing,loop:music048.source.loop,duration:music048.source.buffer.duration};
  for(let i=0;i<10800;i++)tick();
  return {before,title,blockedTicks:frame===before.frame&&!nes,policy:window.menuPolicy060};
 })()`);
 // Real idle time, through the normal requestAnimationFrame loop, beyond the
 // original title-to-demonstration delay. No fake clock or emulated gameplay.
 await new Promise(r=>setTimeout(r,90000));
 const idleAfter=await win.webContents.executeJavaScript(`({frame,nes:!!nes,started,front:document.body.dataset.front,menuVisible:!document.getElementById('menu').hidden,titleFinished:music048.finished==='menu:title',playing:music048.stats.playing})`);
 const idlePassed=idleBefore.title.playing&&!idleBefore.title.loop&&Math.abs(idleBefore.title.duration-305/60)<.001&&idleBefore.blockedTicks&&!idleAfter.nes&&!idleAfter.started&&idleAfter.frame===idleBefore.before.frame&&idleAfter.front==='title'&&idleAfter.menuVisible&&idleAfter.titleFinished&&!idleAfter.playing;
 const originalTitle=await win.webContents.executeJavaScript(`(async()=>{music048.mode='original';await music048.get('title-original');music048.update();const ok=music048.playingKey==='title-original'&&!music048.source.loop;music048.mode='rock';music048.update();return ok})()`);
 fs.writeFileSync(path.join(Q,mode+'-idle.json'),JSON.stringify({passed:idlePassed&&originalTitle,realIdleSeconds:90,artificialBlockedTicks:10800,idleBefore,idleAfter,originalTitle},null,2));
 if(!idlePassed||!originalTitle)throw Error('Title music or idle policy check failed');
 await click('open-settings');const settingsVisible=await win.webContents.executeJavaScript('!document.getElementById("settings-menu").hidden&&!!document.getElementById("music-arrangement")');fs.writeFileSync(path.join(Q,mode+'-settings.png'),(await win.webContents.capturePage()).toPNG());await click('settings-back');
 await click('new-game');await click('portrait-red');
 fs.writeFileSync(path.join(Q,mode+'-character.png'),(await win.webContents.capturePage()).toPNG());
 const selected=await win.webContents.executeJavaScript('({character:campaign059.selection.character,dialog:!document.getElementById("character-menu").hidden})');
 await click('launch-run');
 for(let i=0;i<120;i++){if(await win.webContents.executeJavaScript('started&&!booting'))break;await new Promise(r=>setTimeout(r,50));}
 const report={mode,initial,selected,checks:{boot:initial.percent===100&&initial.bootHidden&&initial.phases.length===5,progressMonotonic:initial.history.every((n,i,a)=>!i||n>=a[i-1]),redSelected:selected.character==='red'&&selected.dialog,settingsVisible},consoleErrors:errors};
 const result=await win.webContents.executeJavaScript(`(async()=>{
  paused=true;const c=campaign059,rows=[];await c.pending;
  const start={started,booting,lives:nes.cpu.mem[0x32],remaining:c.profile.run.remaining,mode:c.profile.run.mode,character:c.profile.run.character};
  let visibleWait=0;while(!ContraJP.getPlayer(nes.ppu)&&visibleWait++<16)tick();const before=JSON.stringify(nes.toJSON());paint();const red=screen.toDataURL();c.profile.run.character='blue';paint();const blue=screen.toDataURL();c.profile.run.character='red';paint();const drawReadOnly=before===JSON.stringify(nes.toJSON());
  // Native life write semantics (including the 6502 dummy writes) are exercised
  // below through the CPU bus, in isolated fixtures, without running a route.
  const core=nes,mem=nes.cpu.mem;c.profile.run.mode='campaign';
  core.cpu.write(0x32,mem[0x32]+1);const normalBonus=mem[0x32]===3&&c.profile.run.remaining===4;
  c.profile.run.mode='challenge';c.profile.run.remaining=3;mem[0x32]=2;
  core.cpu.write(0x32,3);const challengeBonusSuppressed=mem[0x32]===2&&c.profile.run.remaining===3;
  for(const n of [1,0])core.cpu.write(0x32,n);core.cpu.write(0x38,1);const challengeFailure=c.profile.run.remaining===0&&c.profile.run.restartRequired;
  c.afterFrame(nes);await c.persist(false);const persisted=JSON.parse((await desktop.campaignRead()).text);const challengeSaved=persisted.run.restartRequired&&persisted.run.mode==='challenge'&&!persisted.snapshot;
  await c.resume();paused=true;const challengeRestart=nes.cpu.mem[0x30]===0&&nes.cpu.mem[0x32]===2&&c.profile.run.remaining===3;
  await c.start(2,'campaign','blue');paused=true;nes.cpu.write(0x32,1);nes.cpu.write(0x32,0);nes.cpu.write(0x38,1);await c.persist(false);await c.resume();paused=true;
  const normalRestart=nes.cpu.mem[0x30]===2&&nes.cpu.mem[0x32]===2&&c.profile.run.remaining===3;
  const lockInitial=c.profile.cleared.length===0&&[...document.querySelectorAll('#stage-grid .mission')].every(b=>b.disabled);
  // A stage transition fixture checks unlock bookkeeping only; not a Boss kill.
  c.lastNativeStage=2;nes.cpu.mem[0x30]=3;c.afterFrame(nes);c.sync();const unlock=c.profile.cleared.includes(2)&&!document.querySelectorAll('#stage-grid .mission')[2].disabled&&document.querySelectorAll('#stage-grid .mission')[3].disabled;
  await c.start(1,'campaign','red');paused=true;const saveX=nes.cpu.mem[0x334],saveFrame=frame;await c.persist(true);
  const savedRunId=c.profile.run.id;nes.cpu.mem[0x334]=saveX+20;await c.resume();paused=true;const resumePoint=nes.cpu.mem[0x334]===saveX&&frame===saveFrame+1&&c.profile.run.id===savedRunId&&c.profile.run.character==='red';
  const nativeFailures=[];
  function nativeDeath(){const cpu=nes.cpu,ret=cpu.REG_PC,sp=cpu.REG_SP,a=cpu.REG_ACC,x=cpu.REG_X,y=cpu.REG_Y,status=cpu.getStatus();nes.cpu.mem[0x10]=0;cpu.push(ret>>8);cpu.push(ret&255);cpu.REG_PC=0xd930-1;
   for(let n=0;n<10000;n++){cpu.emulate();if(cpu.REG_PC===ret&&cpu.REG_SP===sp){cpu.REG_ACC=a;cpu.REG_X=x;cpu.REG_Y=y;cpu.setStatus(status);return;}}throw Error('Native death fixture did not return');}
  for(const mode of ['campaign','challenge']){
   await c.start(2,mode,'red');paused=true;for(let n=0;n<3;n++)nativeDeath();const beforeFrames=frame;skipPresentation048=true;
   const callback=nes.opts.onAudioSample;nes.opts.onAudioSample=()=>{};
   for(let n=0;n<1200&&!c.failed;n++){nes.frame();frame++;}
   skipPresentation048=false;nes.opts.onAudioSample=callback;await Promise.resolve();
   const failureShown=c.failed&&!document.getElementById('failure-menu').hidden;const failureMusic=music048.playingKey==='failure'&&music048.stats.playing;
   const nativeFramesToGameOver=frame-beforeFrames;await c.resume();paused=true;nativeFailures.push({mode,failureShown,failureMusic,nativeFramesToGameOver,target:nes.cpu.mem[0x30],passed:failureShown&&failureMusic&&nes.cpu.mem[0x30]===(mode==='challenge'?0:2)&&nes.cpu.mem[0x32]===2});
  }
  const counts=[];
  for(let stage=0;stage<8;stage++){await c.start(stage,'campaign','red');paused=true;let waited=0;while(!ContraJP.getPlayer(nes.ppu)&&waited++<16)tick();const state=JSON.stringify(nes.toJSON());paint();counts.push({stage:stage+1,reserves:nes.cpu.mem[0x32],playerVisible:!!ContraJP.getPlayer(nes.ppu),nativeFlickerWaitFrames:waited,readOnly:state===JSON.stringify(nes.toJSON())});}
  await c.persist(true);menu(true);document.getElementById('volume').value=31;audio.setVolume(.31);document.getElementById('volume').dispatchEvent(new Event('change'));await c.pending;
  document.getElementById('campaign-weather').checked=false;document.getElementById('campaign-weather').dispatchEvent(new Event('change'));await c.pending;
  const stored=JSON.parse((await desktop.campaignRead()).text);const settingsSaved=stored.settings.volume===31&&stored.settings['campaign-weather']===false;
  return {start,drawReadOnly,redDiffers:red!==blue,normalBonus,challengeBonusSuppressed,challengeFailure,challengeSaved,challengeRestart,normalRestart,lockInitial,unlock,resumePoint,counts,nativeFailures,settingsSaved,storedRunId:stored.run.id,fixture:true,fullCampaignClear:false};
 })()`);
 report.result=result;
 for(const key of ['drawReadOnly','redDiffers','normalBonus','challengeBonusSuppressed','challengeFailure','challengeSaved','challengeRestart','normalRestart','lockInitial','unlock','resumePoint','settingsSaved'])report.checks[key]=result[key];
 report.checks.start=result.start.started&&!result.start.booting&&result.start.lives===2&&result.start.remaining===3&&result.start.character==='red';
 report.checks.eightStages=result.counts.every(r=>r.reserves===2&&r.playerVisible&&r.readOnly);
 report.checks.nativeFailureFlow=result.nativeFailures.every(r=>r.passed);
 await win.loadURL(url);const restored=await win.webContents.executeJavaScript('(async()=>{await pcReady;await campaignReady059;await campaign059.persist(false);const saved=JSON.parse((await desktop.campaignRead()).text);return {id:campaign059.profile.run.id,volume:Number(document.getElementById("volume").value),weather:document.getElementById("campaign-weather").checked,savedVolume:saved.settings.volume,savedWeather:saved.settings["campaign-weather"],canContinue:!document.getElementById("resume").disabled,cleared:campaign059.profile.cleared}})()');
 report.restored=restored;report.checks.reload=restored.id===result.storedRunId&&restored.volume===31&&restored.savedVolume===31&&restored.weather===false&&restored.savedWeather===false&&restored.canContinue&&restored.cleared.includes(2);
 report.passed=Object.values(report.checks).every(Boolean);fs.writeFileSync(path.join(Q,mode+'-report.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('Campaign check failed');
 }catch(error){fs.writeFileSync(path.join(Q,mode+'-error.txt'),error.stack||String(error));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
