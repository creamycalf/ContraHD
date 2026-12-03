'use strict';
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v058');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'source';
const root=mode==='package'?path.join(R,'dist/ContraHD-PC-v058/resources/app/game'):R;
app.setPath('userData',path.join(R,'build-cache','boot059-'+mode+'-'+process.pid));
fs.mkdirSync(Q,{recursive:true});let server,win;
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const url=new URL(req.url,'http://localhost');
  if(mode==='fallback'&&url.pathname.startsWith('/art/v058-music/')){res.writeHead(404).end();return;}
  const endingFixture=url.pathname==='/verification-v048/state-ending-native-0.json';
  const file=url.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):endingFixture?path.join(R,'verification-v048/state-ending-native-0.json'):path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(url.pathname!=='/local-game.nes'&&!endingFixture&&!file.startsWith(root+path.sep))throw Error('path');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.ogg':'audio/ogg'}[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1360,height:1060,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 const errors=[];win.webContents.on('console-message',(_e,l,m)=>{if(l>=3)errors.push(m)});
 await win.loadURL('http://127.0.0.1:'+server.address().port+'/pc-app/'+(mode==='package'?'index.html':'preview-v058.html'));
 await win.webContents.executeJavaScript('(async()=>{await pcReady;if(!await hdReady)throw Error("HD startup: "+JSON.stringify(gameBootState));return true})()');
 const entries=await win.webContents.executeJavaScript('performance.getEntriesByType("resource").map(e=>({url:new URL(e.name).pathname,bytes:e.encodedBodySize,ms:e.duration}))');
 fs.writeFileSync(path.join(R,'verification-v059/boot-resources.json'),JSON.stringify(entries,null,2));
 }catch(e){fs.writeFileSync(path.join(R,'verification-v059/boot-error.txt'),e.stack||String(e));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});