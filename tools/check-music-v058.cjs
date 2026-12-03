'use strict';
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v058');
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'source';
const root=mode==='package'?path.join(R,'dist/ContraHD-PC-v058/resources/app/game'):R;
app.setPath('userData',path.join(R,'build-cache','music058-'+mode+'-'+process.pid));
fs.mkdirSync(Q,{recursive:true});let server,win;
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const url=new URL(req.url,'http://localhost');
  if(mode==='fallback'&&url.pathname.startsWith('/art/v058-music/')){res.writeHead(404).end();return;}
  const endingFixture=url.pathname==='/verification-v048/state-ending-native-0.json';
  const file=url.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):endingFixture?path.join(R,'verification-v048/state-ending-native-0.json'):path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(url.pathname!=='/local-game.nes'&&!endingFixture&&!file.startsWith(root+path.sep))throw Error('path');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.ogg':'audio/ogg'}[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1360,height:1060,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 const errors=[];win.webContents.on('console-message',(_e,l,m)=>{if(l>=3)errors.push(m)});
 await win.loadURL('http://127.0.0.1:'+server.address().port+'/pc-app/'+(mode==='package'?'index.html':'preview-v058.html'));
 await win.webContents.executeJavaScript('(async()=>{await pcReady;if(!await hdReady)throw Error("HD startup: "+JSON.stringify(gameBootState));return true})()');
 let titleCheck;
 if(mode!=='fallback')titleCheck=await win.webContents.executeJavaScript(`(async()=>{
  await musicPreferenceReady055;await audio.init();music048.mode='rock';await music048.get('title');music048.update();
  const rock=music048.stats.playing&&music048.playingKey==='title'&&music048.source.loop;
  const noCoreCreated=!nes&&!started;music048.mode='original';await music048.get('title-original');music048.update();
  const original=music048.stats.playing&&music048.playingKey==='title-original'&&!music048.source.loop;
  music048.mode='rock';music048.update();return {rock,original,noCoreCreated,audioState:audio.context.state,passed:rock&&original&&noCoreCreated};
 })()`);
 const ui=await require('./ui-modern-v058.cjs')(win,'ui');
 const report={mode,ui,tracks:[],checks:{},consoleErrors:errors};
 report.checks.gameStarted=ui.passed;
 if(titleCheck){report.title=titleCheck;report.checks.title=titleCheck.passed;}
 if(mode==='fallback'){
  await new Promise(r=>setTimeout(r,600));
  report.fallback=await win.webContents.executeJavaScript('({started,booting,stats:music048.stats,nativeGain:music048.nativeGain?.gain.value})');
  report.checks.fallback=report.fallback.started&&!report.fallback.booting&&report.fallback.stats.failures>0&&!report.fallback.stats.playing&&report.fallback.nativeGain>.95;
 }else{
  const result=await win.webContents.executeJavaScript(`(async()=>{
   verifying=true;paused=true;const rows=[];let readonly=true;
   for(let i=0;i<8;i++){
    await begin(i,true);paused=true;await music048.get(i);const {track,buffer}=music048.buffers.get(i);
    let peak=0,energy=0,nonfinite=0;for(let ch=0;ch<buffer.numberOfChannels;ch++){const d=buffer.getChannelData(ch);for(let n=0;n<d.length;n++){const v=d[n];if(!Number.isFinite(v))nonfinite++;peak=Math.max(peak,Math.abs(v));energy+=v*v;}}
    const before=JSON.stringify(nes.toJSON());paused=false;music048.update();const playing=music048.stats.playing;
    const oldStart=music048.source?.start;const cursor=music048.cursor;
    paused=true;music048.update();const pauseStops=!music048.stats.playing;
    paused=false;music048.update();const resume=music048.stats.playing&&music048.cursor===cursor;
    music048.mode='original';music048.update();const originalStops=!music048.stats.playing;music048.mode='rock';music048.update();
    const codes=track.musicCodes;track.musicCodes=codes.map(x=>x^255);music048.update();const nativeCueStops=!music048.stats.playing;track.musicCodes=codes;music048.update();
    rows.push({stage:i+1,duration:buffer.duration,channels:buffer.numberOfChannels,peak,rms:Math.sqrt(energy/(buffer.length*buffer.numberOfChannels)),nonfinite,loopStart:track.loopStart,loopEnd:track.loopEnd,phaseOffset:music048.cursor,playing,pauseStops,resume,originalStops,nativeCueStops,lives:nes.cpu.mem[0x32],readOnly:before===JSON.stringify(nes.toJSON())});
    readonly=readonly&&rows.at(-1).readOnly;paused=true;music048.update();
   }
   return {rows,readonly,loads:music048.stats.loads,failures:music048.stats.failures,bufferCacheSize:music048.buffers.size};
  })()`);
  report.tracks=result.rows;report.checks.audioReadOnly=result.readonly;report.checks.cacheBound=result.bufferCacheSize<=2;report.checks.allEight=result.rows.length===8&&result.rows.every(x=>x.channels===2&&x.peak<1&&x.rms>.015&&!x.nonfinite&&x.loopStart>0&&x.loopEnd<=x.duration+.001&&x.playing&&x.pauseStops&&x.resume&&x.originalStops&&x.nativeCueStops&&x.lives===98&&x.readOnly);
  report.audioLoads=result.loads;report.audioFailures=result.failures;
  report.specials=await win.webContents.executeJavaScript(`(async()=>{
   // Isolated routing fixtures invoke the actual ROM sound routine. These
   // deliberate fixture mutations are not game code or a campaign clear.
   function call(pc,acc=0){const c=nes.cpu,ret=c.REG_PC,sp=c.REG_SP,a=c.REG_ACC,x=c.REG_X,y=c.REG_Y,s=c.getStatus();c.push(ret>>8);c.push(ret&255);c.REG_ACC=acc;c.REG_PC=pc-1;
    for(let i=0;i<10000;i++){c.emulate();if(c.REG_PC===ret&&c.REG_SP===sp){c.REG_ACC=a;c.REG_X=x;c.REG_Y=y;c.setStatus(s);return;}}throw Error('Fixture sound call failed');}
   const rows=[];
   for(const [key,code,stage] of [['base-boss',94,1],['base-boss',94,3],['victory',98,0],['final-victory',102,7],['failure',110,0]]){
    await begin(stage,true);paused=true;const record=await music048.get(key);call(0xf9d4);call(0xf9bc,code);
    const nativeAudio=nes.opts.onAudioSample;nes.opts.onAudioSample=()=>{};skipPresentation048=true;nes.frame();frame++;skipPresentation048=false;nes.opts.onAudioSample=nativeAudio;
    paused=false;const before=JSON.stringify(nes.toJSON());music048.update();const source=music048.source,playing=music048.stats.playing&&music048.playingKey===key;
    const row={key,stage:stage+1,playing,loop:source?.loop,expectedLoop:key==='base-boss',readOnly:before===JSON.stringify(nes.toJSON()),onsetOffset:music048.stats.cursor};
    paused=true;music048.update();row.pauseStops=!music048.stats.playing;paused=false;music048.update();row.resumes=music048.stats.playing;
    music048.mode='original';music048.update();row.originalStops=!music048.stats.playing&&music048.nativeGain.gain.value>=0;music048.mode='rock';music048.update();
    if(key!=='base-boss'){frame=music048.observation.at+Math.ceil(record.buffer.duration*60)+2;music048.update();music048.update();row.finiteDoesNotRestart=!music048.stats.playing;}
    row.passed=playing&&row.loop===row.expectedLoop&&row.readOnly&&row.pauseStops&&row.resumes&&row.originalStops&&(key==='base-boss'||row.finiteDoesNotRestart);rows.push(row);paused=true;music048.update();
   }
   // Natural ending transitions from a retained native state, with no cue/RAM
   // edits. Only presentation and output samples are suppressed during this
   // fast offline check; every native frame still executes.
   await begin(7,true);paused=true;const endRecord=await music048.get('ending');const failRecord=await music048.get('failure');
   createCore();ContraJP.restoreState(nes,await fetch('/verification-v048/state-ending-native-0.json').then(r=>r.json()));frame=0;started=true;booting=false;
   const callback=nes.opts.onAudioSample;nes.opts.onAudioSample=()=>{};skipPresentation048=true;
   let firstEnding=null,firstClosing=null,readonly=true;
   for(let i=0;i<6200;i++){nes.frame();frame++;const m=nes.cpu.mem;
    if(firstEnding===null&&m[0x106]===106){paused=false;const before=JSON.stringify(nes.toJSON());music048.update();readonly=readonly&&before===JSON.stringify(nes.toJSON());firstEnding={frame,playing:music048.stats.playing&&music048.playingKey==='ending',loop:music048.source?.loop,offset:music048.stats.cursor};paused=true;music048.update();}
    if(firstEnding&&m[0x106]===110){paused=false;const before=JSON.stringify(nes.toJSON());music048.update();readonly=readonly&&before===JSON.stringify(nes.toJSON());firstClosing={frame,playing:music048.stats.playing&&music048.playingKey==='failure',loop:music048.source?.loop};paused=true;music048.update();break;}
   }
   skipPresentation048=false;nes.opts.onAudioSample=callback;
   return {rows,naturalEnding:{firstEnding,firstClosing,readOnly:readonly},passed:rows.every(x=>x.passed)&&firstEnding?.playing&&!firstEnding?.loop&&firstEnding.offset<.05&&firstClosing?.playing&&!firstClosing?.loop&&readonly,fixture:true,fullCampaignClear:false,cueCacheSize:music048.cueBuffers.size};
  })()`);
  report.checks.specialCues=report.specials.passed&&report.specials.cueCacheSize<=3;
 }
 report.passed=Object.values(report.checks).every(Boolean);
 fs.writeFileSync(path.join(Q,mode+'-report.json'),JSON.stringify(report,null,2));
 if(!report.passed)throw Error('Music/UI check failed');
 }catch(e){fs.writeFileSync(path.join(Q,mode+'-error.txt'),e.stack||String(e));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
