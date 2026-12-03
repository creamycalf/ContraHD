/* Actual packaged v060 renderer, native controller replays, isolated profile.
 * Two separate saved/native stage entries; no continuous-campaign claim. */
'use strict';
const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{spawn}=require('node:child_process');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/enhanced-v060/source'),B=path.join(R,'dist/ContraHD-PC-v060/resources/app/game');
const stage=Number(process.argv.find(a=>a.startsWith('--stage='))?.slice(8)||1);let win,server,encoder,encodeDone;fs.mkdirSync(O,{recursive:true});
app.setPath('userData',path.join(O,'profile-stage'+stage+'-'+process.pid));app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
require('../pc-shell/campaign-store-v059.cjs')(app,ipcMain);require('../pc-shell/music-settings-v055.cjs')(app,ipcMain);
ipcMain.handle('load-state',()=>null);ipcMain.handle('save-state',()=>true);ipcMain.handle('fullscreen',()=>true);
function startEncoder(name,w,h,png=false){
 const input=png?['-f','image2pipe','-framerate','10','-c:v','png']:['-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-framerate','30'];
 encoder=spawn(process.env.VIDEO_FFMPEG,['-y',...input,'-i','pipe:0','-an',...(png?['-vf','scale=1920:1080:force_original_aspect_ratio=decrease,pad=1920:1080:(ow-iw)/2:(oh-ih)/2']:[]),'-r','30','-c:v','libx264','-preset','fast','-crf','18','-threads','2','-pix_fmt','yuv420p',path.join(O,name+'.mp4')],{windowsHide:true});encoder.stderr.pipe(fs.createWriteStream(path.join(O,name+'-encode.log')));
 encodeDone=new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('exit',c=>c===0?resolve():reject(Error('Encoder '+c)))});
}
const writeFrame=data=>new Promise((resolve,reject)=>encoder.stdin.write(data,e=>e?reject(e):resolve()));
async function finish(){encoder.stdin.end();await encodeDone;encoder=null;}
app.whenReady().then(async()=>{try{
 if(!process.env.VIDEO_FFMPEG)throw Error('VIDEO_FFMPEG required');
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');
  if(req.method==='POST'){
   const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',async()=>{try{const data=Buffer.concat(chunks);
    if(u.pathname==='/frame'){if(data.length!==1024*960*4)throw Error('RGBA size');await writeFrame(data);}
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
 const click=async id=>{const p=await win.webContents.executeJavaScript(`(()=>{const r=document.getElementById(${JSON.stringify(id)}).getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);win.webContents.sendInputEvent({type:'mouseDown',button:'left',clickCount:1,...p});win.webContents.sendInputEvent({type:'mouseUp',button:'left',clickCount:1,...p});await new Promise(r=>setTimeout(r,80));};
 if(stage===1){
  await win.webContents.executeJavaScript('(async()=>{await music048.get("title");music048.stop();music048.titleToken=null;music048.update();})()');
  startEncoder('menu-v060',1920,1080,true);
  const capture=async seconds=>{for(let f=0;f<seconds*10;f++){const at=Date.now();await writeFrame((await win.webContents.capturePage()).toPNG());await new Promise(r=>setTimeout(r,Math.max(0,100-(Date.now()-at))));}};
  await capture(4);await click('new-game');await capture(3);await click('portrait-blue');await capture(1);await click('launch-run');
  for(let i=0;i<300;i++){if(await win.webContents.executeJavaScript('started&&!booting'))break;await new Promise(r=>setTimeout(r,50));}
  await win.webContents.executeJavaScript('paused=true');await finish();
 }
 const route=stage===1?'verification-v013/source/final-replay.json':'video/enhanced-v060/source/stage2-route-fast.json';
 if(stage===2&&!JSON.parse(fs.readFileSync(path.join(R,route))).completed)throw Error('Stage 2 route not ready');
 startEncoder('stage'+stage+'-v060',1024,960);
 const result=await win.webContents.executeJavaScript(`(async()=>{
  const stage=${stage},route=await fetch('/'+${JSON.stringify(route)}).then(r=>r.json());
  await campaign059.start(stage-1,'campaign','blue');paused=true;
  const seed=stage===1?await fetch('/tools/stage-1.json').then(r=>r.json()):await new Response((await fetch('../art/v048-entries/entry-2.json.gz')).body.pipeThrough(new DecompressionStream('gzip'))).json();
  createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;booting=false;paused=true;compatibleSession=false;camera={x:0,y:0};lastLevel=-1;frame=0;clock=0;releaseKeys();updateLevel();
  await music048.get(stage-1);for(const k of ['victory','failure','base-boss'])await music048.get(k);
  music048.reset();if(stage===1)window.entryStats048={stage:1,nativeFrames:621};
  const chunks=[];let block=new Float32Array(32768),used=0,samples=0,outputFrames=0;const marks=[],music=[],missing=[],initialLives=nes.cpu.mem[0x32]+1;let lastMusic='',lastMark='';
  nes.opts.onAudioSample=(l,r)=>{block[used++]=l;block[used++]=r;samples++;if(used===block.length){chunks.push(block);block=new Float32Array(32768);used=0;}};
  for(let f=0;f<route.inputs.length;f++){
   const held=route.inputs[f];for(let b=0;b<8;b++)held.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
   nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);
   if(f%2===0){
    const check=f%240===0,before=check?JSON.stringify(nes.toJSON()):null;
    paused=false;try{paint();}finally{paused=true;}
    if(check&&before!==JSON.stringify(nes.toJSON()))throw Error('Paint mutated native state');
    if(renderer.gl.getError())throw Error('WebGL error');
    const key=JSON.stringify([music048.playingKey,music048.playingToken]);
    if(key!==lastMusic){music.push({f,key:music048.playingKey,cursor:music048.stats.cursor||0,nativeGain:music048.nativeGain?.gain.value,playing:music048.stats.playing});lastMusic=key;}
    if(ContraJP.getPlayer(nes.ppu)&&actors.lastDraw.label==='original-frame')missing.push({f,pose:nes.cpu.mem[0x300]});
    if(f%600===0||stage===1&&[4800,5400,5900].includes(f)||stage===2&&f>4000&&f%300===0)await fetch('/capture-'+stage+'-'+f,{method:'POST',body:screen.toDataURL()});
    const response=await fetch('/frame',{method:'POST',body:new Blob([ctx.getImageData(0,0,1024,960).data])});if(!response.ok)throw Error('Frame upload failed');outputFrames++;
   }
   const m=nes.cpu.mem,mark=[m[0x30],m[0x64],m[0x2c],m[0x32],m[0x38],m[0x40]].join('/');if(mark!==lastMark){marks.push({f,key:mark});lastMark=mark;}
   if(f%120===0)await fetch('/progress',{method:'POST',body:JSON.stringify({f,total:route.inputs.length,outputFrames})});
   if(m[0x38])throw Error('Replay exhausted lives at '+f);
  }
  chunks.push(block.slice(0,used));await fetch('/audio',{method:'POST',body:new Blob(chunks)});
  return {build:'v060',stage,inputFrames:route.inputs.length,outputFrames,fps:30,sampleRate:audio.context.sampleRate,audioSamples:samples,initialLives,final:{stage:nes.cpu.mem[0x30],reserves:nes.cpu.mem[0x32],gameOver:nes.cpu.mem[0x38]},completed:nes.cpu.mem[0x30]===stage,marks,music,missing,controllerOnly:true,entriesRecordedSeparately:true,continuousCampaign:false,nativeRuntimeWrites:false};
 })()`);
 await finish();result.routeSHA256=crypto.createHash('sha256').update(fs.readFileSync(path.join(R,route))).digest('hex');fs.writeFileSync(path.join(O,`stage${stage}-recording.json`),JSON.stringify(result,null,2));if(!result.completed)throw Error('Stage did not clear');console.log(JSON.stringify({stage,completed:result.completed,seconds:result.outputFrames/30,missing:result.missing.length}));
 }catch(e){fs.writeFileSync(path.join(O,`stage${stage}-error.txt`),e.stack||String(e));encoder?.kill();process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
setTimeout(()=>{fs.writeFileSync(path.join(O,'timeout-'+stage+'.txt'),'Timeout');encoder?.kill();app.quit()},1800000).unref();
