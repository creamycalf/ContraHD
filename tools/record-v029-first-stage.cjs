'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v029'),D=path.join(R,'dist/v029-previews'),B=path.join(R,'dist/ContraHD-PC-v029/resources/app/game');
fs.mkdirSync(D,{recursive:true});let win,server,encoder;
app.setPath('userData',path.join(R,'build-cache/v029-record-profile'));
app.whenReady().then(async()=>{try{
 encoder=spawn(process.env.VIDEO_FFMPEG,['-y','-f','image2pipe','-framerate','15','-c:v','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',path.join(D,'stage-1-playtest.mp4')],{windowsHide:true});
 encoder.stderr.pipe(fs.createWriteStream(path.join(O,'video-encode.log')));
 const done=new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('exit',code=>code===0?resolve():reject(Error('Encoder '+code)))});
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');
  if(req.method==='POST'){
   const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',()=>{
    const png=Buffer.from(Buffer.concat(chunks).toString().split(',')[1],'base64');
    if(u.pathname==='/frame')encoder.stdin.write(png,()=>res.end('ok'));
    else if(/^\/capture-[a-z0-9-]+$/.test(u.pathname)){fs.writeFileSync(path.join(O,u.pathname.slice(1)+'.png'),png);res.end('ok')}
    else{res.writeHead(400);res.end()}
   });return;
  }
  const fixture=u.pathname==='/record-route.json'?path.join(R,'verification-v013/source/final-replay.json'):u.pathname==='/record-seed.json'?path.join(R,'tools/stage-1.json'):null;
  let f=fixture||(u.pathname==='/local-game.nes'?path.join(R,'dist/ContraHD-PC-v029/resources/app/private/local-game.nes'):path.resolve(B,'.'+decodeURIComponent(u.pathname)));
  if(!fixture&&!f.startsWith(B+path.sep)&&u.pathname!=='/local-game.nes')throw Error('Invalid path');
  if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);
 await win.webContents.executeJavaScript('window.pcReady');if(!await win.webContents.executeJavaScript('window.hdReady'))throw Error('HD unavailable');
 const result=await win.webContents.executeJavaScript(`(async()=>{
  verifying=true;paused=true;effects=true;
  const route=await fetch('/record-route.json').then(r=>r.json()),seed=await fetch('/record-seed.json').then(r=>r.json());
  createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;updateLevel();renderer.depthEnabled=true;paint();paint();
  const shots=[{name:'entry',label:'丛林河岸',start:0},{name:'bridge',label:'桥梁与河流',start:520},{name:'forest',label:'棕榈林与岩壁',start:2600},{name:'boss',label:'固定炮台与关底',start:4380}];
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;const c=canvas.getContext('2d');
  let unchanged=true,protectedPixelChanges=0,count=0,missingBackground=0,transitionPresentationUnchanged=true;
  const reports=shots.map(s=>({...s,samples:0,origins:[],locations:[],initialLives:null}));
  for(let n=0;n<route.inputs.length;n++){
   const buttons=route.inputs[n];if(!buttons)throw Error('Missing authentic route input '+n);
   for(let b=0;b<8;b++)buttons.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
   nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);
   const shot=reports.find(s=>n>=s.start&&n<s.start+360);
   if(!shot||(n-shot.start)%4!==0){if(n>=4740&&n%120===0){const transitionState=JSON.stringify(nes.toJSON());paint();transitionPresentationUnchanged=transitionPresentationUnchanged&&transitionState===JSON.stringify(nes.toJSON());}continue;}
   const state=JSON.stringify(nes.toJSON());renderer.depthEnabled=false;paint();const off=ctx.getImageData(0,0,1024,960).data;
   renderer.depthEnabled=true;paint();const on=ctx.getImageData(0,0,1024,960).data;
   unchanged=unchanged&&state===JSON.stringify(nes.toJSON());if(!renderer.distantScenery.stageOneImage)missingBackground++;
   const mc=renderer.captureBase(),mechanism=mc.getContext('2d').getImageData(0,0,1024,960).data;
   for(let y=0;y<240;y++)for(let x=0;x<256;x++){
    const i=y*256+x,j=(y*4*1024+x*4)*4,part=renderer.worldMeta[i*4+2]===3&&Math.max(mechanism[j],mechanism[j+1],mechanism[j+2])>=18;
    if(surface.codes[i]===2||[6,9].includes(renderer.worldMeta[i*4+2])||part||renderer.worldMeta[i*4]===0){if(off[j]!==on[j]||off[j+1]!==on[j+1]||off[j+2]!==on[j+2])protectedPixelChanges++;}
   }
   if(shot.samples===30)await fetch('/capture-'+shot.name,{method:'POST',body:screen.toDataURL()});
   c.fillStyle='#0b1211';c.fillRect(0,0,1280,720);c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(screen,264,0,752,705);
   c.fillStyle='#a0c59b';c.font='22px Microsoft YaHei';c.fillText('第一关',32,90);c.fillStyle='#f0eee0';c.font='32px Microsoft YaHei';c.fillText('丛林',32,140);
   c.fillStyle='#9bafa2';c.font='17px Microsoft YaHei';c.fillText('保留原关卡特色',32,205);c.fillText('棕榈 · 河岸 · 岩壁',32,239);c.fillText('远景视差 / 水流 / 微风',32,273);
   c.fillStyle='#d7ded5';c.font='20px Microsoft YaHei';c.fillText(shot.label,1038,105);c.fillStyle='#94a69d';c.font='16px Microsoft YaHei';c.fillText('方向键：移动 / 瞄准',1038,173);c.fillText('Z：射击',1038,209);c.fillText('X：跳跃',1038,245);c.fillText('Esc：菜单',1038,281);
   c.fillStyle='#829a8d';c.font='14px Microsoft YaHei';c.fillText('PC 运行片段 · 原版存档输入回放 · 四段剪辑 · 无声 · 非完整通关录像',355,718);
   shot.samples++;shot.origins.push(renderer.wholeStats.origin.x);shot.locations.push(nes.cpu.mem[0x40]);shot.initialLives??=nes.cpu.mem[0x32]+1;
   await fetch('/frame',{method:'POST',body:canvas.toDataURL()});count++;
  }
  return{presentationStateUnchanged:unchanged,transitionPresentationUnchanged,firstStageRouteCompleted:nes.cpu.mem[0x30]===1,finalNativeStage:nes.cpu.mem[0x30]+1,protectedPixelChanges,missingBackground,frames:count,fps:15,effects:true,route:'verification-v013/source/final-replay.json',inputFrames:route.inputs.length,oldSaveReplay:true,fullPlaythrough:false,segments:reports.map(s=>({...s,firstOrigin:s.origins[0],lastOrigin:s.origins.at(-1),origins:undefined,locations:[...new Set(s.locations)]})),webglError:renderer.gl.getError()};
 })()`);
 encoder.stdin.end();await done;
 fs.writeFileSync(path.join(O,'scroll-report.json'),JSON.stringify(result,null,2));
 if(!result.presentationStateUnchanged||!result.transitionPresentationUnchanged||!result.firstStageRouteCompleted||result.protectedPixelChanges||result.missingBackground||result.frames!==360||result.webglError)throw Error('Recording verification failed');
 console.log(JSON.stringify(result));
}catch(e){fs.writeFileSync(path.join(O,'record-error.txt'),e.stack||String(e));encoder?.kill();process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit()}});
setTimeout(()=>{fs.writeFileSync(path.join(O,'record-timeout.txt'),'Recording timed out');encoder?.kill();app.quit()},600000).unref();
