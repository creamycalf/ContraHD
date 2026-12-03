/* Delivered v060 renderer; fresh three-life native entries; controller inputs only.
 * Independent unfiltered core provides synchronized original-version comparison. */
'use strict';
const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{spawn}=require('node:child_process');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v062/video-source'),B=path.join(R,'dist/ContraHD-PC-v062/resources/app/game');fs.mkdirSync(O,{recursive:true});
let win,server,encoders={},current=0;
app.setPath('userData',path.join(O,'profile-'+process.pid));app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
require('../pc-shell/campaign-store-v059.cjs')(app,ipcMain);require('../pc-shell/music-settings-v055.cjs')(app,ipcMain);
ipcMain.handle('load-state',()=>null);ipcMain.handle('save-state',()=>true);ipcMain.handle('fullscreen',()=>true);
function encoder(kind,w,h){
 const p=spawn(process.env.VIDEO_FFMPEG,['-y','-f','rawvideo','-pixel_format','rgba','-video_size',w+'x'+h,'-framerate','30','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-crf','18','-threads','2','-pix_fmt','yuv420p',path.join(O,`stage${current}-${kind}.mp4`)],{windowsHide:true});
 p.stderr.pipe(fs.createWriteStream(path.join(O,`stage${current}-${kind}-encode.log`)));p.done=new Promise((resolve,reject)=>{p.on('error',reject);p.on('exit',c=>c===0?resolve():reject(Error('Encoder '+c)))});return p;
}
app.whenReady().then(async()=>{try{
 if(!process.env.VIDEO_FFMPEG)throw Error('VIDEO_FFMPEG required');
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');
  if(req.method==='POST'){
   const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',async()=>{try{const data=Buffer.concat(chunks);
    if(u.pathname==='/frame'||u.pathname==='/original'){const kind=u.pathname==='/frame'?'hd':'original';await new Promise((r,j)=>encoders[kind].stdin.write(data,e=>e?j(e):r()));}
    else if(u.pathname==='/audio')fs.writeFileSync(path.join(O,`stage${current}-native.f32`),data);
    else if(u.pathname==='/progress')fs.writeFileSync(path.join(O,'progress.json'),data);
    else if(u.pathname.startsWith('/capture-'))fs.writeFileSync(path.join(O,u.pathname.slice(1)+'.png'),Buffer.from(data.toString().split(',')[1],'base64'));
    else throw Error('Invalid POST');res.end('ok');
   }catch(e){res.writeHead(500).end(String(e));}});return;
  }
  const file=u.pathname==='/local-game.nes'?path.resolve(B,'../private/local-game.nes'):path.resolve(/^\/(tools|video|verification-[^/]+)\//.test(u.pathname)?R:B,'.'+decodeURIComponent(u.pathname));
  if(!file.startsWith(R+path.sep))throw Error('Invalid path');let p=file;if(fs.statSync(p).isDirectory())p=path.join(p,'index.html');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css','.ogg':'audio/ogg','.gz':'application/gzip'}[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(res);
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1920,height:1080,useContentSize:true,webPreferences:{preload:path.join(R,'pc-shell/preload-v059.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
 win.webContents.on('console-message',(_e,l,m)=>{if(l>=2)fs.appendFileSync(path.join(O,'console.log'),m+'\n');});
 await win.loadURL('http://127.0.0.1:'+server.address().port+'/pc-app/');
 await win.webContents.executeJavaScript('(async()=>{verifying=true;await pcReady;await campaignReady059;if(!await hdReady)throw Error("HD failed");await audio.init();await musicPreferenceReady055;music048.mode="rock";return true})()');
 const specs=[5,6,8].map(stage=>({stage,seed:'art/v048-entries/entry-'+stage+'.json.gz',route:'verification-v035/source/stage-'+stage+'-route.json',inputFrames:600})),report={build:'packaged PC v062',fullEightStageClear:false,continuousCampaign:false,nativeRuntimeWrites:false,stages:[]};
 for(const spec of specs){
  current=spec.stage;const reportPath=path.join(O,`stage${current}-recording.json`);
  if(fs.existsSync(reportPath)){report.stages.push(JSON.parse(fs.readFileSync(reportPath)));continue;}
  fs.appendFileSync(path.join(O,'events.txt'),`start ${current} ${new Date().toISOString()}\n`);encoders={hd:encoder('hd',1024,960),original:encoder('original',1024,960)};
  const result=await win.webContents.executeJavaScript(`(async()=>{
   const spec=${JSON.stringify(spec)},stage=spec.stage,route=await fetch('/'+spec.route).then(r=>r.json());
   await campaign059.start(stage-1,'campaign','blue');paused=true;
   const response=await fetch('/'+spec.seed),seed=spec.seed.endsWith('.gz')?await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).json():await response.json();
   createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;booting=false;paused=true;compatibleSession=false;showHD=true;materials=true;effects=true;camera={x:0,y:0};lastLevel=-1;frame=0;clock=0;releaseKeys();updateLevel();
   const original=document.createElement('canvas');original.width=256;original.height=240;const ox=original.getContext('2d'),im=ox.createImageData(256,240),ow=new Uint32Array(im.data.buffer);
   const core=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame:b=>{for(let i=0;i<b.length;i++)ow[i]=0xff000000|b[i];ox.putImageData(im,0,0)},onAudioSample(){}});ContraJP.loadJapan(core,rom);ContraJP.restoreState(core,structuredClone(seed));
   await music048.get(stage-1);for(const k of ['victory','failure','base-boss'])await music048.get(k);music048.reset();if(stage===1)window.entryStats048={stage:1,nativeFrames:621};
   const chunks=[];let block=new Float32Array(32768),used=0,samples=0,outputFrames=0;const marks=[],music=[],initialLives=nes.cpu.mem[0x32]+1;let lastMusic='',lastMark='',pairedChecks=0,originalMismatch=0,paintChecks=0;
   if(initialLives!==3)throw Error('Expected current three-life rules');
   nes.opts.onAudioSample=(l,r)=>{block[used++]=l;block[used++]=r;samples++;if(used===block.length){chunks.push(block);block=new Float32Array(32768);used=0;}};
   for(let f=0;f<spec.inputFrames;f++){
    const held=route.inputs[f];for(const n of [nes,core])for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);
    nes.frame();core.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);
    if(f%120===0){pairedChecks++;if(!nes.cpu.mem.every((v,i)=>v===core.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===core.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===core.ppu.vramMem[i]))originalMismatch++;}
    if(f%2===0){
     const check=f%240===0,before=check?JSON.stringify(nes.toJSON()):null;paused=false;renderer.revisionEnabled=false;particles.revisionEnabled=false;paint();const baseline=ctx.getImageData(0,0,1024,960).data;renderer.revisionEnabled=true;particles.revisionEnabled=true;try{paint();}finally{paused=true;}
     if(check){paintChecks++;if(before!==JSON.stringify(nes.toJSON()))throw Error('Paint changed native state');}if(renderer.gl.getError())throw Error('WebGL error');
     const key=JSON.stringify([music048.playingKey,music048.playingToken]);if(key!==lastMusic){music.push({f,key:music048.playingKey,cursor:music048.stats.cursor||0});lastMusic=key;}
     if(f%600===0)await fetch('/capture-'+stage+'-'+f,{method:'POST',body:screen.toDataURL()});
     for(const [url,data]of [['/frame',ctx.getImageData(0,0,1024,960).data],['/original',baseline]]){const r=await fetch(url,{method:'POST',body:new Blob([data])});if(!r.ok)throw Error('Frame write');}outputFrames++;
    }
    const m=nes.cpu.mem,mark=[m[0x30],m[0x64],m[0x2c],m[0x32],m[0x38],m[0x40]].join('/');if(mark!==lastMark){marks.push({f,key:mark});lastMark=mark;}
    if(f%120===0)await fetch('/progress',{method:'POST',body:JSON.stringify({stage,f,total:spec.inputFrames,outputFrames})});
   }
   chunks.push(block.slice(0,used));await fetch('/audio',{method:'POST',body:new Blob(chunks)});
   return {...spec,build:'v062',outputFrames,fps:30,sampleRate:48000,audioSamples:samples,initialLives,marks,music,pairedChecks,originalMismatch,paintChecks,controllerOnly:true,fullStage:stage<=2?false:spec.inputFrames===route.inputs.length,final:{stage:nes.cpu.mem[0x30]+1,reserves:nes.cpu.mem[0x32],gameOver:nes.cpu.mem[0x38]},nativeRuntimeWrites:false};
  })()`);
  for(const e of Object.values(encoders))e.stdin.end();await Promise.all(Object.values(encoders).map(e=>e.done));encoders={};
  if(result.originalMismatch)throw Error('Original comparison state mismatch');result.routeSHA256=crypto.createHash('sha256').update(fs.readFileSync(path.join(R,spec.route))).digest('hex');
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2));report.stages.push(result);fs.writeFileSync(path.join(O,'recording.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({stage:current,seconds:result.outputFrames/30,final:result.final}));
 }
 report.completed=true;fs.writeFileSync(path.join(O,'recording.json'),JSON.stringify(report,null,2));
 }catch(e){fs.writeFileSync(path.join(O,'error.txt'),e.stack||String(e));for(const e of Object.values(encoders))e.kill();process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
setTimeout(()=>{fs.writeFileSync(path.join(O,'timeout.txt'),'timeout');for(const e of Object.values(encoders))e.kill();app.quit()},3600000).unref();
