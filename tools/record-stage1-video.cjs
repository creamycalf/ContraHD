/* Record actual runtime frames and native APU samples from the input-only clear
 * replay. No game-state writes, god mode, synthetic footage or changed speed. */
'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'video/day01/source');fs.mkdirSync(out,{recursive:true});
app.setPath('userData',path.join(root,'build-cache/video-day01-profile'));app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
let win,server,encoder;const ffmpeg=process.env.VIDEO_FFMPEG;
app.whenReady().then(async()=>{try{
 if(!ffmpeg)throw Error('VIDEO_FFMPEG is required');
 encoder=spawn(ffmpeg,['-y','-f','image2pipe','-framerate','30','-c:v','png','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',path.join(out,'stage1-hd-silent.mp4')],{windowsHide:true});
 encoder.stderr.pipe(fs.createWriteStream(path.join(out,'ffmpeg-record.log')));
 server=http.createServer((req,res)=>{let file;try{const u=new URL(req.url,'http://localhost');
  if(req.method==='POST'&&u.pathname==='/record-frame'){const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',()=>{const body=Buffer.concat(chunks).toString(),buffer=Buffer.from(body.split(',')[1],'base64');encoder.stdin.write(buffer,()=>res.end('ok'));});return;}
  if(req.method==='POST'&&u.pathname==='/record-audio'){const stream=fs.createWriteStream(path.join(out,'stage1-native-stereo.f32'));req.pipe(stream);stream.on('finish',()=>res.end('ok'));return;}
  if(req.method==='POST'&&u.pathname==='/record-progress'){let s='';req.on('data',c=>s+=c);req.on('end',()=>{fs.writeFileSync(path.join(out,'progress.json'),s);res.end('ok');});return;}
  file=u.pathname==='/local-game.nes'?path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(root,'.'+decodeURIComponent(u.pathname));if(file!==path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')&&!file.startsWith(root+path.sep))throw Error('Path');if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
 }catch(error){res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1280,height:1000,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);await win.webContents.executeJavaScript('window.pcReady');
 const result=await win.webContents.executeJavaScript(`(async()=>{
  verifying=true;paused=true;booting=false;createCore();
  const seed=await fetch('/tools/stage-1.json').then(r=>r.json()),replay=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json());
  ContraJP.restoreState(nes,seed);actors.reset();started=true;lastLevel=-1;camera={x:0,y:0};updateLevel();releaseKeys();frame=0;clock=0;
  const samples=[],chunks=[];let block=new Float32Array(16384),used=0,sampleCount=0;
  nes.opts.onAudioSample=(l,r)=>{block[used++]=l;block[used++]=r;sampleCount++;if(used===block.length){chunks.push(block);block=new Float32Array(16384);used=0;}};
  const marks=[];let outputFrames=0;
  for(let f=0;f<replay.inputs.length;f++){
   const held=replay.inputs[f];for(let b=0;b<8;b++)held.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
   nes.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);
   if(f%2===0){paint();await fetch('/record-frame',{method:'POST',body:screen.toDataURL()});outputFrames++;}
   if(f%60===0){const m=nes.cpu.mem;if(f%300===0)marks.push({f,screen:m[0x64],stage:m[0x30],routine:m[0x2c],lives:m[0x32],weapon:m[0xaa]});await fetch('/record-progress',{method:'POST',body:JSON.stringify({f,total:replay.inputs.length,outputFrames})});}
  }
  chunks.push(block.slice(0,used));await fetch('/record-audio',{method:'POST',body:new Blob(chunks,{type:'application/octet-stream'})});
  return{inputFrames:replay.inputs.length,outputFrames,fps:30,nativeHz:60,sampleRate:48000,sampleCount,marks,completed:nes.cpu.mem[0x30]===1,source:'actual gameplay renderer + unchanged source replay; original lives; not mobile footage',nativeStateWrites:false};
 })()`);
 fs.writeFileSync(path.join(out,'recording.json'),JSON.stringify(result,null,2));encoder.stdin.end();await new Promise((resolve,reject)=>encoder.on('exit',code=>code===0?resolve():reject(Error('FFmpeg '+code))));if(!result.completed)throw Error('Replay did not reach stage 2');
 console.log(JSON.stringify(result));
}catch(error){fs.writeFileSync(path.join(out,'error.txt'),error.stack||String(error));process.exitCode=1;encoder?.kill();}finally{win?.destroy();server?.close();app.quit();}});
setTimeout(()=>{fs.writeFileSync(path.join(out,'timeout.txt'),'Timed out');app.quit();},1800000).unref();
