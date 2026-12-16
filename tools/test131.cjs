'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),http=require('http');
const baseline=process.argv.includes('--old');const R=path.resolve(__dirname,'..'),A=path.join(R,baseline?'build-cache/android130/www':'build-cache/android131/www'),Q=path.join(R,baseline?'verification-current/android131old':'verification-current/android131');fs.mkdirSync(Q,{recursive:true});
app.setPath('userData',path.join(R,'build-cache/android131-profile3'));
const report={platform:'Electron Chromium mobile emulation, CDP touch; NOT a physical Android/iOS device',cases:[],errors:[]};
let win,server;const delay=t=>new Promise(r=>setTimeout(r,t));
function check(ok,name,details){report.cases.push({name,passed:!!ok,details});fs.writeFileSync(path.join(Q,'partial.json'),JSON.stringify(report,null,2));if(!ok)throw Error(name);}
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{const f=path.resolve(A,'.'+new URL(req.url,'http://localhost').pathname);if(!f.startsWith(A+path.sep))throw Error('path');const file=fs.statSync(f).isDirectory()?path.join(f,'index.html'):f;res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.m4a':'audio/mp4','.gz':'application/gzip'}[path.extname(file)]||'application/octet-stream'});if(!baseline&&file.endsWith('index.html'))res.end(fs.readFileSync(file,'utf8').replace('<head>','<head><script>window.Sound131={tracks:[],frames:0,peak:0,play(...args){this.tracks.push(args)},samples(data){this.frames++;const b=atob(data);for(let i=1;i<b.length;i+=2)this.peak=Math.max(this.peak,Math.abs(b.charCodeAt(i)<<24>>24))},stop(){},status(){return \'mock\'}}</script>'));else fs.createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:true,width:844,height:390,webPreferences:{backgroundThrottling:false,sandbox:true,contextIsolation:true}});
 win.webContents.on('console-message',(_e,l,m)=>{if(l>=3){report.errors.push(m);fs.appendFileSync(path.join(Q,'errors.log'),m+'\n')}});const js=s=>win.webContents.executeJavaScript(s);const url=`http://127.0.0.1:${server.address().port}/pc-app/`;
 await win.loadURL(url);win.webContents.debugger.attach('1.3');const cdp=(n,a)=>win.webContents.debugger.sendCommand(n,a);

 fs.writeFileSync(path.join(Q,'loaded.txt'),'loaded');
 await cdp('Emulation.setDeviceMetricsOverride',{width:844,height:390,deviceScaleFactor:3,mobile:true});await cdp('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
 const wait=async s=>{for(let n=0;!(await js(s));n++){if(n%30===0)fs.writeFileSync(path.join(Q,'progress.json'),JSON.stringify({waiting:s,errors:report.errors,state:await js("({front:document.body.dataset.front,detail:document.getElementById('boot-detail')?.textContent,boot:window.gameBootState,mobile:window.mobileBoot})")},null,2));if(n>400)throw Error('Timeout '+s);await delay(100);}};await wait('!!window.mobileBoot?.ready');
 const touch=(type,p=[])=>cdp('Input.dispatchTouchEvent',{type,touchPoints:p});const point=(id,x,y)=>({id,x,y,radiusX:6,radiusY:6,force:1});
 const click=async sel=>{const p=await js(`(()=>{const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);await touch('touchStart',[point(1,p.x,p.y)]);await touch('touchEnd');await delay(80)};
 const shot=async n=>{await js('new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))');await delay(180);fs.writeFileSync(path.join(Q,n+'.png'),(await win.webContents.capturePage()).toPNG());};
 await wait("document.body.dataset.front==='title'");
 for(const [width,height] of [[640,320],[844,390]]){
 await cdp('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:3,mobile:true});
 await shot('menu'+width);await click('#open-settings');await shot('settings'+width);
 report.options=await js("Array.from(document.querySelectorAll('#settings-menu select')).map(e=>[e.id,e.value,e.offsetWidth])");
 await click('#settings-back');
 }
 await click('#story109');await shot('story');await click('#new-game');await shot('select');
 await click('#launch-run');await wait('started&&!booting');await wait("!paused&&!document.getElementById('mobile-controls').hidden&&frame>120");await delay(500);await shot('play');await delay(1500);
 report.live=await js(`(async()=>{
 let last=performance.now(),times=[],start=frame;
 for(let i=0;i<120;i++){await new Promise(requestAnimationFrame);const now=performance.now();times.push(now-last);last=now}
 times.sort((a,b)=>a-b);
 return {native:window.Sound131&&JSON.parse(JSON.stringify(window.Sound131)),frames:frame-start,stats:music048.stats,raster:renderer.stretchRaster106,median:times[60],p95:times[113],long:times.filter(x=>x>34).length};
 })()`); const pts=await js("Array.from(document.querySelectorAll('.touch-pad,.touch-action')).map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})");
 if(!baseline)check(pts[1][1]===pts[2][1],'parallel');await touch('touchStart',pts.map(([x,y],i)=>point(i+1,x+(i?0:42),y)));await delay(80);report.keys=await js('Array.from(keys)');await shot('held');await touch('touchEnd');report.released=await js("keys.size");
 await click('#menu-button');await shot('pause');await click('#pause-settings');await shot('options'); check(report.keys.length===3&&report.released===0,'three touches and release');
 await js("for(const [id,v] of [['layout129','left'],['size129','1.18'],['fade129','45']]){const e=document.getElementById(id);e.value=v;e.oninput()}");
  if(!baseline)await js("document.getElementById('order131').value='ab';document.getElementById('rise131').value=40;document.getElementById('rise131').oninput();document.getElementById('order131').oninput()");
 await click('#settings-back');await click('#pause-resume');await shot('left');
 check(await js("document.querySelector('.touch-pad').getBoundingClientRect().x>innerWidth/2"),'left hand swap');
 await click('#menu-button');await click('#pause-settings');await click('#reset129');
 check(await js("document.getElementById('layout129').value==='right'"),'reset');
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(Q,'report.json'),JSON.stringify(report,null,2));app.exit()}
});







