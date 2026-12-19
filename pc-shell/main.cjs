'use strict';
const {app,BrowserWindow,ipcMain}=require('electron');
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=fs.existsSync(path.join(__dirname,'game'))?path.join(__dirname,'game'):path.resolve(__dirname,'..');
app.setPath('userData',path.join(app.getPath('appData'),'ContraHD'));
const testing=process.argv.some(a=>/^(?:--?)?(?:diagnostic|verify-dir)(?:=|$)/i.test(a));
if(!testing){
 if(!app.requestSingleInstanceLock()){app.quit();return;}
 app.on('second-instance',()=>{
  const current=BrowserWindow.getAllWindows()[0];
  if(!current)return;
  if(current.isMinimized())current.restore();
  current.show();
  current.focus();
 });
}
if(!fs.existsSync(path.join(__dirname,'game'))){require('./development.cjs');return;}
const rom=path.join(__dirname,'local-game.nes');
const diagnostic=false,artSmoke=false,campaignCheck=false,wideSmoke=false;
let win,server;
require('./music-settings-v055.cjs')(app,ipcMain);
require('./campaign-store-v059.cjs')(app,ipcMain);
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.gz':'application/gzip','.mp3':'audio/mpeg','.svg':'image/svg+xml','.nes':'application/octet-stream'};
function startServer(){return new Promise(resolve=>{
 server=http.createServer((req,res)=>{
  let file;try{const url=new URL(req.url,'http://localhost');const qa=diagnostic&&/^\/qa-fixture(?:-v007)?\/[a-z0-9-]+\.json$/.test(url.pathname);file=qa?path.join(root,url.pathname.startsWith('/qa-fixture-v007/')?'tools/fixtures-v007':'tools/fixtures-v006',path.basename(url.pathname)):url.pathname==='/local-game.nes'?rom:path.resolve(root,'.'+decodeURIComponent(url.pathname));if(file!==rom&&!file.startsWith(root+path.sep))throw Error('Invalid path');if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');}catch{res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});fs.createReadStream(file).pipe(res);
 });server.listen(0,'127.0.0.1',()=>resolve(server.address().port));
})}
app.whenReady().then(async()=>{
 const port=await startServer();
 win=new BrowserWindow({show:!diagnostic&&!artSmoke&&!campaignCheck&&!wideSmoke,useContentSize:true,width:1280,height:720,minWidth:800,minHeight:500,backgroundColor:'#070b10',icon:path.join(root,'art/v077-app-icon/icon-1024.png'),title:'魂斗罗 HD · 0.151',autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
 win.webContents.setWindowOpenHandler(({url})=>{if(url==='https://github.com/creamycalf/ContraHD/issues')require('electron').shell.openExternal(url).catch(console.error);return {action:'deny'}});
 win.webContents.on('will-navigate',(event,url)=>{if(new URL(url).origin!==`http://127.0.0.1:${port}`)event.preventDefault()});
 if(!diagnostic&&!artSmoke&&!campaignCheck&&!wideSmoke)win.maximize();
 if(!diagnostic){let closing=false;win.on('close',event=>{if(closing)return;event.preventDefault();Promise.race([win.webContents.executeJavaScript('window.campaign059?.flushBeforeClose?.()'),new Promise(resolve=>setTimeout(resolve,3000))]).catch(()=>{}).finally(()=>{closing=true;win.close();});});}
 await win.loadURL(`http://127.0.0.1:${port}/pc-app/`);
});
ipcMain.handle('fullscreen',()=>{win.setFullScreen(!win.isFullScreen());return win.isFullScreen()});
ipcMain.handle('save-state',(_,state)=>{if(typeof state!=='string'||state.length>8_000_000)throw Error('Invalid save');const file=path.join(app.getPath('userData'),'save-v005.json');const temp=file+'.tmp';fs.writeFileSync(temp,state);fs.renameSync(temp,file);return true});
ipcMain.handle('load-state',()=>{const file=path.join(app.getPath('userData'),'save-v005.json');return fs.existsSync(file)?fs.readFileSync(file,'utf8'):null});
ipcMain.handle('capture',async(_,name)=>{if(!/^[a-z0-9-]{1,80}$/.test(name))throw Error('Invalid capture name');const folder=path.join(app.getPath('userData'),'screenshots');fs.mkdirSync(folder,{recursive:true});const file=path.join(folder,name+'.png');fs.writeFileSync(file,(await win.webContents.capturePage()).toPNG());return file});
ipcMain.handle('qa-frame',(_,name,png)=>{if(!diagnostic||!/^[a-z0-9-]{1,80}$/.test(name)||typeof png!=='string'||png.length>8_000_000||!png.startsWith('data:image/png;base64,'))throw Error('Invalid QA frame');const folder=path.join(app.getPath('userData'),'screenshots');fs.mkdirSync(folder,{recursive:true});fs.writeFileSync(path.join(folder,name+'.png'),Buffer.from(png.split(',')[1],'base64'));return true});
app.on('window-all-closed',()=>app.quit());app.on('will-quit',()=>server?.close());
