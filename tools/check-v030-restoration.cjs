'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v030');let win,server;
app.setPath('userData',path.join(R,'build-cache/v030-restore-check-profile'));
app.on('window-all-closed',()=>{});
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');let f;
  if(req.method==='POST'){const a=[];req.on('data',c=>a.push(c));req.on('end',()=>{fs.writeFileSync(path.join(O,path.basename(u.pathname)+'.png'),Buffer.from(Buffer.concat(a).toString().split(',')[1],'base64'));res.end('ok')});return}
  if(u.pathname==='/local-game.nes')f=path.join(R,'dist/ContraHD-PC-v030/resources/app/private/local-game.nes');
  else if(u.pathname==='/route.json')f=path.join(R,'verification-v013/source/final-replay.json');
  else if(u.pathname==='/boss.json')f=path.join(R,'verification-v013/source/replay-4800.json');
  else if(/^\/fixture-[1-8]\.json$/.test(u.pathname))f=path.join(R,'tools/stage-'+u.pathname.match(/\d/)[0]+'.json');
  else{const baseline=u.pathname.startsWith('/baseline/');const base=path.join(R,baseline?'dist/ContraHD-PC-v025/resources/app/game':'dist/ContraHD-PC-v030/resources/app/game');f=path.resolve(base,'.'+decodeURIComponent(u.pathname.replace(/^\/(baseline|restored)/,'')));if(!f.startsWith(base+path.sep))throw Error('Invalid path');}
  if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const all={};
 for(const variant of ['baseline','restored']){
  win=new BrowserWindow({show:false,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
  await win.loadURL(`http://127.0.0.1:${server.address().port}/${variant}/pc-app/`);await win.webContents.executeJavaScript('window.pcReady');if(!await win.webContents.executeJavaScript('window.hdReady'))throw Error(variant+' HD unavailable');
  all[variant]=await win.webContents.executeJavaScript(`(async()=>{
   verifying=true;paused=true;effects=false;const report=[];
   const hash=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data))).map(b=>b.toString(16).padStart(2,'0')).join('');
   for(const name of [1,2,3,4,5,6,7,8,'forest','boss']){
    const stage=typeof name==='number'?name:1;createCore();ContraJP.restoreState(nes,await fetch(name==='boss'?'/boss.json':'/fixture-'+stage+'.json').then(r=>r.json()));actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;nes.frame();frame++;updateLevel();
    if(name==='forest'){const route=await fetch('/route.json').then(r=>r.json());for(let n=0;n<=2720;n++){for(let b=0;b<8;b++)route.inputs[n].includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;updateLevel();actors.advance(nes,camera);}}
    paint();paint();const before=JSON.stringify(nes.toJSON());paint();
    const full=await hash(ctx.getImageData(0,0,1024,960).data.buffer);
    const copy=document.createElement('canvas');copy.width=1024;copy.height=960;const x=copy.getContext('2d');x.drawImage(renderer.draw(raw,nes.ppu,level,clock,camera,false,surface,true,true),0,0);
    const terrain=await hash(x.getImageData(0,0,1024,960).data.buffer);
    if('${variant}'==='restored'&&[1,'forest','boss'].includes(name))await fetch('/restored-'+name,{method:'POST',body:screen.toDataURL()});
    report.push({name,full,terrain,unchanged:before===JSON.stringify(nes.toJSON()),webglError:renderer.gl.getError()});
   }return report;
  })()`);
  win.destroy();win=null;
 }
 const result=all.restored.map((r,i)=>({...r,terrainMatchesOriginalHD:r.terrain===all.baseline[i].terrain,fullFrameMatchesOriginalHD:r.full===all.baseline[i].full}));
 const report={passed:result.every(r=>r.terrainMatchesOriginalHD&&r.unchanged&&r.webglError===0)&&all.baseline.every(r=>r.unchanged&&r.webglError===0),baseline:'v025 before added distant backgrounds',checks:result};
 fs.writeFileSync(path.join(O,'appearance-check.json'),JSON.stringify(report,null,2));if(!report.passed)throw Error('Original HD appearance comparison failed');console.log(JSON.stringify(report));
}catch(e){fs.writeFileSync(path.join(O,'appearance-error.txt'),e.stack||String(e));process.exitCode=1}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit()}});
setTimeout(()=>app.quit(),240000).unref();
