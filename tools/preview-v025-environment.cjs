'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v025/environment'),dest=path.join(root,'dist/v025-previews');fs.mkdirSync(out,{recursive:true});fs.mkdirSync(dest,{recursive:true});
app.setPath('userData',path.join(root,'build-cache/v025-env-profile'));let win,server,encoder;
app.whenReady().then(async()=>{try{
 encoder=spawn(process.env.VIDEO_FFMPEG,['-y','-f','image2pipe','-framerate','20','-c:v','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',path.join(dest,'environment-before-after.mp4')],{windowsHide:true});encoder.stderr.pipe(fs.createWriteStream(path.join(out,'encode.log')));
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');
  if(req.method==='POST'){
   const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',()=>{const s=Buffer.concat(chunks).toString();if(u.pathname==='/preview-frame')encoder.stdin.write(Buffer.from(s.split(',')[1],'base64'),()=>res.end('ok'));else if(/^\/preview-[a-z-]+$/.test(u.pathname)){fs.writeFileSync(path.join(out,u.pathname.slice(1)+'.png'),Buffer.from(s.split(',')[1],'base64'));res.end('ok');}else res.end();});return;
  }
  const file=u.pathname==='/local-game.nes'?path.join(root,'dist/ContraHD-PC-v025/resources/app/private/local-game.nes'):path.resolve(root,'.'+decodeURIComponent(u.pathname));
  res.writeHead(200,{'Content-Type':{'.js':'text/javascript','.html':'text/html; charset=utf-8','.json':'application/json','.png':'image/png','.css':'text/css','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file.endsWith(path.sep)?path.join(file,'index.html'):file).pipe(res);
 }catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1360,height:1000,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/index.html`);await win.webContents.executeJavaScript('window.pcReady');await win.webContents.executeJavaScript('window.hdReady');
 const report=await win.webContents.executeJavaScript(`(async()=>{
  verifying=true;paused=true;createCore();const state=await fetch('/tools/fixtures-v006/run.json').then(r=>r.json());ContraJP.restoreState(nes,state);actors.reset();started=true;compatibleSession=false;lastLevel=-1;updateLevel();frame=0;
  // Rebuild the PPU's runtime-only background/sprite metadata after restoring
  // an authentic snapshot, before freezing the state for the comparison.
  nes.frame();frame++;updateLevel();
  const before=JSON.stringify(nes.toJSON());effects=false;clock=0;paint();const baseline=document.createElement('canvas');baseline.width=1024;baseline.height=960;baseline.getContext('2d').drawImage(screen,0,0);
  await fetch('/preview-off',{method:'POST',body:screen.toDataURL()});
  let maxLeaves=0,bestTime=0;
  for(let t=0;t<30;t++){effects=true;clock=t;paint();if(particles.lastLeaves.length>maxLeaves){maxLeaves=particles.lastLeaves.length;bestTime=t;}}
  clock=bestTime;paint();await fetch('/preview-on',{method:'POST',body:screen.toDataURL()});const leaves=particles.lastLeaves.slice();
  const water=Array.from(renderer.worldMeta).filter((v,i)=>i%4===2&&v===1).length;
  const off=baseline.getContext('2d').getImageData(0,0,1024,960).data,on=ctx.getImageData(0,0,1024,960).data;let changed=0;for(let i=0;i<off.length;i+=4)if(off[i]!==on[i]||off[i+1]!==on[i+1]||off[i+2]!==on[i+2])changed++;
  const composite=document.createElement('canvas');composite.width=1280;composite.height=660;const c=composite.getContext('2d');
  for(let f=0;f<160;f++){
   effects=true;clock=bestTime+f/20;paint();c.fillStyle='#0a141a';c.fillRect(0,0,1280,660);c.drawImage(baseline,16,50,608,570);c.drawImage(screen,656,50,608,570);c.fillStyle='#eee8dc';c.font='24px Microsoft YaHei';c.fillText('关闭环境动态',28,34);c.fillText('开启：少量落叶 + 轻微水纹',668,34);c.fillStyle='#8fa5ad';c.font='18px Microsoft YaHei';c.fillText('同一原版状态的环境对比预览 · 人物与机关未推进 · 不是新增通关录像',220,648);
   await fetch('/preview-frame',{method:'POST',body:composite.toDataURL()});
  }
  const nativeStateUnchanged=before===JSON.stringify(nes.toJSON());effects=false;paint();const final=ctx.getImageData(0,0,1024,960).data;const offIsStatic=off.every((v,i)=>v===final[i]);
  return {nativeStateUnchanged,offIsStatic,maxLeaves,bestTime,visibleLeaves:leaves,sourceWaterPixels:water,changedPixels:changed,frames:160,fps:20,purpose:'frozen authentic native state; environment-only comparison; not gameplay clearance',passed:nativeStateUnchanged&&offIsStatic&&maxLeaves>0&&changed>100};
 })()`);
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));encoder.stdin.end();await new Promise((resolve,reject)=>encoder.on('exit',code=>code===0?resolve():reject(Error('Encoder '+code))));if(!report.passed)throw Error(JSON.stringify(report));console.log(JSON.stringify(report));
}catch(e){fs.writeFileSync(path.join(out,'error.txt'),e.stack||String(e));process.exitCode=1;encoder?.kill();}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
setTimeout(()=>app.quit(),180000).unref();
