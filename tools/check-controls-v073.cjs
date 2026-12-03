'use strict';
const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v073');fs.mkdirSync(Q,{recursive:true});
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'source',pack=mode==='package';
const root=pack?path.join(R,'dist/ContraHD-PC-v073-99Lives/resources/app/game'):R;
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.setPath('userData',path.join(Q,'profile-'+mode+'-'+process.pid));require('../pc-shell/campaign-store-v059.cjs')(app,ipcMain);require('../pc-shell/music-settings-v055.cjs')(app,ipcMain);
ipcMain.handle('load-state',()=>null);ipcMain.handle('save-state',()=>true);ipcMain.handle('fullscreen',()=>true);
let win,server,heartbeat;const missing=[];
app.whenReady().then(async()=>{try{
 fs.writeFileSync(path.join(Q,mode+'-report.json'),JSON.stringify({passed:false,pending:true,started:new Date().toISOString()}));
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');if(req.method==='POST'){const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',()=>{const b=Buffer.concat(chunks);if(u.pathname.startsWith('/capture-'))fs.writeFileSync(path.join(Q,mode+'-'+u.pathname.slice(9)+'.png'),Buffer.from(b.toString().split(',')[1],'base64'));else if(u.pathname==='/progress')fs.writeFileSync(path.join(Q,mode+'-progress.json'),b);res.end('ok');});return;}const file=u.pathname==='/local-game.nes'?path.resolve(R,'dist/ContraHD-PC-v069-99Lives/resources/app/private/local-game.nes'):path.resolve(/^\/(tools|verification-[^/]+)\//.test(u.pathname)?R:root,'.'+decodeURIComponent(u.pathname));
  if(u.pathname!=='/local-game.nes'&&!file.startsWith(R+path.sep))throw Error('path');
  if(mode==='failure'&&u.pathname.includes('/v048-ending/')){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.svg':'image/svg+xml','.gz':'application/gzip'}[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
 }catch{missing.push(req.url);res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1360,height:940,webPreferences:{preload:pack?path.join(root,'../preload.cjs'):path.join(R,'pc-shell/preload-v059.cjs'),sandbox:true,nodeIntegration:false,contextIsolation:true,backgroundThrottling:false}});
 const errors=[];win.webContents.on('console-message',(_e,l,m)=>{if(l>=3)errors.push(m);});
 const url='http://127.0.0.1:'+server.address().port+'/pc-app/'+(pack?'index.html':'preview-v073.html');
 await win.loadURL(url);
 heartbeat=setInterval(async()=>{try{const boot=await win.webContents.executeJavaScript(`({core:window.gameBootState?.coreReady,hd:window.gameBootState?.hdReady,detail:document.getElementById('boot-detail')?.textContent,loading:document.getElementById('loading')?.textContent})`);fs.writeFileSync(path.join(Q,mode+'-boot-progress.json'),JSON.stringify({boot,errors,missing},null,2));}catch{}},5000);
 const ready=await Promise.race([win.webContents.executeJavaScript('(async()=>{verifying=true;await pcReady;await campaignReady059;return await hdReady})()'),new Promise((_,reject)=>setTimeout(()=>reject(Error('Boot exceeded 90 seconds; inspect boot-progress.json')),90000))]);
 if(mode==='failure'){
  const data=await win.webContents.executeJavaScript(`({hd:gameBootState.hdReady,bootHidden:document.getElementById('boot-screen').hidden,compat:!!document.getElementById('boot-compatible'),reload:!document.getElementById('boot-reload').hidden,startDisabled:document.getElementById('new-game').disabled,detail:document.getElementById('boot-detail').textContent,started})`);
  data.passed=!ready&&!data.hd&&!data.bootHidden&&!data.compat&&data.reload&&data.startDisabled&&!data.started;fs.writeFileSync(path.join(Q,mode+'-report.json'),JSON.stringify(data,null,2));if(!data.passed)throw Error('Loading failure gate failed');
 }else{
  await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/audit-controls-v073.js'),'utf8')+';true');
  const report=await win.webContents.executeJavaScript('window.auditControls073()');
  await win.webContents.executeJavaScript("document.getElementById('open-settings').click()");
  await win.webContents.executeJavaScript("new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))");
  await new Promise(r=>setTimeout(r,100));
  await win.webContents.executeJavaScript("document.querySelector('[data-action=fire]').click()");
  win.webContents.sendInputEvent({type:'keyDown',keyCode:'Q'});win.webContents.sendInputEvent({type:'keyUp',keyCode:'Q'});
  await new Promise(r=>setTimeout(r,60));
  report.checks.physicalKeyCapture=await win.webContents.executeJavaScript("Controls073.map.fire==='KeyQ'&&document.body.dataset.front==='settings'");
  await win.webContents.executeJavaScript("document.querySelector('[data-action=fire]').click()");
  win.webContents.sendInputEvent({type:'keyDown',keyCode:'K'});win.webContents.sendInputEvent({type:'keyUp',keyCode:'K'});
  await new Promise(r=>setTimeout(r,60));await win.webContents.executeJavaScript('campaign059.pending');
  report.passed&&=report.checks.physicalKeyCapture;
  fs.writeFileSync(path.join(Q,mode+'-settings.png'),(await win.webContents.capturePage()).toPNG());
  await win.reload();await new Promise(r=>win.webContents.once('did-finish-load',r));
  await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools/audit-controls-v073.js'),'utf8')+';true');
  report.restart=await win.webContents.executeJavaScript('window.auditControls073(true)');
  report.consoleErrors=errors;report.passed&&=report.restart.passed&&!errors.length&&!missing.length;
  fs.writeFileSync(path.join(Q,mode+'-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));if(!report.passed)throw Error('Controls audit failed');
 }
 }catch(error){fs.writeFileSync(path.join(Q,mode+'-error.txt'),error.stack||String(error));process.exitCode=1;}finally{clearInterval(heartbeat);win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
