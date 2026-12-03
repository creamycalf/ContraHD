'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v056/original-reference');fs.mkdirSync(Q,{recursive:true});
app.setPath('userData',path.join(R,'build-cache','music056-original-'+process.pid));let server,win;
function writeWav(dest,raw,sr){const h=Buffer.alloc(44);h.write('RIFF',0);h.writeUInt32LE(raw.length+36,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(3,20);h.writeUInt16LE(2,22);h.writeUInt32LE(sr,24);h.writeUInt32LE(sr*8,28);h.writeUInt16LE(8,32);h.writeUInt16LE(32,34);h.write('data',36);h.writeUInt32LE(raw.length,40);fs.writeFileSync(dest,Buffer.concat([h,raw]));}
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');
  if(req.method==='POST'&&/^\/native-stage-[2-8]$/.test(u.pathname)){
   const chunks=[];req.on('data',x=>chunks.push(x));req.on('end',()=>{writeWav(path.join(Q,u.pathname.slice(1)+'.wav'),Buffer.concat(chunks),Number(u.searchParams.get('sr')));res.end('ok')});return;
  }
  const f=u.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(R,'.'+decodeURIComponent(u.pathname));
  if(u.pathname!=='/local-game.nes'&&!f.startsWith(R+path.sep))throw Error('path');res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});res.end(fs.readFileSync(f));
 }catch{res.writeHead(404).end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 await win.loadURL('http://127.0.0.1:'+server.address().port+'/pc-app/preview-v055.html');
 const result=await win.webContents.executeJavaScript(`(async()=>{
 await pcReady;await hdReady;verifying=true;paused=true;window.transitionFastForwardEnabled=false;music048.mode='original';music048.original();const rows=[];
 const manifest=await fetch('../art/v055-music/manifest.json').then(r=>r.json());
 await audio.init();
 for(let stage=1;stage<8;stage++){
  // Reproduce the transcription's fresh native boot. A settled entry cache
  // can retain a spawn SFX in the APU, masking one voice in a frozen fixture.
  const entryFrame=manifest.tracks[stage].sourceEntryNativeFrame;
  paused=true;booting=true;skipPresentation048=true;createCore(stage);
  for(let f=0;f<entryFrame+1;f++){
   if(f%120===90&&f<635)nes.buttonDown(1,pad.BUTTON_START);
   if(f%120===94||f===635)nes.buttonUp(1,pad.BUTTON_START);
   nes.frame();
  }
  nes.buttonUp(1,pad.BUTTON_START);booting=false;
  if(nes.cpu.mem[0x30]!==stage||nes.cpu.mem[0x18]!==5)throw Error('Native score boot mismatch');
  const m=nes.cpu.mem,low=Array.from(m.slice(0x20,0x100)),high=Array.from(m.slice(0x300,0x800));
  const samples=[],pitches=[];const callback=nes.opts.onAudioSample;nes.opts.onAudioSample=(l,r)=>samples.push(l,r);skipPresentation048=true;
  const count=Math.ceil((manifest.tracks[stage].loopStart+12)*60);
  for(let f=0;f<count;f++){
   for(let i=0;i<low.length;i++)m[0x20+i]=low[i];for(let i=0;i<high.length;i++)m[0x300+i]=high[i];
   m[0x10a]=m[0x10b]=m[0x104]=m[0x105]=0;nes.frame();
   if(f<180)pitches.push([nes.papu.square1,nes.papu.square2].map(s=>s.isEnabled&&s.lengthCounter&&s.masterVolume&&s.progTimerMax>7?s.progTimerMax:0).concat(nes.papu.triangle.sampleCondition?nes.papu.triangle.progTimerMax:0));
  }
  skipPresentation048=false;nes.opts.onAudioSample=callback;
  const rate=nes.opts.sampleRate;await fetch('/native-stage-'+(stage+1)+'?sr='+rate,{method:'POST',body:new Float32Array(samples)});
  rows.push({stage:stage+1,sampleRate:rate,samples:samples.length/2,nativeFrames:count,nativeEntryFrame:entryFrame,sourceScoreOffsetFrames:0,freshNativeBoot:true,pitchTrace:pitches,originalAPU:true,isolatedMusicGenerationFixture:true});
 }
 return {rows,gameplayModified:false,passed:rows.length===7};
})()`);
 fs.writeFileSync(path.join(Q,'report.json'),JSON.stringify(result,null,2));
 }catch(e){fs.writeFileSync(path.join(Q,'error.txt'),e.stack||String(e));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
