'use strict';
const {app,BrowserWindow}=require('electron');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),assets=path.join(root,'build-cache/mobile-v032-assets/www'),tag=process.env.MOBILE_TEST_TAG||'browser',out=path.join(root,'verification-v032-mobile',tag);
fs.mkdirSync(out,{recursive:true});
app.setPath('userData',path.join(root,'build-cache/mobile-'+tag+'-test-profile'));
// Enforce normal autoplay policy; use actual touch to start.
let server,win;const report={platform:'Chromium mobile viewport / real CDP touch events; not an Android device',cases:[],errors:[]};
const check=(ok,name,details)=>{report.cases.push({name,passed:!!ok,...details});fs.writeFileSync(path.join(out,'partial.json'),JSON.stringify(report,null,2));if(!ok)throw Error(name)};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  if(process.env.MOBILE_ASSET_FAULT&&req.url.includes('block-pages.json')){return;}
  if(process.env.MOBILE_BOOT_FAULT&&req.url.includes('vendor/jsnes.js')){res.writeHead(404);res.end();return;}
  let filename=path.resolve(assets,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!filename.startsWith(assets+path.sep))throw Error('Path');
  if(fs.statSync(filename).isDirectory())filename=path.join(filename,'index.html');
  res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'}[path.extname(filename)]||'application/octet-stream'});if(process.env.MOBILE_DECODE_FAULT&&filename.endsWith('mobile-compat.js')){res.end(fs.readFileSync(filename,'utf8')+';HTMLImageElement.prototype.decode=function(){return new Promise(function(){})};');return;}fs.createReadStream(filename).pipe(res);
 }catch{res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:844,height:390,useContentSize:true,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 win.webContents.on('console-message',(_e,level,message)=>{if(level>=3){report.errors.push(message);fs.appendFileSync(path.join(out,'console-errors.txt'),message+'\n')}});
 const js=source=>win.webContents.executeJavaScript(source,false);
 const url=`http://127.0.0.1:${server.address().port}/pc-app/`;
 await win.loadURL(url);fs.writeFileSync(path.join(out,'progress.txt'),'Page loaded');
 win.webContents.debugger.attach('1.3');
 const cdp=(name,args)=>win.webContents.debugger.sendCommand(name,args);
 await cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:1,mobile:true});
 await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 fs.writeFileSync(path.join(out,'progress.txt'),'Mobile emulation configured');
 if(process.env.MOBILE_ASSET_FAULT){for(let n=0;!(await js('!!window.mobileBoot?.failed'));n++){if(n>300)throw Error('Resource timeout was not reported');await pause(100);}const text=await js("document.getElementById('mobile-start-status').textContent");check(text.includes('block-pages.json')&&text.includes('\u8d85\u65f6'),'stalled asset reports file and timeout beside Start',{text});report.passed=true;return;}
 if(process.env.MOBILE_BOOT_FAULT){for(let n=0;!(await js('!!window.mobileBoot?.failed'));n++){if(n>100)throw Error('Expected load failure was not reported');await pause(100);}const text=await js("document.getElementById('loading').textContent");check(text.includes('jsnes.js')&&await js("document.getElementById('new-game').disabled&&!document.getElementById('mobile-reload').hidden"),'missing script produces visible failure and reload button',{text});report.passed=true;return;}

 for(let n=0;!(await js('!!window.mobileBoot?.ready'));n++){if(n>300)throw Error('Mobile boot not ready');if(await js('!!window.mobileBoot?.failed'))throw Error(await js("document.getElementById('loading').textContent"));await pause(100);}await js('window.pcReady');await js('window.hdReady');await js('verifying=true;void 0');fs.writeFileSync(path.join(out,'progress.txt'),'Game ready');
 report.bootState=await js("({...gameBootState,renderAssetsReady,compatibleSession,startLabel:document.getElementById('new-game').textContent,status:document.getElementById('mobile-start-status').textContent})");
 check(report.bootState.hdReady&&report.bootState.renderAssetsReady,'entire HD pipeline completed, not merely parent renderer');
 check(await js("!document.getElementById('new-game').disabled"),'mobile menu ready');check(await js("(()=>{const r=document.getElementById('mobile-start-status').getBoundingClientRect();return r.top>=0&&r.bottom<innerHeight})()"),'startup message visible beside Start');
 await pause(100);fs.writeFileSync(path.join(out,'menu-844x390.png'),(await win.webContents.capturePage()).toPNG());
 fs.writeFileSync(path.join(out,'progress.txt'),'Starting campaign via real touch');
 if(process.env.MOBILE_AUDIO_FAULT){await js("(()=>{const probe=new AudioContext();const proto=Object.getPrototypeOf(probe.audioWorklet);proto.addModule=function(){return new Promise(()=>{})};probe.close();AudioContext.prototype.resume=function(){return new Promise(()=>{})};})()");}
 const startButton=await js("(()=>{const r=document.getElementById('new-game').getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}})()");
 await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:startButton.x,y:startButton.y,radiusX:8,radiusY:8,force:1}]});await cdp('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
 for(let n=0;!(await js('started&&!booting'));n++){if(n>200)throw Error('Real touch start timed out: '+await js("document.getElementById('loading').textContent"));await pause(100);}
 await js('paused=true;void 0');fs.writeFileSync(path.join(out,'progress.txt'),'Campaign ready');
 check(await js("nes.cpu.mem[0x32]===98&&document.getElementById('lives-count').textContent==='99'"),'campaign starts with 99 total lives');
 check(await js('renderer.ready&&actors.ready&&presentation.ready&&!!renderer.gl'),'HD renderer / actors / presentation ready');
 if(process.env.MOBILE_AUDIO_FAULT)check(await js("audio.backend==='script-processor'&&audio.workletError==='AudioWorklet timeout'"),'campaign starts with audio module and resume both stalled');
 const layout=await js("(()=>{const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};return{screen:box('#screen'),pad:box('.touch-pad'),actions:box('.touch-actions'),viewport:{w:innerWidth,h:innerHeight}}})()");
 check(layout.pad.right<=layout.screen.x&&layout.actions.x>=layout.screen.right,'touch controls do not cover the game at 844x390',{layout});
 const point=(id,x,y)=>({id,x,y,radiusX:8,radiusY:8,force:1});
 const touch=(type,touchPoints)=>cdp('Input.dispatchTouchEvent',{type,touchPoints});
 const center=r=>({x:r.x+r.w/2,y:r.y+r.h/2});
 const pc=center(layout.pad);
 await js('paused=false;void 0');
 const directions=[['right',1,0,['ArrowRight']],['down-right',1,1,['ArrowDown','ArrowRight']],['down',0,1,['ArrowDown']],['down-left',-1,1,['ArrowDown','ArrowLeft']],['left',-1,0,['ArrowLeft']],['up-left',-1,-1,['ArrowLeft','ArrowUp']],['up',0,-1,['ArrowUp']],['up-right',1,-1,['ArrowRight','ArrowUp']]];
 for(const [name,x,y,expected] of directions){
  await touch('touchStart',[point(1,pc.x+x*43,pc.y+y*43)]);
  const held=await js('Array.from(keys).sort()');check(JSON.stringify(held)===JSON.stringify(expected.sort()),'touch direction '+name,{held});
  await touch('touchEnd',[]);check(await js('keys.size===0'),'release '+name);
 }
 const buttons=await js("Array.from(document.querySelectorAll('.touch-action')).map(b=>{const r=b.getBoundingClientRect();return{key:b.dataset.key,x:r.x+r.width/2,y:r.y+r.height/2}})");
 const fire=buttons.find(b=>b.key==='KeyZ'),jump=buttons.find(b=>b.key==='KeyX');
 const multi=[point(1,pc.x+43,pc.y),point(2,fire.x,fire.y),point(3,jump.x,jump.y)];
 await touch('touchStart',multi);
 check(await js("['ArrowRight','KeyZ','KeyX'].every(k=>keys.has(k))&&[pad.BUTTON_RIGHT,pad.BUTTON_B,pad.BUTTON_A].every(b=>nes.controllers[1].state[b]===0x41)"),'three-finger movement + shooting + jumping');
 await touch('touchMove',[point(1,pc.x,pc.y-43),multi[1],multi[2]]);
 check(await js("keys.has('ArrowUp')&&!keys.has('ArrowRight')&&keys.has('KeyZ')&&keys.has('KeyX')"),'drag direction preserves fire and jump');
 await touch('touchCancel',[]);check(await js('keys.size===0'),'touch cancel releases every button');
 await touch('touchStart',multi);await js('menu(true)');
 check(await js("paused&&keys.size===0&&document.getElementById('mobile-controls').hidden"),'opening menu releases held touch input');await touch('touchEnd',[]);
 await js('menu(false)');await touch('touchStart',multi);await js('mobilePause()');
 check(await js('paused&&keys.size===0'),'background pause releases touch input');await touch('touchEnd',[]);
 await js('save()');check(await js("!!localStorage.getItem('contra-hd-save')"),'mobile save stored locally');
 await win.loadURL(url);for(let n=0;!(await js('!!window.mobileBoot?.ready'));n++){if(n>300)throw Error('Reload boot timeout');await pause(100);}await js('window.pcReady');await js('window.hdReady');await js('verifying=true;void 0');await js('load()');await js('paused=true;void 0');
 check(await js('started&&nes.cpu.mem[0x32]===98'),'save survives page reload and preserves 99 lives');
 check(await js("gameBootState.hdReady&&renderAssetsReady&&hdAvailable()&&document.getElementById('new-game').textContent==='开始战役'&&document.getElementById('menu').hidden&&!document.getElementById('mobile-controls').hidden"),'reload restores HD session and ready UI without stale compatibility menu');
 await js('paint();void 0');await js('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');await pause(150);fs.writeFileSync(path.join(out,'game-844x390.png'),(await win.webContents.capturePage()).toPNG());
 for(const [w,h] of [[640,360],[390,844]]){
  await cdp('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});await pause(150);
  const visible=await js("(()=>{const p=document.querySelector('.touch-pad').getBoundingClientRect(),a=document.querySelector('.touch-actions').getBoundingClientRect(),s=screen.getBoundingClientRect();return{p:{x:p.x,y:p.y,right:p.right,bottom:p.bottom},a:{x:a.x,y:a.y,right:a.right,bottom:a.bottom},s:{x:s.x,y:s.y,right:s.right,bottom:s.bottom},w:innerWidth,h:innerHeight}})()");
  check(visible.p.x>=0&&visible.p.bottom<=h&&visible.a.right<=w&&visible.a.bottom<=h&&visible.s.x>=0&&visible.s.right<=w,'controls and canvas fit '+w+'x'+h,{layout:visible});
  fs.writeFileSync(path.join(out,'game-'+w+'x'+h+'.png'),(await win.webContents.capturePage()).toPNG());
 }
 check(report.errors.length===0,'no browser errors',{errors:report.errors});report.passed=true;
}catch(error){report.passed=false;report.failure=error.stack||String(error);process.exitCode=1;}finally{
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));win?.destroy();server?.close();app.quit();
}});
setTimeout(()=>{report.failure='Timed out';fs.writeFileSync(path.join(out,'timeout.json'),JSON.stringify(report));app.quit()},300000).unref();
