'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v026'),D=path.join(R,'dist/v026-previews');fs.mkdirSync(D,{recursive:true});let win,server,encoder;
app.setPath('userData',path.join(R,'build-cache/v026-record-profile'));
app.whenReady().then(async()=>{try{
 encoder=spawn(process.env.VIDEO_FFMPEG,['-y','-f','image2pipe','-framerate','15','-c:v','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','19','-pix_fmt','yuv420p',path.join(D,'depth-before-after.mp4')],{windowsHide:true});encoder.stderr.pipe(fs.createWriteStream(path.join(O,'depth-encode.log')));
 server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(req.method==='POST'){const a=[];req.on('data',c=>a.push(c));req.on('end',()=>encoder.stdin.write(Buffer.from(Buffer.concat(a).toString().split(',')[1],'base64'),()=>res.end('ok')));return;}
 const f=u.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(R,'.'+decodeURIComponent(u.pathname));res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/index.html`);await win.webContents.executeJavaScript('window.pcReady');if(!await win.webContents.executeJavaScript('window.hdReady'))throw Error('HD unavailable');
 const result=await win.webContents.executeJavaScript(`(async()=>{
 verifying=true;paused=true;effects=false;const report=[];const composite=document.createElement('canvas');composite.width=1280;composite.height=660;const c=composite.getContext('2d');
 for(const stage of [1,5]){
  const route=await fetch(stage===1?'/verification-v013/source/final-replay.json':'/verification-v020/source/stage-5-route.json').then(r=>r.json());
  createCore();ContraJP.restoreState(nes,await fetch('/tools/stage-'+stage+'.json').then(r=>r.json()));actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;nes.frame();frame++;updateLevel();renderer.depthEnabled=false;paint();paint();
  const origins=[];let unchanged=true;
  for(let n=0;n<480;n++){
   const buttons=route.inputs[n]||[7,1,...(n%60<20?[0]:[])];for(let b=0;b<8;b++)buttons.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;clock=frame/60;updateLevel();
   if(n%4!==0)continue;const state=JSON.stringify(nes.toJSON());renderer.depthEnabled=false;paint();c.fillStyle='#0a141a';c.fillRect(0,0,1280,660);c.drawImage(screen,16,50,608,570);renderer.depthEnabled=true;paint();c.drawImage(screen,656,50,608,570);unchanged=unchanged&&state===JSON.stringify(nes.toJSON());
   c.fillStyle='#eee8dc';c.font='24px Microsoft YaHei';c.fillText('关闭远景视差',28,34);c.fillText('开启远景视差 · 第 '+stage+' 关',668,34);c.fillStyle='#8fa5ad';c.font='17px Microsoft YaHei';c.fillText('同一原版输入、同一帧并排对照 · PC 运行片段 · 无旁白 · 非通关录像',270,648);
   origins.push(renderer.wholeStats.origin.x);await fetch('/frame',{method:'POST',body:composite.toDataURL()});
  }
  report.push({stage,frames:120,firstOrigin:origins[0],lastOrigin:origins.at(-1),presentationStateUnchanged:unchanged});
 }return report;
 })()`);fs.writeFileSync(path.join(O,'scroll-preview.json'),JSON.stringify(result,null,2));encoder.stdin.end();await new Promise((resolve,reject)=>encoder.on('exit',code=>code===0?resolve():reject(Error('Encoder '+code))));if(!result.every(r=>r.presentationStateUnchanged&&r.lastOrigin>r.firstOrigin))throw Error('Scroll/state check failed');console.log(JSON.stringify(result));
}catch(e){fs.writeFileSync(path.join(O,'record-error.txt'),e.stack||String(e));encoder?.kill();process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});setTimeout(()=>app.quit(),240000).unref();
