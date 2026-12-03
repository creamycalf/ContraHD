/* Actual packaged v060 renderer, native controller replays, isolated profile.
 * Two separate saved/native stage entries; no continuous-campaign claim. */
'use strict';
const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{spawn}=require('node:child_process');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-speedrun-v074/source'),B=path.join(R,'dist/ContraHD-PC-v073-99Lives/resources/app/game');
const benchmark=process.argv.includes('--benchmark'),sourceVersion=process.argv.includes('--source-v073')?'v073':'v074';let rawFd,rawName;const stage=Number(process.argv.find(a=>a.startsWith('--stage='))?.slice(8)||1);let win,server,encoder,encodeDone;fs.mkdirSync(O,{recursive:true});
app.setPath('userData',path.join(O,'profile-stage'+stage+'-'+process.pid));app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
require('../pc-shell/campaign-store-v059.cjs')(app,ipcMain);require('../pc-shell/music-settings-v055.cjs')(app,ipcMain);
ipcMain.handle('load-state',()=>null);ipcMain.handle('save-state',()=>true);ipcMain.handle('fullscreen',()=>true);
function startEncoder(name){
 rawName=name;rawFd=fs.openSync(path.join(O,name+'.h264'),'w');
}
const writeFrame=async data=>{fs.writeSync(rawFd,data);};
async function finish(){
 fs.closeSync(rawFd);rawFd=null;
 encoder=spawn(process.env.VIDEO_FFMPEG,['-y','-hide_banner','-fflags','+genpts','-r','60','-i',path.join(O,rawName+'.h264'),'-an','-c:v','copy','-video_track_timescale','60000','-movflags','+faststart',path.join(O,rawName+'.mp4')],{windowsHide:true});
 encoder.stderr.pipe(fs.createWriteStream(path.join(O,rawName+'-encode.log')));
 await new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('exit',c=>c===0?resolve():reject(Error('Remux '+c)))});encoder=null;
}
app.whenReady().then(async()=>{try{
 if(!process.env.VIDEO_FFMPEG)throw Error('VIDEO_FFMPEG required');
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');
  if(req.method==='POST'){
   const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',async()=>{try{const data=Buffer.concat(chunks);
    if(u.pathname==='/frame'){if(!data.length)throw Error('Empty encoded packet');await writeFrame(data);}
    else if(u.pathname==='/audio')fs.writeFileSync(path.join(O,`stage${stage}-native.f32`),data);
    else if(u.pathname==='/progress')fs.writeFileSync(path.join(O,`stage${stage}-progress.json`),data);
    else if(u.pathname.startsWith('/capture-'))fs.writeFileSync(path.join(O,u.pathname.slice(1)+'.png'),Buffer.from(data.toString().split(',')[1],'base64'));
    else throw Error('Invalid POST');res.end('ok');
   }catch(e){res.writeHead(500).end(String(e));}});return;
  }
  const file=u.pathname==='/local-game.nes'?path.resolve(B,'../private/local-game.nes'):path.resolve(/^\/(tools|video|verification-[^/]+)\//.test(u.pathname)?R:B,'.'+decodeURIComponent(u.pathname));
  if(!file.startsWith(R+path.sep))throw Error('Invalid path');
  let p=file;if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css','.ogg':'audio/ogg','.gz':'application/gzip'}[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res);
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1920,height:1080,useContentSize:true,webPreferences:{preload:path.join(R,'pc-shell/preload-v059.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
 win.webContents.on('console-message',(_e,l,m)=>{if(l>=2)fs.appendFileSync(path.join(O,'console-'+stage+'.log'),m+'\n');});
 await win.loadURL('http://127.0.0.1:'+server.address().port+'/pc-app/');
 await win.webContents.executeJavaScript('(async()=>{verifying=true;await pcReady;await campaignReady059;if(!await hdReady)throw Error("HD failed: "+JSON.stringify(gameBootState));await audio.init();await musicPreferenceReady055;music048.mode="rock";return true})()');
 const route='video/eight-speedrun-'+sourceVersion+'/source/clear'+stage+'.json';
 if(!JSON.parse(fs.readFileSync(path.join(R,route))).completed)throw Error('Route not complete');
 startEncoder('stage'+stage+(benchmark?'-benchmark':'-v074')); 
 const result=await win.webContents.executeJavaScript(`(async()=>{
  const stage=${stage},route=await fetch('/'+${JSON.stringify(route)}).then(r=>r.json());
  await campaign059.start(stage-1,'campaign','blue');paused=true;
  const seed=await fetch('/video/eight-speedrun-${sourceVersion}/source/clear'+stage+'-seed.json').then(r=>r.json());
  createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;booting=false;paused=true;compatibleSession=false;camera={x:0,y:0};lastLevel=-1;frame=0;clock=0;releaseKeys();updateLevel();campaign059.active=false;
  await music048.get(stage-1);for(const k of ['victory','final-victory','ending','base-boss'])await music048.get(k);
  music048.reset();
  const encodeCanvas=document.createElement('canvas');encodeCanvas.width=1920;encodeCanvas.height=1080;const encodeContext=encodeCanvas.getContext('2d');encodeContext.fillStyle='#000';encodeContext.fillRect(0,0,1920,1080);encodeContext.imageSmoothingEnabled=true;
  let uploadQueue=Promise.resolve(),encodeError=null,encodedPackets=0;const packetTimes=[];
  const config={codec:'avc1.42002a',width:1920,height:1080,framerate:60,bitrate:10000000,bitrateMode:'variable',latencyMode:'realtime',avc:{format:'annexb'}};
  if(!(await VideoEncoder.isConfigSupported(config)).supported)throw Error('H264 1080p60 encoding unsupported');
  const videoEncoder=new VideoEncoder({output(chunk){const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);encodedPackets++;packetTimes.push(chunk.timestamp);uploadQueue=uploadQueue.then(async()=>{const r=await fetch('/frame',{method:'POST',body:new Blob([data])});if(!r.ok)throw Error('Encoded packet upload failed');});},error(e){encodeError=String(e);}});videoEncoder.configure(config);
  const chunks=[];let block=new Float32Array(32768),used=0,samples=0,outputFrames=0,captureStartFrame=null,captureEndFrame=null,defeatFrame=null;const marks=[],music=[],missing=[],initialLives=nes.cpu.mem[0x32]+1;let lastMusic='',lastMark='';
  nes.opts.onAudioSample=(l,r)=>{block[used++]=l;block[used++]=r;samples++;if(used===block.length){chunks.push(block);block=new Float32Array(32768);used=0;}};
  for(let f=0;f<Math.min(route.inputs.length,${benchmark?600:1000000});f++){
   const held=route.inputs[f];for(let b=0;b<8;b++)held.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
   nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);
   if(nes.cpu.mem[0x2c]===8&&defeatFrame===null)defeatFrame=f;
   if(true){
    const check=f%240===0,before=check?JSON.stringify(nes.toJSON()):null;
    paused=false;try{paint();}finally{paused=true;}
    if(check&&before!==JSON.stringify(nes.toJSON()))throw Error('Paint mutated native state');
    if(renderer.gl.getError())throw Error('WebGL error');
    const key=JSON.stringify([music048.playingKey,music048.playingToken]);
    if(key!==lastMusic){music.push({f,key:music048.playingKey,cursor:music048.stats.cursor||0,nativeGain:music048.nativeGain?.gain.value,playing:music048.stats.playing});lastMusic=key;}
    if(ContraJP.getPlayer(nes.ppu)&&actors.lastDraw.label==='original-frame')missing.push({f,pose:nes.cpu.mem[0x300]});
    if(f%600===0||stage===1&&[4800,5400,5900].includes(f)||stage===2&&f>4000&&f%300===0)await fetch('/capture-'+stage+'-'+f,{method:'POST',body:screen.toDataURL()});
    const capturing=(captureStartFrame!==null||nes.cpu.mem[0x2c]===4)&&(stage===8||defeatFrame===null||f<defeatFrame+120);
    if(capturing){if(captureStartFrame===null)captureStartFrame=f;encodeContext.drawImage(screen,384,0,1152,1080);const vf=new VideoFrame(encodeCanvas,{timestamp:Math.round(outputFrames*1e6/60)});videoEncoder.encode(vf,{keyFrame:outputFrames%120===0});vf.close();outputFrames++;captureEndFrame=f+1;while(videoEncoder.encodeQueueSize>6){if(encodeError)throw Error(encodeError);await new Promise(r=>setTimeout(r,0));}if(outputFrames%60===0)await uploadQueue;}
   }
   const m=nes.cpu.mem,mark=[m[0x30],m[0x64],m[0x2c],m[0x32],m[0x38],m[0x40]].join('/');if(mark!==lastMark){marks.push({f,key:mark});lastMark=mark;}
   if(f%120===0)await fetch('/progress',{method:'POST',body:JSON.stringify({f,total:route.inputs.length,outputFrames})});
   if(m[0x38])throw Error('Replay exhausted lives at '+f);
  }
  await videoEncoder.flush();await uploadQueue;videoEncoder.close();if(encodeError)throw Error(encodeError);if(encodedPackets!==outputFrames)throw Error('Video encoder dropped frames '+encodedPackets+'/'+outputFrames);for(let i=0;i<packetTimes.length;i++)if(packetTimes[i]!==Math.round(i*1e6/60))throw Error('Video timestamp mismatch '+i);
  chunks.push(block.slice(0,used));await fetch('/audio',{method:'POST',body:new Blob(chunks)});
  if(!${benchmark}){for(let i=0;i<nes.cpu.mem.length;i++)if(nes.cpu.mem[i]!==route.state.cpu.mem[i])throw Error('Native CPU memory differs from audited route at '+i);}
  return {nativeCpuMatched:!${benchmark},build:'v074',encodedPackets,packetTimes,benchmark:${benchmark},captureMethod:'WebCodecs H264 AnnexB, every native frame',stage,inputFrames:route.inputs.length,outputFrames,captureStartFrame,captureEndFrame,fps:60,sampleRate:audio.context.sampleRate,audioSamples:samples,initialLives,final:{stage:nes.cpu.mem[0x30],reserves:nes.cpu.mem[0x32],gameOver:nes.cpu.mem[0x38]},completed:nes.cpu.mem[0x30]===stage||stage===8&&nes.cpu.mem[0x18]===6,marks,music,missing,controllerOnly:true,entriesRecordedSeparately:true,continuousCampaign:false,nativeRuntimeWrites:false};
 })()`);
 await finish();result.routeSHA256=crypto.createHash('sha256').update(fs.readFileSync(path.join(R,route))).digest('hex');fs.writeFileSync(path.join(O,`stage${stage}-${benchmark?'benchmark':'recording'}.json`),JSON.stringify(result,null,2));if(!benchmark&&!result.completed)throw Error('Stage did not clear');console.log(JSON.stringify({stage,completed:result.completed,seconds:result.outputFrames/60,missing:result.missing.length}));
 }catch(e){if(rawFd){fs.closeSync(rawFd);rawFd=null;}fs.writeFileSync(path.join(O,`stage${stage}-error.txt`),e.stack||String(e));encoder?.kill();process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
setTimeout(()=>{fs.writeFileSync(path.join(O,'timeout-'+stage+'.txt'),'Timeout');encoder?.kill();app.quit()},1800000).unref();
