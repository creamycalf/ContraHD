'use strict';
const {app,BrowserWindow,ipcMain}=require('electron');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v055');
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'write';
const root=path.join(R,'dist/ContraHD-PC-v055/resources/app/game');
const shell=path.dirname(root);let server,win;
app.setPath('userData',path.join(Q,'settings-profile'));
require(path.join(shell,'music-settings-v055.cjs'))(app,ipcMain);
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost'),f=u.pathname==='/local-game.nes'?path.join(shell,'private/local-game.nes'):path.resolve(root,'.'+decodeURIComponent(u.pathname));
  if(u.pathname!=='/local-game.nes'&&!f.startsWith(root+path.sep))throw Error('path');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f));
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1360,height:1060,webPreferences:{preload:path.join(shell,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 const url='http://127.0.0.1:'+server.address().port+'/pc-app/index.html';await win.loadURL(url);
 const ready=async()=>win.webContents.executeJavaScript('(async()=>{await pcReady;await musicPreferenceReady055;return {value:document.getElementById("music-arrangement").value,mode:music048.mode,labels:[...document.querySelectorAll("#music-arrangement option")].map(x=>x.textContent)}})()');
 const initial=await ready(),checks={choicesVisible:initial.labels.includes('原版音乐')&&initial.labels.some(x=>x.includes('新版摇滚'))};
 if(mode==='write'){
  const saved=await win.webContents.executeJavaScript('(async()=>{const s=document.getElementById("music-arrangement");s.value="original";s.dispatchEvent(new Event("change"));const ok=await musicPreferenceWrite055;return {ok,mode:music048.mode,stored:await desktop.musicModeRead()}})()');
  checks.originalSaved=saved.ok&&saved.mode==='original'&&saved.stored==='original';
 }else{
  const previous=JSON.parse(fs.readFileSync(path.join(Q,'settings-write-report.json'),'utf8'));
  checks.freshLaunchChangedOrigin=previous.origin!==new URL(url).origin;
  checks.originalRestored=initial.value==='original'&&initial.mode==='original';
  const switched=await win.webContents.executeJavaScript('(async()=>{const s=document.getElementById("music-arrangement");s.value="rock";s.dispatchEvent(new Event("change"));const ok=await musicPreferenceWrite055;let rejected=false;try{await desktop.musicModeWrite("bad")}catch{rejected=true}return {ok,rejected,stored:await desktop.musicModeRead()}})()');
  checks.rockSaved=switched.ok&&switched.stored==='rock';checks.invalidChoiceRejected=switched.rejected;
  await win.loadURL(url);const again=await ready();checks.rockRestoredAfterReload=again.mode==='rock'&&again.value==='rock';
 }
 const report={mode,origin:new URL(url).origin,initial,checks,passed:Object.values(checks).every(Boolean)};
 fs.writeFileSync(path.join(Q,'settings-'+mode+'-report.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('Persistent settings check failed');
 }catch(e){fs.writeFileSync(path.join(Q,'settings-'+mode+'-error.txt'),e.stack||String(e));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
