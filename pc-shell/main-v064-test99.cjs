'use strict';
const {app,BrowserWindow,ipcMain}=require('electron');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'game'))?path.join(__dirname,'game'):path.resolve(__dirname,'..');
const rom=fs.existsSync(path.join(__dirname,'private','local-game.nes'))?path.join(__dirname,'private','local-game.nes'):path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes');
app.setPath('userData',path.join(app.getPath('appData'),'ContraHD-99Life-Test-v064'));
let win,server;
require('./music-settings-v055.cjs')(app,ipcMain);
require('./campaign-store-v059.cjs')(app,ipcMain);
const diagnostic=process.argv.find(a=>a.startsWith('--verify-dir='));
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
if(diagnostic){const folder=path.resolve(diagnostic.slice(13));fs.mkdirSync(folder,{recursive:true});const profile=path.join(folder,'test-profile');fs.mkdirSync(profile,{recursive:true});app.setPath('userData',profile);process.on('uncaughtException',e=>{fs.writeFileSync(path.join(folder,'error.txt'),e.stack);app.quit()});process.on('unhandledRejection',e=>{fs.writeFileSync(path.join(folder,'error.txt'),String(e?.stack||e));app.quit()})}
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.gz':'application/gzip','.mp3':'audio/mpeg','.svg':'image/svg+xml','.nes':'application/octet-stream'};
function startServer(){return new Promise(resolve=>{
 server=http.createServer((req,res)=>{
  let file;try{const url=new URL(req.url,'http://localhost');const qa=diagnostic&&/^\/qa-fixture(?:-v007)?\/[a-z0-9-]+\.json$/.test(url.pathname);file=qa?path.join(root,url.pathname.startsWith('/qa-fixture-v007/')?'tools/fixtures-v007':'tools/fixtures-v006',path.basename(url.pathname)):url.pathname==='/local-game.nes'?rom:path.resolve(root,'.'+decodeURIComponent(url.pathname));if(file!==rom&&!file.startsWith(root+path.sep))throw Error('Invalid path');if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');}catch{res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});fs.createReadStream(file).pipe(res);
 });server.listen(0,'127.0.0.1',()=>resolve(server.address().port));
})}
app.whenReady().then(async()=>{
 const port=await startServer();
 win=new BrowserWindow({show:!diagnostic,width:1360,height:940,minWidth:900,minHeight:650,backgroundColor:'#070b10',title:'魂斗罗 HD · PC 开发预览',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}));
 win.webContents.on('will-navigate',(event,url)=>{if(new URL(url).origin!==`http://127.0.0.1:${port}`)event.preventDefault()});
 if(!diagnostic){let closing=false;win.on('close',event=>{if(closing)return;event.preventDefault();Promise.race([win.webContents.executeJavaScript('window.campaign059?.flushBeforeClose?.()'),new Promise(resolve=>setTimeout(resolve,3000))]).catch(()=>{}).finally(()=>{closing=true;win.close();});});}
 await win.loadURL(`http://127.0.0.1:${port}/pc-app/`);
 const check=process.argv.find(a=>a.startsWith('--verify-dir='));
 if(check){
  const folder=path.resolve(check.slice(13));fs.mkdirSync(folder,{recursive:true});await win.webContents.executeJavaScript('window.pcReady');
  const progress=setInterval(async()=>{try{const state=await win.webContents.executeJavaScript('({loading:document.getElementById("loading").textContent,booting,started,frame,level,audio:audio.context?.state})');fs.writeFileSync(path.join(folder,'progress.json'),JSON.stringify(state,null,2))}catch{}},5000);
  const timeout=setTimeout(()=>{fs.writeFileSync(path.join(folder,'error.txt'),'Diagnostic exceeded 240 seconds; inspect progress.json');app.quit()},240000);
  if(!process.argv.includes('--actions-only')&&!process.argv.includes('--verify-faithful')){const report=await win.webContents.executeJavaScript('window.runVerification()');fs.writeFileSync(path.join(folder,'pc-verification.json'),JSON.stringify(report,null,2));}
  if(process.argv.includes('--verify-faithful')||process.argv.includes('--verify-actions')){await win.webContents.executeJavaScript("new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='qa-faithful-v009.js';s.onload=resolve;s.onerror=reject;document.body.append(s)})");const result=await win.webContents.executeJavaScript('window.runFaithfulVerification()');fs.writeFileSync(path.join(folder,'faithful-verification.json'),JSON.stringify(result,null,2));}
  if(process.argv.includes('--verify-complete')){await win.webContents.executeJavaScript("new Promise((resolve,reject)=>{const s=document.createElement('script');s.src='qa-complete-v010.js';s.onload=resolve;s.onerror=reject;document.body.append(s)})");const result=await win.webContents.executeJavaScript('window.runCompleteVerification()');fs.writeFileSync(path.join(folder,'complete-verification.json'),JSON.stringify(result,null,2));}
  await win.webContents.executeJavaScript('new Promise(r=>setTimeout(r,50))');fs.writeFileSync(path.join(folder,'pc-window.png'),(await win.webContents.capturePage()).toPNG());clearInterval(progress);clearTimeout(timeout);app.quit();
 }
});
ipcMain.handle('fullscreen',()=>{win.setFullScreen(!win.isFullScreen());return win.isFullScreen()});
ipcMain.handle('save-state',(_,state)=>{if(typeof state!=='string'||state.length>8_000_000)throw Error('Invalid save');const file=path.join(app.getPath('userData'),'save-v005.json');const temp=file+'.tmp';fs.writeFileSync(temp,state);fs.renameSync(temp,file);return true});
ipcMain.handle('load-state',()=>{const file=path.join(app.getPath('userData'),'save-v005.json');return fs.existsSync(file)?fs.readFileSync(file,'utf8'):null});
ipcMain.handle('capture',async(_,name)=>{if(!/^[a-z0-9-]{1,80}$/.test(name))throw Error('Invalid capture name');const folder=path.join(app.getPath('userData'),'screenshots');fs.mkdirSync(folder,{recursive:true});const file=path.join(folder,name+'.png');fs.writeFileSync(file,(await win.webContents.capturePage()).toPNG());return file});
ipcMain.handle('qa-frame',(_,name,png)=>{if(!diagnostic||!/^[a-z0-9-]{1,80}$/.test(name)||typeof png!=='string'||png.length>8_000_000||!png.startsWith('data:image/png;base64,'))throw Error('Invalid QA frame');const folder=path.join(app.getPath('userData'),'screenshots');fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,name+'.png'),Buffer.from(png.split(',')[1],'base64'));return true});
app.on('window-all-closed',()=>app.quit());app.on('will-quit',()=>server?.close());
