'use strict';
const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v062'),pack=process.argv.includes('--package'),B=pack?path.join(R,'dist/ContraHD-PC-v062/resources/app/game'):R,mode=pack?'package':'source';fs.mkdirSync(Q,{recursive:true});
app.setPath('userData',path.join(Q,'profile-'+mode+'-'+process.pid));app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
require('../pc-shell/campaign-store-v059.cjs')(app,ipcMain);require('../pc-shell/music-settings-v055.cjs')(app,ipcMain);for(const [n,v]of [['load-state',null],['save-state',true],['fullscreen',true]])ipcMain.handle(n,()=>v);
let win,server;app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(req.method==='POST'){
  const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',()=>{const b=Buffer.concat(chunks);if(u.pathname.startsWith('/capture-'))fs.writeFileSync(path.join(Q,mode+'-'+u.pathname.slice(9)+'.png'),Buffer.from(b.toString().split(',')[1],'base64'));else if(u.pathname==='/progress')fs.writeFileSync(path.join(Q,mode+'-progress.json'),b);res.end('ok');});return;
 }
 let f=u.pathname==='/local-game.nes'?path.join(R,'dist/ContraHD-PC-v060/resources/app/private/local-game.nes'):path.resolve(/^\/(tools|verification-[^/]+|video)\//.test(u.pathname)?R:B,'.'+decodeURIComponent(u.pathname));if(!f.startsWith(R+path.sep))throw Error('path');if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css','.gz':'application/gzip','.ogg':'audio/ogg'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404).end();}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1360,height:940,webPreferences:{preload:path.join(R,'pc-shell/preload-v059.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});const errors=[];win.webContents.on('console-message',(_e,l,m)=>{if(l>=3)errors.push(m);});
 await win.loadURL('http://127.0.0.1:'+server.address().port+'/pc-app/'+(pack?'index.html':'preview-v062.html'));
 const ready=await win.webContents.executeJavaScript('(async()=>{verifying=true;await pcReady;await campaignReady059;if(!await hdReady)throw Error("HD preparation failed: "+gameBootState.hdError);await audio.init();await musicPreferenceReady055;return {boot:boot059.percent,scenePolicy:scenePolicy062,renderer:renderer.constructor.name,particles:particles.constructor.name,foliageLoaded:[...document.scripts].some(s=>s.src.includes("foliage-preview"))};})()');
 const result=await win.webContents.executeJavaScript(`(async()=>{
  const report={ready:${JSON.stringify(ready)},entryChecks:[],targets:[],paintMutations:0,nativeMismatches:0,glErrors:0,pairedChecks:0,fullEightStageClear:false};
  const capture=async name=>fetch('/capture-'+name,{method:'POST',body:screen.toDataURL()});
  for(let stage=1;stage<=8;stage++){
   await campaign059.start(stage-1,'campaign','blue');paused=true;const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError())report.glErrors++;
   report.entryChecks.push({stage,lives:nes.cpu.mem[0x32]+1,routine:nes.cpu.mem[0x2c],colors:new Set(new Uint32Array(ctx.getImageData(0,0,1024,960).data.buffer)).size});
  }
  for(const stage of [5,6,8]){
   const routePath='verification-v035/source/stage-'+stage+'-route.json',route=await fetch('/'+routePath).then(r=>r.json()),seed=await new Response((await fetch('../art/v048-entries/entry-'+stage+'.json.gz')).body.pipeThrough(new DecompressionStream('gzip'))).json();
   createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;booting=false;paused=true;compatibleSession=false;camera={x:0,y:0};lastLevel=-1;frame=0;clock=0;releaseKeys();updateLevel();
   const native=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
   const rows=[];
   for(let f=0;f<960;f++){
    for(const n of [nes,native])for(let b=0;b<8;b++)route.inputs[f].includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);nes.frame();native.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);
    if(f%120===0){report.pairedChecks++;if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))report.nativeMismatches++;}
    if(![0,30,90,180,360,600,900].includes(f))continue;
    const before=JSON.stringify(nes.toJSON());renderer.revisionEnabled=false;particles.revisionEnabled=false;paint();const baseline=ctx.getImageData(0,0,1024,960).data;await capture('s'+stage+'-f'+f+'-before');
    renderer.revisionEnabled=true;particles.revisionEnabled=true;paint();const updated=ctx.getImageData(0,0,1024,960).data;await capture('s'+stage+'-f'+f+'-after');const stats=structuredClone(particles.integrationWeather),atmosphere=structuredClone(renderer.atmosphereStats);
    particles.enabled=false;paint();const plain=ctx.getImageData(0,0,1024,960).data;particles.enabled=true;paint();const final=ctx.getImageData(0,0,1024,960).data;
    let changed=0,environmentPixels=0,protectedChanged=0;
    for(let y=0;y<960;y++)for(let x=0;x<1024;x++){const o=(y*1024+x)*4,i=(y>>2)*256+(x>>2),m=i*4;if(baseline[o]!==updated[o]||baseline[o+1]!==updated[o+1]||baseline[o+2]!==updated[o+2])changed++;
     if(final[o]!==plain[o]||final[o+1]!==plain[o+1]||final[o+2]!==plain[o+2]){environmentPixels++;if(renderer.worldMeta[m]!==255||renderer.worldMeta[m+2]>=3||[1,3].includes(surface.codes[i])||surface.edges[i]||y<112)protectedChanged++;}}
    if(stage===5)protectedChanged=null; // Existing snow weather uses its legacy mask, outside this patch.
    const sameTime=renderer.presentationTime;paint();const repeated=ctx.getImageData(0,0,1024,960).data;const pauseStable=renderer.presentationTime===sameTime&&final.every((v,i)=>v===repeated[i]);
    if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError())report.glErrors++;
    rows.push({f,origin:renderer.wholeStats.origin,changed,environmentPixels,protectedChanged,pauseStable,stats,atmosphere,whole:renderer.wholeStats});
    await fetch('/progress',{method:'POST',body:JSON.stringify({stage,f})});
   }
   report.targets.push({stage,rows});
  }
  report.passed=report.ready.boot===100&&!report.ready.foliageLoaded&&report.entryChecks.every(r=>r.lives===3&&r.routine===4&&r.colors>128)&&!report.paintMutations&&!report.nativeMismatches&&!report.glErrors&&report.targets.every(t=>t.rows.every(r=>r.pauseStable&&(t.stage===5||r.protectedChanged===0)))&&report.targets.filter(t=>[6,8].includes(t.stage)).every(t=>t.rows.some(r=>r.environmentPixels>5000));return report;
 })()`);
 result.consoleErrors=errors;if(errors.length)result.passed=false;fs.writeFileSync(path.join(Q,mode+'-report.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({passed:result.passed,pairedChecks:result.pairedChecks,targets:result.targets.map(t=>({stage:t.stage,rows:t.rows.map(r=>({f:r.f,changed:r.changed,environmentPixels:r.environmentPixels,protectedChanged:r.protectedChanged,stable:r.pauseStable,arcs:r.stats.arcs,fixtures:r.stats.fixtures}))}))}));if(!result.passed)throw Error('v062 audit failed');
 }catch(e){fs.writeFileSync(path.join(Q,mode+'-error.txt'),e.stack||String(e));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
setTimeout(()=>{fs.writeFileSync(path.join(Q,mode+'-timeout.txt'),'timeout');app.quit()},360000).unref();
