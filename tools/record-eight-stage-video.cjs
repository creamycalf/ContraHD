/* v036 real renderer + authentic controller-only replay. No runtime RAM edits. */
'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{spawn}=require('node:child_process');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/eight-stage-dev/source'),B=path.join(R,'dist/ContraHD-PC-v036/resources/app/game');fs.mkdirSync(O,{recursive:true});
app.setPath('userData',path.join(R,'build-cache/video-eight-stage-profile'));
let win,server,encoder,current,encodeDone;
const specs=[
 {stage:1,route:'verification-v013/source/final-replay.json',seed:'tools/stage-1.json',ranges:[[0,720],[4380,5100]]},
 {stage:2,route:'video/day02/source/replay.json',ranges:[[0,720],[3600,4320]]},
 {stage:3,route:'verification-v034/source/route.json',ranges:[[0,1440]]},
 {stage:4,route:'verification-v035/source/stage-4-route.json',ranges:[[480,1920]]},
 {stage:5,route:'verification-v035/source/stage-5-route.json',ranges:[[0,720],[2000,2720]]},
 {stage:6,route:'verification-v035/source/stage-6-route.json',ranges:[[0,1440]]},
 {stage:7,route:'verification-v035/source/stage-7-route.json',ranges:[[0,720],[2000,2720]]},
 {stage:8,route:'verification-v035/source/stage-8-route.json',ranges:[[0,1440]]}
];
app.whenReady().then(async()=>{try{
 if(!process.env.VIDEO_FFMPEG)throw Error('VIDEO_FFMPEG required');
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');
  if(req.method==='POST'){
   const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',()=>{try{const data=Buffer.concat(chunks);
    if(u.pathname==='/frame'){if(data.length!==1024*960*4)throw Error('RGBA size');encoder.stdin.write(data,()=>res.end('ok'));}
    else if(u.pathname==='/audio'){fs.writeFileSync(path.join(O,`stage-${current}-stereo.f32`),data);res.end('ok');}
    else if(u.pathname==='/progress'){fs.writeFileSync(path.join(O,'progress.json'),data);res.end('ok');}
    else if(/^\/capture-[a-z0-9-]+$/.test(u.pathname)){fs.writeFileSync(path.join(O,u.pathname.slice(1)+'.png'),Buffer.from(data.toString().split(',')[1],'base64'));res.end('ok');}
    else throw Error('POST route');
   }catch(e){res.writeHead(500);res.end(String(e));}});return;
  }
  let f=u.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(/^\/(tools|verification-[^/]+|video)\//.test(u.pathname)?R:B,'.'+decodeURIComponent(u.pathname));
  if(!f.startsWith(R+path.sep)&&u.pathname!=='/local-game.nes')throw Error('path');
  if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1280,height:1080,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);await win.webContents.executeJavaScript('(async()=>{await pcReady;if(!await hdReady)throw Error("HD unavailable");return true})()');
 const report=fs.existsSync(path.join(O,'recording.json'))?JSON.parse(fs.readFileSync(path.join(O,'recording.json'),'utf8')):{build:'v036',fps:30,nativeHz:60,sampleRate:48000,source:'PC actual renderer, practice/save input replays, edited excerpts; not phone capture or continuous campaign clear',nativeRuntimeWrites:false,fullEightStageClear:false,stages:[]};
 for(const spec of specs){
  if(report.stages.some(s=>s.stage===spec.stage))continue;
  fs.appendFileSync(path.join(O,'events.txt'),'starting '+spec.stage+' '+new Date().toISOString()+'\n');
  current=spec.stage;const route=JSON.parse(fs.readFileSync(path.join(R,spec.route),'utf8'));spec.seed??=route.seed;
  if(!spec.seed)throw Error('seed missing');
  const dest=path.join(O,`stage-${current}-hd.mp4`);encoder=spawn(process.env.VIDEO_FFMPEG,['-y','-f','rawvideo','-pixel_format','rgba','-video_size','1024x960','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','18','-threads','3','-pix_fmt','yuv420p',dest],{windowsHide:true});
  encoder.stderr.pipe(fs.createWriteStream(path.join(O,`stage-${current}-encode.log`)));encodeDone=new Promise((resolve,reject)=>{encoder.on('error',reject);encoder.on('exit',c=>c===0?resolve():reject(Error('Encoder '+c)))});
  const result=await win.webContents.executeJavaScript(`(async()=>{
   const spec=${JSON.stringify(spec)},route=await fetch('/'+spec.route).then(r=>r.json()),seed=await fetch('/'+spec.seed).then(r=>r.json());
   verifying=true;paused=true;booting=false;createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;camera={x:0,y:0};frame=0;clock=0;showHD=true;effects=true;updateLevel();releaseKeys();
   const chunks=[];let block=new Float32Array(32768),used=0,samples=0,active=false,outputFrames=0,paintMutations=0,glErrors=0;const marks=[];
   nes.opts.onAudioSample=(l,r)=>{if(!active)return;block[used++]=l;block[used++]=r;samples++;if(used===block.length){chunks.push(block);block=new Float32Array(32768);used=0;}};
   const initialReserveLives=nes.cpu.mem[0x32];
   const end=Math.max(...spec.ranges.map(r=>r[1]));
   for(let f=0;f<end;f++){
    const held=route.inputs[f];if(!held)throw Error('Input missing '+f);for(let b=0;b<8;b++)held.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
    active=spec.ranges.some(([a,b])=>f>=a&&f<b);nes.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);
    if(active&&f%2===0){
     const check=f%120===0,before=check?JSON.stringify(nes.toJSON()):null;paint();if(check&&before!==JSON.stringify(nes.toJSON()))paintMutations++;if(renderer.gl.getError())glErrors++;
     if(f%360===0){const m=nes.cpu.mem;marks.push({f,stage:m[0x30]+1,screen:m[0x64],offset:m[0x65],lives:m[0x32],location:m[0x40],player:actors.lastDraw.label});}
     if([180,540,900,1260,2100,2460,3780,4140,4560,4920].includes(f))await fetch('/capture-'+spec.stage+'-'+f,{method:'POST',body:screen.toDataURL()});
     const res=await fetch('/frame',{method:'POST',body:new Blob([ctx.getImageData(0,0,1024,960).data])});if(!res.ok)throw Error('Frame write');outputFrames++;
    }
    if(f%240===0)await fetch('/progress',{method:'POST',body:JSON.stringify({stage:spec.stage,f,end,outputFrames})});
   }
   chunks.push(block.slice(0,used));await fetch('/audio',{method:'POST',body:new Blob(chunks)});
   return{...spec,outputFrames,seconds:outputFrames/30,audioSamples:samples,initialReserveLives,paintMutations,glErrors,marks,final:{stage:nes.cpu.mem[0x30]+1,screen:nes.cpu.mem[0x64],lives:nes.cpu.mem[0x32]}};
  })()`);
  encoder.stdin.end();await encodeDone;
  if(result.outputFrames!==720||result.paintMutations||result.glErrors)throw Error('Capture assertion '+JSON.stringify(result));
  result.routeSHA256=crypto.createHash('sha256').update(fs.readFileSync(path.join(R,spec.route))).digest('hex');result.seedSHA256=crypto.createHash('sha256').update(fs.readFileSync(path.join(R,spec.seed))).digest('hex');
  report.stages.push(result);fs.writeFileSync(path.join(O,'recording.json'),JSON.stringify(report,null,2));fs.appendFileSync(path.join(O,'events.txt'),'finished '+current+' '+new Date().toISOString()+'\n');
 }
 report.completed=true;fs.writeFileSync(path.join(O,'recording.json'),JSON.stringify(report,null,2));
}catch(e){fs.writeFileSync(path.join(O,'error.txt'),e.stack||String(e));encoder?.kill();process.exitCode=1}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit()}});
setTimeout(()=>{fs.writeFileSync(path.join(O,'timeout.txt'),'timeout');encoder?.kill();app.quit()},1800000).unref();
