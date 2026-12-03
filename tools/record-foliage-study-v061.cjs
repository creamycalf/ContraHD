/* Delivered v060 renderer; fresh three-life native entries; controller inputs only.
 * Independent unfiltered core provides synchronized original-version comparison. */
'use strict';
const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),{spawn}=require('node:child_process');
const R=path.resolve(__dirname,'..'),O=path.join(R,'video/foliage-study-v061/cached-source'),B=path.join(R,'dist/ContraHD-PC-v060/resources/app/game');fs.mkdirSync(O,{recursive:true});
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
 await win.webContents.executeJavaScript("/* Opt-in study only. Independent anchored leaf geometry; no painting UV changes,\n * no terrain edits, and no native-state writes. Not loaded by the shipped game. */\nwindow.AnchoredFoliagePreview061=class {\n constructor(){this.enabled=true;this.anchors=new Map();this.stats={};}\n paint(ctx,stage,time,camera,nes,surface,renderer){\n  const started=performance.now();this.stats={enabled:false,fronds:0,leaflets:0,sourceUVDisplacement:0,nativeWrites:0};\n  if(!this.enabled||stage!==0||!renderer.weatherEnabled||!renderer.cinematicEnabled||!renderer.wholeStats||nes.cpu.mem[0x2c]!==4)return;\n  const o=renderer.wholeStats.origin;if(o.x>1800)return;time=renderer.presentationTime??time;\n  let rgba=null;\n  const safe=(x,y)=>{x=Math.floor(x);y=Math.floor(y);if(x<4||x>251||y<30||y>130)return false;const i=y*256+x;return renderer.worldMeta[i*4]===255&&renderer.worldMeta[i*4+2]<3&&![1,3].includes(surface.codes[i])&&!surface.edges[i]&&y<(surface.tops[x]??240)-12;};\n  for(let k=Math.floor(o.x/34)-1;k<=Math.ceil((o.x+256)/34);k++){\n   const key='1/'+k;let a=this.anchors.get(key);\n   if(!a){\n    const gx=k*34+17-o.x;if(gx<15||gx>240)continue;rgba??=ctx.getImageData(0,0,1024,960).data;let best=null;\n    for(let y=77;y<111;y+=2)for(let dx=-10;dx<=10;dx+=2){const x=gx+dx;if(!safe(x,y))continue;const i=(Math.floor(y*4)*1024+Math.floor(x*4))*4,r=rgba[i],g=rgba[i+1],b=rgba[i+2],score=g-Math.max(r,b)*.85;\n     if(g>48&&g<175&&score>21&&(!best||score>best.score))best={x,y,r,g,b,score};}\n    if(!best){this.anchors.set(key,{skip:true});continue;}a={wx:best.x+o.x,wy:best.y+o.y,r:best.r,g:best.g,b:best.b,phase:k*2.37};this.anchors.set(key,a);\n   }\n   if(a.skip)continue;const px=a.wx-o.x,py=a.wy-o.y;if(!safe(px,py))continue;\n   for(const side of [-1,1]){\n    const length=7.5+(k%3+3)%3*1.3,phase=a.phase+side*.5,base=side<0?2.9:.24;\n    const theta=base+Math.sin(time*1.05+phase)*.11+Math.sin(time*2.25+phase*1.7)*.025;\n    const point=u=>({x:px+Math.cos(theta)*length*u,y:py+Math.sin(theta)*length*u+1.5*u*u+Math.sin(time*1.05+phase+.5)*u*u*.65});\n    const tip=point(1);if(!safe(tip.x,tip.y+3))continue;\n    a.sprites??=new Map();const sk=String(length);let sprite=a.sprites.get(sk);\n    if(!sprite){sprite=document.createElement('canvas');sprite.width=72;sprite.height=52;const x=sprite.getContext('2d');x.translate(12,24);x.scale(4,4);x.lineCap='round';x.lineWidth=.18;x.strokeStyle=`rgba(${Math.round(a.r*.58)},${Math.round(a.g*.67)},${Math.round(a.b*.58)},.80)`;x.beginPath();x.moveTo(0,0);x.quadraticCurveTo(length*.5,-.5,length,1.5);x.stroke();\n     for(let j=1;j<=9;j++)for(const sign of [-1,1]){const u=j/10,p={x:length*u,y:1.5*u*u},s=Math.sin(u*Math.PI)*1.4+.4,angle=sign*(.68+.28*u),ex=p.x+Math.cos(angle)*s,ey=p.y+Math.sin(angle)*s+.5;\n      const grad=x.createLinearGradient(p.x,p.y,ex,ey);grad.addColorStop(0,`rgba(${a.r*.36|0},${a.g*.48|0},${a.b*.38|0},.94)`);grad.addColorStop(.45,`rgba(${a.r*.74|0},${a.g*.86|0},${a.b*.65|0},.94)`);grad.addColorStop(1,`rgba(${a.r*.42|0},${a.g*.53|0},${a.b*.42|0},.80)`);x.fillStyle=grad;const nx=-Math.sin(angle)*.28,ny=Math.cos(angle)*.28;x.beginPath();x.moveTo(p.x,p.y);x.quadraticCurveTo((p.x+ex)*.5+nx,(p.y+ey)*.5+ny,ex,ey);x.quadraticCurveTo((p.x+ex)*.5-nx,(p.y+ey)*.5-ny,p.x,p.y);x.fill();}\n     a.sprites.set(sk,sprite);\n    }\n    ctx.save();ctx.translate(px*4,py*4);ctx.rotate(theta);ctx.drawImage(sprite,-12,-24);ctx.restore();this.stats.fronds++;this.stats.leaflets+=18;\n   }\n  }\n  this.stats.enabled=true;this.stats.nativeClock=time;this.stats.ms=performance.now()-started;\n }\n};\n\n;true"); const specs=[{stage:1,seed:'tools/stage-1.json',route:'verification-v013/source/final-replay.json',inputFrames:1080,offset:600}],report={build:'delivered PC v060',fullEightStageClear:false,continuousCampaign:false,nativeRuntimeWrites:false,stages:[]};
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
   const foliage=new AnchoredFoliagePreview061(),stats=[];const chunks=[];let block=new Float32Array(32768),used=0,samples=0,outputFrames=0;const marks=[],music=[],initialLives=nes.cpu.mem[0x32]+1;let lastMusic='',lastMark='',pairedChecks=0,originalMismatch=0,paintChecks=0;
   if(initialLives!==3)throw Error('Expected current three-life rules');
   let capturing=false;nes.opts.onAudioSample=(l,r)=>{if(!capturing)return;block[used++]=l;block[used++]=r;samples++;if(used===block.length){chunks.push(block);block=new Float32Array(32768);used=0;}};
   for(let f=0;f<spec.inputFrames;f++){
    const held=route.inputs[f];for(const n of [nes,core])for(let b=0;b<8;b++)held.includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);
    nes.frame();core.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);
    if(f%120===0){pairedChecks++;if(!nes.cpu.mem.every((v,i)=>v===core.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===core.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===core.ppu.vramMem[i]))originalMismatch++;}
    if(f<spec.offset)continue;capturing=true;if(f%2===0){
     const check=f%240===0,before=check?JSON.stringify(nes.toJSON()):null;paused=false;try{paint();}finally{paused=true;}
     if(check){paintChecks++;if(before!==JSON.stringify(nes.toJSON()))throw Error('Paint changed native state');}if(renderer.gl.getError())throw Error('WebGL error');
     const baseline=ctx.getImageData(0,0,1024,960).data;const nativeBefore=JSON.stringify(nes.toJSON());foliage.paint(ctx,level,clock,camera,nes,surface,renderer);stats.push({...foliage.stats});if(nativeBefore!==JSON.stringify(nes.toJSON()))throw Error('Foliage wrote native state');const key=JSON.stringify([music048.playingKey,music048.playingToken]);if(key!==lastMusic){music.push({f,key:music048.playingKey,cursor:music048.stats.cursor||0});lastMusic=key;}
     if(f%600===0)await fetch('/capture-'+stage+'-'+f,{method:'POST',body:screen.toDataURL()});
     for(const [url,data]of [['/frame',ctx.getImageData(0,0,1024,960).data],['/original',baseline]]){const r=await fetch(url,{method:'POST',body:new Blob([data])});if(!r.ok)throw Error('Frame write');}outputFrames++;
    }
    const m=nes.cpu.mem,mark=[m[0x30],m[0x64],m[0x2c],m[0x32],m[0x38],m[0x40]].join('/');if(mark!==lastMark){marks.push({f,key:mark});lastMark=mark;}
    if(f%120===0)await fetch('/progress',{method:'POST',body:JSON.stringify({stage,f,total:spec.inputFrames,outputFrames})});
   }
   chunks.push(block.slice(0,used));await fetch('/audio',{method:'POST',body:new Blob(chunks)});
   return {...spec,foliageStats:stats,previewOnly:true,build:'v060',outputFrames,fps:30,sampleRate:48000,audioSamples:samples,initialLives,marks,music,pairedChecks,originalMismatch,paintChecks,controllerOnly:true,fullStage:stage<=2?false:spec.inputFrames===route.inputs.length,final:{stage:nes.cpu.mem[0x30]+1,reserves:nes.cpu.mem[0x32],gameOver:nes.cpu.mem[0x38]},nativeRuntimeWrites:false};
  })()`);
  for(const e of Object.values(encoders))e.stdin.end();await Promise.all(Object.values(encoders).map(e=>e.done));encoders={};
  if(result.originalMismatch)throw Error('Original comparison state mismatch');result.routeSHA256=crypto.createHash('sha256').update(fs.readFileSync(path.join(R,spec.route))).digest('hex');
  fs.writeFileSync(reportPath,JSON.stringify(result,null,2));report.stages.push(result);fs.writeFileSync(path.join(O,'recording.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({stage:current,seconds:result.outputFrames/30,final:result.final}));
 }
 report.completed=true;fs.writeFileSync(path.join(O,'recording.json'),JSON.stringify(report,null,2));
 }catch(e){fs.writeFileSync(path.join(O,'error.txt'),e.stack||String(e));for(const e of Object.values(encoders))e.kill();process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
setTimeout(()=>{fs.writeFileSync(path.join(O,'timeout.txt'),'timeout');for(const e of Object.values(encoders))e.kill();app.quit()},3600000).unref();
