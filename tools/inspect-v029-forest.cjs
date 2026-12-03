'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const R=path.resolve(__dirname,'..'),O=path.join(R,'verification-v029');fs.mkdirSync(O,{recursive:true});let win,server;
app.setPath('userData',path.join(R,'build-cache/v029-preview-profile'));
app.whenReady().then(async()=>{try{
 server=http.createServer((req,res)=>{try{
  const u=new URL(req.url,'http://localhost');if(req.method==='POST'){const a=[];req.on('data',c=>a.push(c));req.on('end',()=>{fs.writeFileSync(path.join(O,path.basename(u.pathname)+'.png'),Buffer.from(Buffer.concat(a).toString().split(',')[1],'base64'));res.end('ok');});return;}
  let f=u.pathname==='/local-game.nes'?path.resolve(R,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(R,'.'+decodeURIComponent(u.pathname));if(fs.statSync(f).isDirectory())f=path.join(f,'index.html');res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
 }catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1280,height:1040,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);await win.webContents.executeJavaScript('window.pcReady');if(!await win.webContents.executeJavaScript('window.hdReady'))throw Error('HD init failed: '+await win.webContents.executeJavaScript('JSON.stringify(window.gameBootState)'));
 const result=await win.webContents.executeJavaScript(`(async()=>{
  verifying=true;paused=true;effects=false;const results=[];
  for(const stage of [1]){
   createCore();ContraJP.restoreState(nes,await fetch(stage==='1-boss'?'/verification-v013/source/replay-4800.json':'/tools/'+(stage==='5-pines'?'stage-5':stage===1?'stage-1':'stage-'+stage)+'.json').then(r=>r.json()));actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;updateLevel();
   if(stage===1){const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json());for(let n=0;n<=2720;n++){const buttons=route.inputs[n];for(let b=0;b<8;b++)buttons.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);}}
   if(stage==='5-pines'){const route=await fetch('/verification-v020/source/stage-5-route.json').then(r=>r.json());for(let n=0;n<320;n++){const buttons=route.inputs[n];for(let b=0;b<8;b++)buttons.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;updateLevel();}}
   renderer.depthEnabled=false;paint();paint();const before=JSON.stringify(nes.toJSON());paint();const off=ctx.getImageData(0,0,1024,960).data;await fetch('/forest-'+stage+'-off',{method:'POST',body:screen.toDataURL()});
   renderer.depthEnabled=true;paint();const on=ctx.getImageData(0,0,1024,960).data;await fetch('/forest-'+stage+'-on',{method:'POST',body:screen.toDataURL()});
   const baseCanvas=renderer.captureBase(),mechanism=baseCanvas.getContext('2d').getImageData(0,0,1024,960).data;
   const treeBoxes=nes.cpu.mem[0x30]===4&&renderer.distantScenery.treeImage?(renderer.worldStages[4].nearTrees||[]).map(t=>({x:t.x-renderer.wholeStats.origin.x,y:t.top})).filter(t=>t.x>-24&&t.x<280):[];
   let changed=0,unsafe=0;for(let y=0;y<960;y++)for(let x=0;x<1024;x++){const j=(y*1024+x)*4;if(off[j]===on[j]&&off[j+1]===on[j+1]&&off[j+2]===on[j+2])continue;changed++;if(treeBoxes.some(t=>Math.abs((x>>2)-t.x)<20&&(y>>2)>=t.y&&(y>>2)<t.y+88))continue;const i=(y>>2)*256+(x>>2),q=(y>>2)*320+(x>>2)+32,part=renderer.worldMeta[i*4+2]===3&&Math.max(mechanism[j],mechanism[j+1],mechanism[j+2])>=18,ink=nes.ppu.ptTile[(nes.ppu.f_bgPatternTable?256:0)+nes.ppu.bgTileContext[q]].pix[nes.ppu.bgUVContext[q]],contact=(surface.codes[i]===1||surface.codes[i]===3)&&ink!==0;if(surface.codes[i]===2||renderer.worldMeta[i*4+1]===0||[6,9].includes(renderer.worldMeta[i*4+2])||part)unsafe++;}
   const unchanged=before===JSON.stringify(nes.toJSON());renderer.depthEnabled=false;paint();const again=ctx.getImageData(0,0,1024,960).data;const reversible=off.every((v,i)=>v===again[i]);
   results.push({debug:[184,192,200,208,216].map(x=>({x,top:renderer.sourceSurface.tops[x],points:[152,168,184,200,216,228].map(y=>{const i=y*256+x,src=renderer.sourceAt(renderer.worldStages[0],renderer.wholeStats.origin.x+x,y,false,0),r=src?renderer.sourceRecords[src.map.recs[src.index]]:null;return{y,code:renderer.sourceSurface.codes[i],meta:Array.from(renderer.worldMeta.slice(i*4,i*4+4)),record:r?{id:r.id,config:r.config,pal:src.map.pals[src.index]}:null}})})),stage,changed,unsafe,unchanged,reversible,depth:{...renderer.depthStats},webglError:renderer.gl.getError()});
  }return results;
 })()`);fs.writeFileSync(path.join(O,'forest-check.json'),JSON.stringify(result,null,2));if(!result.every(r=>r.unsafe===0&&r.unchanged&&r.reversible&&r.webglError===0))throw Error('Depth protection/state check failed');console.log(JSON.stringify(result));
}catch(e){fs.writeFileSync(path.join(O,'error.txt'),e.stack||String(e));process.exitCode=1;}finally{win?.destroy();server?.closeAllConnections();server?.close();app.quit();}});
setTimeout(()=>app.quit(),180000).unref();
