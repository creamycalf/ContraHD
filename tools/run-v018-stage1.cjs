'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),out=path.join(root,'verification-v018');fs.mkdirSync(out,{recursive:true});
app.setPath('userData',path.join(root,'build-cache/v018-profile-'+(process.argv.includes('--campaign')?'campaign':process.argv.includes('--transitions')?'transitions':process.argv.includes('--continuity')?'continuity':process.argv.includes('--presentation')?'presentation':process.argv.includes('--weapons')?'weapons':process.argv.includes('--weapon-extra')?'extra':'stage')));let win,server;app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{let file;try{const url=new URL(req.url,'http://localhost');if(req.method==='POST'&&/^\/v013-(capture|data)\/[a-z0-9-]+$/.test(url.pathname)){let body='';req.on('data',c=>body+=c);req.on('end',()=>{const name=path.basename(url.pathname),capture=url.pathname.includes('capture');fs.writeFileSync(path.join(out,name+(capture?'.png':'.json')),capture?Buffer.from(body.split(',')[1],'base64'):body);res.end('ok')});return;}file=url.pathname==='/local-game.nes'?path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(root,'.'+decodeURIComponent(url.pathname));if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.svg':'image/svg+xml','.css':'text/css'}[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res)}catch{res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1360,height:1000,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 win.webContents.on('console-message',(_e,level,message)=>{if(level>=3)fs.appendFileSync(path.join(out,'console-errors.txt'),message+'\n')});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);await win.webContents.executeJavaScript('window.pcReady');
 if(process.argv.includes('--transitions')){
 await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v018-transitions.js'),'utf8')+';void 0;');await win.webContents.executeJavaScript("window.v013Capture=async(name,png)=>{await fetch('/v013-capture/'+name,{method:'POST',body:png})};void 0;");const result=await win.webContents.executeJavaScript('window.runWholeTransitionVerification()');fs.writeFileSync(path.join(out,'transitions-report.json'),JSON.stringify(result,null,2));
 }else if(process.argv.includes('--campaign')){
 await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v018-campaign.js'),'utf8')+';void 0;');await win.webContents.executeJavaScript("window.v013Capture=async(name,png)=>{await fetch('/v013-capture/'+name,{method:'POST',body:png})};void 0;");const result=await win.webContents.executeJavaScript('window.runWholeCampaignVerification()');fs.writeFileSync(path.join(out,'campaign-report.json'),JSON.stringify(result,null,2));
 }else if(process.argv.includes('--scene')){
  for(const [name,file]of [['boss','verification-v013/source/replay-4800.json'],['opening','tools/fixtures-v006/run.json'],['wall','tools/fixtures-v006/turret.json']]){
   const data=await win.webContents.executeJavaScript(`(async()=>{verifying=true;paused=true;await audio.init();createCore();ContraJP.restoreState(nes,await fetch('/${file}').then(r=>r.json()));started=true;lastLevel=-1;updateLevel();actors.reset();releaseKeys();clock=0;tick();return {png:screen.toDataURL(),blocks:renderer.blocksDrawn,recipes:[...renderer.stageAtlases[0].recipes.values()].flat().map(r=>({slot:r.slot,id:r.id,config:r.config,page:r.page,legacy:r.legacy,kind:r.kind})),scroll:camera,semantic:Array.from(renderer.semantic),meta:Array.from(renderer.meta),native:Array.from(nes.ppu.buffer)}})()`);
   fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data.png.split(',')[1],'base64'));delete data.png;fs.writeFileSync(path.join(out,name+'-scene.json'),JSON.stringify(data));
   const base=await win.webContents.executeJavaScript('renderer.captureBase().toDataURL()');fs.writeFileSync(path.join(out,name+'-base.png'),Buffer.from(base.split(',')[1],'base64'));
  }
 }else if(process.argv.includes('--baseline')||process.argv.includes('--map-preview')){
  for(const [name,folder] of [['run','v006'],['water','v006'],['turret','v006']]){
   const data=await win.webContents.executeJavaScript(`(async()=>{verifying=true;paused=true;createCore();ContraJP.restoreState(nes,await fetch('/tools/fixtures-${folder}/${name}.json').then(r=>r.json()));started=true;lastLevel=-1;updateLevel();actors.reset();releaseKeys();tick();return {png:screen.toDataURL(),hdPixels:renderer.hdPixels,blocks:renderer.blocksDrawn,actors:actors.enemiesDrawn,columns:[220,224,228,230,232,236,240,244,248].map(x=>({x,rows:[80,84,92,100,108].map(y=>({y,sem:[...renderer.semantic.slice((y*256+x)*4,(y*256+x)*4+4)],meta:[...renderer.meta.slice((y*256+x)*4,(y*256+x)*4+4)],owner:nes.ppu.entityOwners[nes.ppu.pixrendered[y*256+x]&255]}))}))}})()`);
   const prefix=process.argv.includes('--baseline')?'baseline-':'map-preview-';fs.writeFileSync(path.join(out,prefix+name+'.png'),Buffer.from(data.png.split(',')[1],'base64'));delete data.png;fs.writeFileSync(path.join(out,prefix+name+'.json'),JSON.stringify(data));
  }
 }else if(process.argv.includes('--weapons')||process.argv.includes('--weapon-extra')){
  await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v013-weapons.js'),'utf8')+';void 0;');await win.webContents.executeJavaScript(`window.v013Capture=async(name,png)=>{await fetch('/v013-capture/'+name,{method:'POST',body:png})};void 0;`);
  if(process.argv.includes('--weapon-extra')){const down=await win.webContents.executeJavaScript('window.runWeaponProbes({downOnly:true})'),rapid=await win.webContents.executeJavaScript('window.runWeaponProbes({rapidOnly:true})');fs.writeFileSync(path.join(out,'weapon-extra-report.json'),JSON.stringify({down,rapid,passed:down.passed&&rapid.passed,frames:down.frames+rapid.frames},null,2))}
  else{const result=await win.webContents.executeJavaScript('window.runWeaponProbes()');fs.writeFileSync(path.join(out,'weapon-report.json'),JSON.stringify(result,null,2));}
 }else if(process.argv.includes('--continuity')){
  await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v016-continuity.js'),'utf8')+';void 0;');
  await win.webContents.executeJavaScript(`window.v015Capture=async(name,png)=>{await fetch('/v013-capture/'+name,{method:'POST',body:png})};void 0;`);
  const result=await win.webContents.executeJavaScript('window.runContinuityVerification()');fs.writeFileSync(path.join(out,'continuity-report.json'),JSON.stringify(result,null,2));
 }else if(process.argv.includes('--presentation')){
  await win.webContents.executeJavaScript(fs.readFileSync(path.join(__dirname,'qa-v014-presentation.js'),'utf8')+';void 0;');
  await win.webContents.executeJavaScript(`window.v014Capture=async(name,png)=>{await fetch('/v013-capture/'+name,{method:'POST',body:png})};void 0;`);
  const result=await win.webContents.executeJavaScript('window.runPresentationVerification()');fs.writeFileSync(path.join(out,'presentation-report.json'),JSON.stringify(result,null,2));
 }else{
  await win.webContents.executeJavaScript(fs.readFileSync(path.join(root,'pc-app/qa-stage1-v013.js'),'utf8')+';void 0;');
  await win.webContents.executeJavaScript(`window.v013Capture=async(name,png)=>{await fetch('/v013-capture/'+name,{method:'POST',body:png})};void 0;`);
  const target=process.argv.includes('--targeted');const result=await win.webContents.executeJavaScript('window.runStage1Verification('+JSON.stringify({targetOnly:target})+')');fs.writeFileSync(path.join(out,target?'targeted-report.json':'stage1-report.json'),JSON.stringify(result,null,2));
 }
}catch(e){fs.writeFileSync(path.join(out,'error.txt'),e.stack||String(e));process.exitCode=1}finally{win?.destroy();server?.close();app.quit()}});
setTimeout(()=>{fs.writeFileSync(path.join(out,'timeout.txt'),'Timeout');app.quit()},600000).unref();
