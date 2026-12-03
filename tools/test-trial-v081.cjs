const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),http=require('http');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v081');fs.mkdirSync(Q,{recursive:true});
app.on('window-all-closed',()=>{});
app.setPath('userData',path.join(Q,'isolated-profile-'+Date.now()));
const report={checks:[],errors:[],scope:'Chromium actual input + packaged resources; no physical device or eight-stage clear claim'};
const delay=t=>new Promise(r=>setTimeout(r,t));let win,server;
function check(value,name){report.checks.push({name,passed:!!value});if(!value)throw Error(name);}
app.whenReady().then(async()=>{try{
 for(const mobile of [false,true]){
  const root=path.join(R,mobile?'build-cache/mobile-v081-assets/www':'dist/ContraHD-PC-v081-Trial/resources/app/game');
  server=http.createServer((req,res)=>{try{let p=new URL(req.url,'http://localhost').pathname;const file=p==='/local-game.nes'&&!mobile?path.join(R,'private/local-game.nes'):path.resolve(root,'.'+decodeURIComponent(p.endsWith('/')?p+'index.html':p));if(!file.startsWith(root+path.sep)&&file!==path.join(R,'private/local-game.nes'))throw Error('path');res.writeHead(200,{'Content-Type':{'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.json':'application/json','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ogg':'audio/ogg','.m4a':'audio/mp4','.gz':'application/gzip'}[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end();}});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1360,height:900,webPreferences:{sandbox:true,backgroundThrottling:false,offscreen:true}});
  win.webContents.on('console-message',(_e,l,m)=>{if(l>=3)report.errors.push(m)});const js=s=>win.webContents.executeJavaScript(s),cdp=(n,p)=>win.webContents.debugger.sendCommand(n,p);
  await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);win.webContents.debugger.attach('1.3');
  const wait=async s=>{for(let n=0;!await js(s);n++){if(n%50===0){fs.writeFileSync(path.join(Q,'progress.json'),JSON.stringify(await js('({front:document.body.dataset.front,boot:window.gameBootState,detail:document.getElementById("boot-detail")?.textContent,interface:!!window.interface077,campaign:window.campaign059?.ready,bootHidden:document.getElementById("boot-screen")?.hidden})'),null,2));fs.writeFileSync(path.join(Q,'progress.png'),(await win.webContents.capturePage()).toPNG());}if(n>600)throw Error('Timeout '+s);await delay(100);}};
  await wait('!!window.interface077&&campaign059.ready&&renderAssetsReady&&document.getElementById("boot-screen").hidden');await js('verifying=true;void 0');
  const click=async id=>{await js(`document.getElementById('${id}').click();void 0`);await delay(100);};
  await click('new-game');await click('launch-run');await wait('started&&!booting&&!paused');
  check(await js('campaign059.profile.run.remaining==='+(mobile?3:99)),(mobile?'mobile':'PC')+' inherited starting lives');
  for(const [width,height]of mobile?[[844,390],[640,360],[390,844]]:[[1360,900],[1920,1080],[900,650]]){
   await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile});await delay(150);
   check(await js(`(()=>{const r=screen.getBoundingClientRect();return r.x===0&&r.y===0&&Math.abs(r.width-${width})<2&&Math.abs(r.height-${height})<2&&getComputedStyle(screen).objectFit==='fill'})()`),'canvas fills '+(mobile?'mobile ':'PC ')+width+'x'+height);
   if(mobile)check(await js(`(()=>{return [...document.querySelectorAll('.touch-pad,.touch-actions')].every(e=>{const r=e.getBoundingClientRect();return r.x>=0&&r.right<=${width}&&r.y>=0&&r.bottom<=${height}})})()`),'touch controls fit '+width+'x'+height);
  }
  await cdp('Emulation.setDeviceMetricsOverride',{width:mobile?844:1360,height:mobile?390:900,deviceScaleFactor:1,mobile});await delay(300);
  if(mobile){await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});const points=await js(`(()=>{const p=document.querySelector('.touch-pad').getBoundingClientRect();return [{x:p.x+p.width/2+40,y:p.y+p.height/2},...['fire','jump'].map(a=>{const r=document.querySelector('.touch-action[data-action='+a+']').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})]})()`);await cdp('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:points.map((p,i)=>({...p,id:i+1}))});check(await js('[pad.BUTTON_RIGHT,pad.BUTTON_B,pad.BUTTON_A].every(b=>nes.controllers[1].state[b]===0x41)'),'mobile 3-finger move/fire/jump');await cdp('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});}
  await click('menu-button');check(await js('paused&&!document.getElementById("pause-menu").hidden&&document.getElementById("menu").hidden&&keys.size===0'),'dedicated pause panel and release');
  check(await js('!!window.widePlay081&&document.getElementById("wide-screen").width>=1024'),'wide presentation active');const state=await js('JSON.stringify(nes.toJSON())');await delay(350);check(state===await js('JSON.stringify(nes.toJSON())'),'native state frozen while paused');
  fs.writeFileSync(path.join(Q,mobile?'pause-mobile.png':'pause-pc.png'),(await win.webContents.capturePage()).toPNG());
  await click('pause-settings');check(await js('paused&&document.body.dataset.front==="settings"'),'settings remains paused');
  await js('document.getElementById("display-fit").value="original";document.getElementById("display-fit").dispatchEvent(new Event("change"));void 0');check(await js('getComputedStyle(screen).objectFit==="contain"'),'original ratio option');
  await js('document.getElementById("display-fit").value="wide";document.getElementById("display-fit").dispatchEvent(new Event("change"));void 0');
  await click('settings-back');check(await js('paused&&!document.getElementById("pause-menu").hidden'),'settings back to pause');
  await click('pause-save');check(await js('document.getElementById("pause-status").textContent==="进度已保存"'),'explicit save');
  await click('pause-resume');check(await js('!paused&&document.body.dataset.front==="game"'),'resume in place');await delay(150);check(state!==await js('JSON.stringify(nes.toJSON())'),'native frames advance after resume');
  win.webContents.sendInputEvent({type:'keyDown',keyCode:'Return'});win.webContents.sendInputEvent({type:'keyUp',keyCode:'Return'});await delay(100);check(await js('paused&&!document.getElementById("pause-menu").hidden'),'Enter pauses shell');
  if(mobile){await js('mobilePause();void 0');check(await js('paused&&document.getElementById("mobile-controls").hidden'),'background pause hides touch');await js('mobileBack();void 0');check(await js('!paused'),'system back resumes pause');await click('menu-button');}
  await click('pause-home');check(await js('!started&&document.body.dataset.front==="title"&&document.getElementById("pause-menu").hidden'),'save and return home');
  await click('resume');await wait('started&&!booting&&!paused');check(await js('campaign059.profile.run.remaining>0'),'saved campaign continues');
  await click('menu-button');
  // Credits presentation fixture: isolated fake line selector, no native state mutation.
  const names=await js(`(()=>{const ctx=document.createElement('canvas').getContext('2d'),out=[];for(let n=0;n<5;n++){ending048.credits(ctx,{cpu:{mem:{0x42:n*16}}});out.push(...ending048.last.roles.map(r=>r[1]));}return out})()`);
  check(names.filter(n=>n.includes('魔杰')).every(n=>n.includes('魔杰【大的魔杰座】')),'all five credits cards renamed');
  check(await js('document.querySelector("#menu .small").textContent.includes("魔杰【大的魔杰座】")'),'menu signature renamed');
  await js('(()=>{const c=document.createElement("canvas");c.width=1024;c.height=960;ending048.credits(c.getContext("2d"),{cpu:{mem:{0x42:48}}});window.creditPreview077=c.toDataURL();})()');fs.writeFileSync(path.join(Q,mobile?'credits-mobile.png':'credits-pc.png'),Buffer.from((await js('creditPreview077')).split(',')[1],'base64'));
  win.destroy();win=null;await new Promise(r=>server.close(r));server=null;
 }
 check(report.errors.length===0,'no browser errors');report.passed=true;
 }catch(e){report.passed=false;report.failure=e.stack;if(win){report.debug=await win.webContents.executeJavaScript('({keys:[...keys],paused,booting,started,front:document.body.dataset.front,hidden:document.getElementById("mobile-controls")?.hidden,buttons:nes?.controllers[1].state,positions:[...document.querySelectorAll(".touch-pad,.touch-action")].map(e=>{const r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML.slice(0,200)}})})');fs.writeFileSync(path.join(Q,'failure.png'),(await win.webContents.capturePage()).toPNG());}process.exitCode=1;}finally{fs.writeFileSync(path.join(Q,'interface-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));win?.destroy();server?.close();app.quit();}});
setTimeout(()=>{report.failure='timeout';fs.writeFileSync(path.join(Q,'interface-report.json'),JSON.stringify(report));app.exit(1)},240000).unref();
