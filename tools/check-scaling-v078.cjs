const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const R=path.resolve(__dirname,'..'),G=path.join(R,'dist/ContraHD-PC-v077/resources/app/game'),Q=path.join(R,'verification-v078');fs.mkdirSync(Q,{recursive:true});app.setPath('userData',path.join(Q,'isolated-scaling-profile'));let win,server;
const delay=t=>new Promise(r=>setTimeout(r,t));
app.whenReady().then(async()=>{const report={scope:'Same native snow-stage frame; presentation scaling comparison only'};try{
 server=http.createServer((req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname,f=p==='/local-game.nes'?path.join(R,'private/local-game.nes'):path.resolve(G,'.'+(p.endsWith('/')?p+'index.html':p));if(!f.startsWith(G+path.sep)&&f!==path.join(R,'private/local-game.nes'))throw Error('path');res.writeHead(200,{'Content-Type':{'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ogg':'audio/ogg','.gz':'application/gzip'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1920,height:1080,webPreferences:{sandbox:true,offscreen:true,backgroundThrottling:false}});const js=s=>win.webContents.executeJavaScript(s);
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);win.webContents.debugger.attach('1.3');await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
 for(let i=0;!await js('campaign059.ready&&renderAssetsReady');i++){if(i>600)throw Error('boot timeout');await delay(100);}
 await js('verifying=true;campaign059.start(4,"campaign","blue")');await js('paused=true;paint();void 0');const before=await js('JSON.stringify(nes.toJSON())');
 const raw=await js('screen.toDataURL()');fs.writeFileSync(path.join(Q,'snow-native-canvas.png'),Buffer.from(raw.split(',')[1],'base64'));
 for(const mode of ['fill','original']){await js(`document.body.dataset.display='${mode}';void 0`);await delay(200);fs.writeFileSync(path.join(Q,'snow-'+mode+'.png'),(await win.webContents.capturePage()).toPNG());}
 report.nativeStateUnchanged=before===await js('JSON.stringify(nes.toJSON())');report.surface=await js('({canvas:[screen.width,screen.height],window:[innerWidth,innerHeight],stage:level+1})');report.horizontalStretchRelativeToVertical=(1920/1024)/(1080/960);
 report.snowTextureUnchanged=fs.readFileSync(path.join(R,'art/v068-repair/stage-5-native-clean.webp')).equals(fs.readFileSync(path.join(G,'art/v068-repair/stage-5-native-clean.webp')));
 report.passed=report.nativeStateUnchanged&&report.snowTextureUnchanged;
 }catch(e){report.passed=false;report.error=e.stack;}finally{fs.writeFileSync(path.join(Q,'scaling-report.json'),JSON.stringify(report,null,2));win?.destroy();server?.close();app.quit();}});
setTimeout(()=>app.exit(1),120000).unref();
