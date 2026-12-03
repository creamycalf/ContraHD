'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),mobile=process.env.TEST_MOBILE==='1',fault=process.env.TEST_FAULT||'normal';
const base=path.join(root,mobile?'build-cache/mobile-v027-assets/www':'dist/ContraHD-PC-v029/resources/app/game');
const out=path.join(root,'verification-v029',`${mobile?'mobile':'pc'}-${fault}`);fs.mkdirSync(out,{recursive:true});
app.setPath('userData',path.join(root,'build-cache/v029-profile-'+(mobile?'m':'p')+'-'+fault));
const report={mobileEmulation:mobile,physicalAndroidTested:false,fault,checks:[],errors:[]};
const check=(value,name)=>{report.checks.push({name,passed:!!value});if(!value)throw Error(name)};
const pause=ms=>new Promise(r=>setTimeout(r,ms));let server,win;
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const pathname=new URL(req.url,'http://localhost').pathname;
  if(fault==='stage-one-missing'&&pathname.endsWith('/v028-stage-identity/stage-1-background.png')){res.writeHead(404);res.end();return;}
  if(fault==='depth-art-missing'&&pathname.endsWith('/v027-depth/environment-atlas.png')){res.writeHead(404);res.end();return;}
  if(fault==='depth-tree-missing'&&pathname.endsWith('/v027-depth/snow-conifer.png')){res.writeHead(404);res.end();return;}
  if((fault==='hd-fail'||fault==='hd-stall'||fault==='hd-early-fail')&&pathname.includes('block-pages.json')){if(fault==='hd-stall')return;res.writeHead(404);res.end();return;}
  if(fault==='core-fail'&&pathname==='/local-game.nes'){res.writeHead(404);res.end();return;}
  let file=pathname==='/local-game.nes'?path.join(root,'dist/ContraHD-PC-v029/resources/app/private/local-game.nes'):path.resolve(base,'.'+decodeURIComponent(pathname));
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.png':'image/png','.css':'text/css','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'});if(fault==='hd-early-fail'&&pathname.endsWith('/mobile.js'))setTimeout(()=>fs.createReadStream(file).pipe(res),1500);else fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:mobile?844:1360,height:mobile?390:1000,useContentSize:true,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 const js=s=>win.webContents.executeJavaScript(s,false);
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);
 win.webContents.debugger.attach('1.3');const cdp=(method,args)=>win.webContents.debugger.sendCommand(method,args);
 if(mobile){await cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});}
 for(let n=0;!await js('!!window.gameBootState');n++){if(n>100)throw Error('Scripts not loaded');await pause(100);}
 if(fault==='core-fail'){
  await js('window.pcReady.catch(()=>false)');
  check(await js("document.getElementById('new-game').disabled&&!document.getElementById('mobile-reload').hidden"),'missing core disables start and exposes reload');
  const text=await js("document.getElementById('mobile-start-status').textContent");report.coreFailureText=text;
  check(text.includes('local-game.nes')||text.includes('未找到'),'missing core clearly reported beside Start');
 }else{
  await js('window.pcReady');if(mobile)for(let n=0;!await js('!!window.mobileBoot.ready');n++){if(n>100)throw Error('Mobile boot timeout');await pause(50);}
  check(await js("!document.getElementById('new-game').disabled"),'core ready enables start independently of HD');
  if(['normal','depth-fail','depth-art-missing','depth-tree-missing','stage-one-missing'].includes(fault))check(await js('window.hdReady'),'HD resources complete');
  else if(fault==='hd-fail'||fault==='hd-stall'||fault==='hd-early-fail'){
   await js('window.hdReady');
   check(await js("!renderAssetsReady&&!!gameBootState.hdError&&!document.getElementById('new-game').disabled"),'HD failure keeps compatible start available');
   check(await js("document.getElementById('mobile-start-status').textContent.includes('block-pages.json')"),'HD failure reports the actual resource');
  }else if(fault==='audio-stall'){
   await js('window.hdReady');
   await js("(()=>{const probe=new AudioContext();const proto=Object.getPrototypeOf(probe.audioWorklet);proto.addModule=function(){return new Promise(()=>{})};probe.close();AudioContext.prototype.resume=function(){return new Promise(()=>{})};})()");
  }
  if(fault==='depth-fail')await js("renderer.distantScenery.prepare=()=>{throw Error('injected optional depth failure')};renderer.boundDepthStage=undefined;void 0");
  await js('verifying=true;void 0');
  const point=await js("(()=>{const r=document.getElementById('new-game').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
  if(mobile){await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,...point,radiusX:8,radiusY:8,force:1}]});await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else{await cdp('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});await cdp('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});}
  for(let n=0;!await js('started&&!booting');n++){if(n>200)throw Error('Start failed: '+await js("document.getElementById('loading').textContent"));await pause(100);}
  await js('paused=true;void 0');
  check(await js('nes.cpu.mem[0x32]===98&&nes.cpu.mem[0x2c]===4'),'real input starts native campaign with 99 total lives');
  if(fault==='depth-fail')check(await js("paint();!!renderer.depthError&&hdAvailable()"),'optional depth failure retains playable HD map');
  if(fault==='depth-art-missing')check(await js("paint();!!renderer.distantScenery.assetError&&!renderer.distantScenery.image&&hdAvailable()&&!renderer.depthError"),'missing optional environment image keeps original HD map and fallback scenery playable');
  if(fault==='depth-tree-missing')check(await js("!!renderer.distantScenery.image&&!renderer.distantScenery.treeImage&&!!renderer.distantScenery.treeError&&hdAvailable()"),'missing optional snow tree keeps existing HD trees and playable campaign');
  if(fault==='normal')check(await js("!!renderer.distantScenery.image&&renderer.distantScenery.image.naturalWidth===1536"),'cinematic environment atlas is loaded');
  if(fault==='normal')check(await js("!!renderer.distantScenery.treeImage&&renderer.distantScenery.treeCrop.h>1000"),'complete alpha snow conifer is loaded');
  if(fault==='normal')check(await js("(()=>{paused=true;paint();const before=JSON.stringify(nes.toJSON());const input=document.getElementById('depth');input.checked=false;input.dispatchEvent(new Event('change'));paint();const off=renderer.depthEnabled===false;input.checked=true;input.dispatchEvent(new Event('change'));paint();return off&&renderer.depthEnabled===true&&before===JSON.stringify(nes.toJSON())})()"),'depth menu switch works without changing native state');
  if(fault==='normal')check(await js("renderer.distantScenery.stageOneImage?.naturalWidth===1536&&renderer.distantScenery.stageOneImage?.naturalHeight===1024&&renderer.distantScenery.hasEnvironment(1)"),'stage-specific first-level background really loaded');
  if(fault==='stage-one-missing')check(await js("paint();!renderer.distantScenery.stageOneImage&&!!renderer.distantScenery.stageOneError&&!renderer.distantScenery.hasEnvironment(1)&&hdAvailable()&&!renderer.depthError"),'missing first-level artwork uses existing HD fallback and does not block Start');
  if(fault.startsWith('hd-')){
   check(await js('compatibleSession&&!hdAvailable()'),'failed HD uses the entire original presentation consistently');
   check(await js('nes.ppu.hdEntitySet().size===0&&nes.ppu.hdSpriteIndices().size===0'),'compatible mode keeps original actors and HUD visible');
  }
  if(fault==='audio-stall')check(await js("audio.backend==='script-processor'"),'audio timeout uses fallback without blocking start');
  check(await js("(()=>{const before=frame;tick();return frame===before+1})()"),'game advances after startup');
  await js('save();void 0');await pause(100);await js('load()');await js('paused=true;void 0');
  check(await js('started&&nes.cpu.mem[0x32]===98'),'save/load preserves remaining lives');
 }
 await pause(100);fs.writeFileSync(path.join(out,'screen.png'),(await win.webContents.capturePage()).toPNG());
 report.passed=true;
}catch(e){report.passed=false;report.failure=e.stack||String(e);process.exitCode=1;}finally{
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));win?.destroy();server?.closeAllConnections();server?.close();app.quit();
}});
setTimeout(()=>{report.failure='Timeout';fs.writeFileSync(path.join(out,'timeout.json'),JSON.stringify(report));app.quit();},180000).unref();
