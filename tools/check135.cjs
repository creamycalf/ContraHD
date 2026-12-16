const {app,BrowserWindow,ipcMain}=require('electron'),fs=require('fs'),path=require('path'),http=require('http'),cp=require('child_process');
const R=path.resolve(__dirname,'..'),S=path.join(R,'dist/ContraHD-PC-v134-R1-Review/resources/app'),B=path.join(R,'build-cache',process.argv[2].startsWith('pc')?'pc135/resources/app/game':process.argv[2].startsWith('test')?'test135/www':'public135/www'),O=path.join(R,'verification-current/v117-'+(process.argv[2]||'r1')+'-dev'+(process.argv.includes('--skip111')?'-skip':''));fs.mkdirSync(O,{recursive:true});app.setPath('userData',path.join(O,'profile'));app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');app.commandLine.appendSwitch('force-device-scale-factor','1');
require(path.join(S,'campaign-store-v059.cjs'))(app,ipcMain);require(path.join(S,'music-settings-v055.cjs'))(app,ipcMain);ipcMain.handle('load-state',()=>null);ipcMain.handle('save-state',()=>true);ipcMain.handle('fullscreen',()=>false);
let win,server,fd;const report={scope:'v107 packaged assets, one archived opening native save then eight continuous controller routes; no per-stage restores; offline frame-exact 60fps visual replay, not realtime performance evidence',stages:[],errors:[]};
app.whenReady().then(async()=>{try{
server=http.createServer((req,res)=>{let u=new URL(req.url,'http://localhost');if(req.method==='POST'){let a=[];req.on('data',x=>a.push(x));req.on('end',()=>{const b=Buffer.concat(a);if(u.pathname==='/frame')fs.writeSync(fd,b);if(u.pathname==='/audio')fs.writeFileSync(path.join(O,'native.f32'),b);if(u.pathname==='/progress')fs.writeFileSync(path.join(O,'progress.json'),b);res.end('ok')});return}try{let f;if(u.pathname==='/local-game.nes')f=path.join(S,'private/local-game.nes');else if(u.pathname==='/seed')f=path.join(S,'campaign-inputs/initial-seed.json');else if(/^\/route\d$/.test(u.pathname))f=path.join(S,'campaign-inputs',u.pathname.slice(6)+'.json');else f=path.resolve(B,'.'+decodeURIComponent(u.pathname));if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.setHeader('Content-Type',({'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.gz':'application/gzip','.ogg':'audio/ogg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.jpg':'image/jpeg'})[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)}catch{res.writeHead(404).end()}});await new Promise(r=>server.listen(0,'127.0.0.1',r));
win=new BrowserWindow({width:1920,height:1080,useContentSize:true,show:false,webPreferences:{preload:path.join(S,'preload.cjs'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});win.webContents.on('console-message',(_,l,m)=>{if(l>=3||m.startsWith('audit125'))fs.appendFileSync(path.join(O,'console.log'),m+'\n')});await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/${"index"}.html`);const run=s=>win.webContents.executeJavaScript(s);
await run("hdReady.then(ok=>JSON.stringify([ok,gameBootState.hdError,renderer.ready,actors.ready,presentation.ready]))").then(info=>fs.writeFileSync(path.join(O,'boot.json'),info));
const result=await run(`(async()=>{
 for(let i=0;i<500&&!(campaign059.ready&&renderAssetsReady);i++)await new Promise(r=>setTimeout(r,50));
 const c=campaign059,access=()=>Array.from({length:8},(_,i)=>c.canSelectStage(i));
 c.sync();const a={label:$('stage-unlock-summary').textContent,buttons:[...document.querySelectorAll('#stage-grid .mission')].map(b=>!b.disabled),fresh:access(),lives:c.initialLives('campaign'),challenge:c.initialLives('challenge')};
 c.profile.cleared=[0,1];c.sync();a.afterTwo=access();a.label2=$('stage-unlock-summary').textContent;c.profile.cleared=[];
 await c.start(0,'campaign','blue');paused=true;
 a.spawn=[nes.cpu.mem[0x32]+1,nes.cpu.mem[0xaa]];
 if(window.mobileTouch076){
  paused=false;mobileTouch076.sync();
  const pad=document.querySelector('.touch-pad'),box=pad.getBoundingClientRect();
  pad.setPointerCapture=()=>{};
  a.dpad=[];
  for(const [t,x,y] of [['down',.85,.5],['move',.85,.85],['move',.5,.85],['move',.5,.5],['move',.15,.15],['cancel',.15,.15]]){
   pad.dispatchEvent(new PointerEvent('pointer'+t,{pointerId:1,clientX:box.left+x*box.width,clientY:box.top+y*box.height}));
   a.dpad.push([...pad.querySelectorAll('span.active')].map(i=>i.classList[0]));
  }
  paused=true;
 }
 return a;
})()`);
 fs.writeFileSync(path.join(O,'result.json'),JSON.stringify(result));app.exit(0);
}catch(e){console.error(e);fs.writeFileSync(path.join(O,'harness-error.txt'),String(e.stack));app.exit(1)}});
