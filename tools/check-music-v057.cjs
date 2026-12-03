'use strict';
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v057');
const mode=process.argv.find(x=>x.startsWith('--mode='))?.slice(7)||'source';
const root=mode==='package'?path.join(R,'dist/ContraHD-PC-v057/resources/app/game'):R;
app.setPath('userData',path.join(R,'build-cache','music057-'+mode+'-'+process.pid));
fs.mkdirSync(Q,{recursive:true});let server,win;
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const url=new URL(req.url,'http://localhost');
  if(mode==='fallback'&&url.pathname.startsWith('/art/v057-music/')){res.writeHead(404).end();return;}
  const file=url.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(url.pathname!=='/local-game.nes'&&!file.startsWith(root+path.sep))throw Error('path');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.ogg':'audio/ogg'}[path.extname(file)]||'application/octet-stream'});res.end(fs.readFileSync(file));
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1360,height:1060,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 const errors=[];win.webContents.on('console-message',(_e,l,m)=>{if(l>=3)errors.push(m)});
 await win.loadURL('http://127.0.0.1:'+server.address().port+'/pc-app/'+(mode==='package'?'index.html':'preview-v057.html'));
 await win.webContents.executeJavaScript('(async()=>{await pcReady;if(!await hdReady)throw Error("HD startup: "+JSON.stringify(gameBootState));return true})()');
 const ui=await require('./ui-modern-v057.cjs')(win,'ui');
 const report={mode,ui,tracks:[],checks:{},consoleErrors:errors};
 report.checks.gameStarted=ui.passed;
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
 }
 report.passed=Object.values(report.checks).every(Boolean);
 fs.writeFileSync(path.join(Q,mode+'-report.json'),JSON.stringify(report,null,2));
 if(!report.passed)throw Error('Music/UI check failed');
 }catch(e){fs.writeFileSync(path.join(Q,mode+'-error.txt'),e.stack||String(e));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
