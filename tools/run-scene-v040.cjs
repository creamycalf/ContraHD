'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v040'),mode=process.argv.find(a=>a.startsWith('--mode='))?.slice(7)||'play';fs.mkdirSync(O,{recursive:true});
app.setPath('userData',path.join(R,'build-cache/v040-'+mode+'-profile'));let win,server,encoder;
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');const source=mode==='package-ui'?path.join(R,'dist/ContraHD-PC-v040/resources/app/game'):R;
  if(req.method==='POST'){
   const chunks=[];req.on('data',b=>chunks.push(b));req.on('end',()=>{try{const body=Buffer.concat(chunks);
    if(u.pathname==='/frame'){encoder.stdin.write(body,()=>res.end('ok'));return;}
    if(/^\/capture-[a-z0-9-]+$/.test(u.pathname)){fs.writeFileSync(path.join(O,u.pathname.slice(1)+'.png'),Buffer.from(body.toString().split(',')[1],'base64'));res.end('ok');return;}
    if(u.pathname==='/progress'){fs.writeFileSync(path.join(O,'progress-'+mode+'.json'),body);res.end('ok');return;}
    res.writeHead(400);res.end();
   }catch(e){res.writeHead(500);res.end(String(e));}});return;
  }
  if(mode==='fallback'&&u.pathname.startsWith('/art/v038-unified/')){res.writeHead(404);res.end();return;}
  let file=u.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(source,'.'+decodeURIComponent(u.pathname));if(!file.startsWith(R+path.sep)&&u.pathname!=='/local-game.nes')throw Error('path');if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:mode==='play',width:1360,height:1080,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 win.webContents.on('console-message',(_e,level,msg)=>{if(level>=3)fs.appendFileSync(path.join(O,'console-'+mode+'.log'),msg+'\n');});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/preview-v040.html`);
 if(mode==='play'){win.on('closed',()=>{server?.closeAllConnections();server?.close();app.quit();});return;}
 await win.webContents.executeJavaScript('(async()=>{await pcReady;if(!await hdReady)throw Error("HD unavailable: "+JSON.stringify(window.gameBootState));if('+JSON.stringify(mode!=='fallback')+'&&!renderer.depthReady)throw Error(renderer.depthError||"Depth unavailable");return true})()');
 if(mode==='ui'||mode==='package-ui'){
  const center=await win.webContents.executeJavaScript('(()=>{const b=document.getElementById("new-game"),r=b.getBoundingClientRect();if(b.disabled)throw Error("Start disabled");return{x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2)}})()');
  win.webContents.sendInputEvent({type:'mouseDown',...center,button:'left',clickCount:1});win.webContents.sendInputEvent({type:'mouseUp',...center,button:'left',clickCount:1});
  let result;for(let i=0;i<100;i++){await new Promise(r=>setTimeout(r,100));result=await win.webContents.executeJavaScript('({started,booting,lives:nes?.cpu.mem[0x32],stage:nes?.cpu.mem[0x30],depth:renderer.depthStats.enabled})');if(result.started&&!result.booting)break;}
  result.passed=result.started&&!result.booting&&result.lives===98&&result.stage===0&&result.depth===true;fs.writeFileSync(path.join(O,mode+'-report.json'),JSON.stringify(result,null,2));if(!result.passed)throw Error('UI start failed');return;
 }
 if(mode==='record'){
  encoder=spawn(process.env.VIDEO_FFMPEG,['-y','-f','rawvideo','-pixel_format','rgba','-video_size','1920x1080','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-crf','19','-preset','fast','-threads','3','-pix_fmt','yuv420p','-movflags','+faststart',path.join(O,'stage1-depth-comparison.mp4')],{windowsHide:true});encoder.stderr.pipe(fs.createWriteStream(path.join(O,'record-encode.log')));
 }
 const check=mode==='features'?'audit-scene-features-v040.js':'audit-scene-v040.js';
 await win.webContents.executeJavaScript(fs.readFileSync(path.join(R,'tools',check),'utf8')+';void 0;');
 const report=await win.webContents.executeJavaScript((mode==='features'?'window.runDepthFeatureAudit':'window.runDepthPreviewAudit')+'('+JSON.stringify(mode)+')');
 if(encoder){const done=new Promise((resolve,reject)=>encoder.on('exit',c=>c===0?resolve():reject(Error('encoder '+c))));encoder.stdin.end();await done;}
 fs.writeFileSync(path.join(O,mode+'-report.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('Preview verification failed');
}catch(e){fs.writeFileSync(path.join(O,'error-'+mode+'.txt'),e.stack||String(e));encoder?.kill();process.exitCode=1}finally{if(mode!=='play'){win?.destroy();server?.closeAllConnections();server?.close();app.quit();}}});
