const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),{createDevServer}=require('./serve-dev.cjs');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v092/runtime');fs.mkdirSync(Q,{recursive:true});app.setPath('userData',path.join(Q,'isolated-profile'));
const delay=t=>new Promise(r=>setTimeout(r,t));let win,server;
const progress=s=>fs.appendFileSync(path.join(Q,'progress.log'),s+'\n');progress('start');
app.whenReady().then(async()=>{const report={scope:'Actual development entry, live native firing and widened projectile lifetime; not full campaign acceptance.'};try{
 progress('ready');
 server=createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1920,height:1080,webPreferences:{sandbox:true,offscreen:true,backgroundThrottling:false}});const js=s=>win.webContents.executeJavaScript(s);
 win.webContents.on('console-message',(_e,_level,message)=>{if(/Error/.test(message))progress(message)});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/`);
 progress('loaded');
 for(let i=0;!await js('window.campaign059?.ready&&renderAssetsReady');i++){if(i>600)throw Error('boot timeout '+JSON.stringify(await js('({boot:window.gameBootState,detail:document.getElementById("boot-detail")?.textContent})')));await delay(100);}
 progress('assets');
 report.live=await js(`(async()=>{verifying=true;await campaign059.start(0,'campaign','blue');paused=true;let drawn=0,missing=[];const start=performance.now();for(let i=0;i<240;i++){nes.buttonDown(1,pad.BUTTON_B);tick();if(i%12===0){paint();drawn+=window.liveWorldAudit092?.drawn||0;if(window.liveWorldAudit092?.drawn&&!window.shotProof092)window.shotProof092=document.getElementById("wide-screen").toDataURL();missing.push(...(window.liveWorldAudit092?.missing||[]));}}nes.buttonUp(1,pad.BUTTON_B);const state=JSON.parse(JSON.stringify(nes.toJSON())),expected=JSON.stringify(state.wideProjectiles092);ContraJP.restoreState(nes,state);const restored=expected===JSON.stringify(nes.liveProjectiles092.snapshot());const before=JSON.stringify(nes.toJSON());paint();const readOnly=before===JSON.stringify(nes.toJSON());await campaign059.persist(true);return {stats:nes.liveProjectiles092.stats,drawn,missing,restored,readOnly,saved:!!campaign059.snapshot?.state.wideProjectiles092,ms:performance.now()-start,gl:renderer.gl.getError()};})()`);
 const raw=await js('window.shotProof092||document.getElementById("wide-screen").toDataURL()');fs.writeFileSync(path.join(Q,'live-game.png'),Buffer.from(raw.split(',')[1],'base64'));
 report.passed=report.live.stats.extended>0&&report.live.drawn>0&&report.live.missing.length===0&&report.live.restored&&report.live.readOnly&&report.live.saved&&report.live.gl===0;
 }catch(e){report.passed=false;report.error=e.stack;}finally{fs.writeFileSync(path.join(Q,'runtime-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));win?.destroy();server?.close();app.quit();}});
setTimeout(()=>app.exit(1),120000).unref();
