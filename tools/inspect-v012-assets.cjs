/* Production load check only: never starts a game, loads a gameplay fixture,
 * changes game RAM, simulates controls or runs the deferred campaign tests. */
'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),out=path.join(root,'build-cache/v012-asset-load.json');let server,win;
const report={kind:'production-assets-only',gameplayStarted:false,testsDeferred:true,errors:[]};
app.whenReady().then(async()=>{
 try{
  for(const file of ['materials-v010.js','campaign-materials-v011.js','native-actors.js','campaign-actors-v011.js','combat-actors-v012.js','game.js'])new vm.Script(fs.readFileSync(path.join(root,'pc-app',file),'utf8'),{filename:file});
  server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),file=url.pathname==='/local-game.nes'?path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(root,'.'+decodeURIComponent(url.pathname));let target=file;try{if(fs.statSync(target).isDirectory())target=path.join(target,'index.html');const type={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.css':'text/css'}[path.extname(target)]||'application/octet-stream';res.writeHead(200,{'Content-Type':type});fs.createReadStream(target).pipe(res)}catch(e){res.writeHead(404);res.end();report.errors.push('404 '+url.pathname)}});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));win=new BrowserWindow({show:false,width:1360,height:940,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false}});
  win.webContents.on('console-message',(_e,level,message)=>{if(level>=3)report.errors.push(message)});
  await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);await win.webContents.executeJavaScript('window.pcReady');
  const data=await win.webContents.executeJavaScript('({ready:renderer.ready&&actors.ready,started,enemyPoses:actors.campaign.length,combatPoses:actors.combatFrames.length,combatSources:actors.combatFrames.map(r=>({index:r.index,code:r.code,source:r.source,x:r.sx,y:r.sy,w:r.sw,h:r.sh})),playerPoses:actors.frames.size,stages:renderer.stageAtlases.map((s,i)=>({stage:i+1,blocks:s.count,tiles:s.tiles.size})),webglError:renderer.gl.getError()})');Object.assign(report,data);report.passed=data.ready&&!data.started&&data.combatPoses===30&&data.combatSources.every(r=>r.w>0&&r.h>0)&&data.stages.length===8&&data.webglError===0&&report.errors.length===0;
 }catch(e){report.errors.push(e.stack||String(e));report.passed=false}
 fs.writeFileSync(out,JSON.stringify(report,null,2));if(win)win.destroy();if(server)server.close();app.quit();
});
setTimeout(()=>{report.passed=false;report.errors.push('asset load timeout');fs.writeFileSync(out,JSON.stringify(report,null,2));app.quit()},120000).unref();
