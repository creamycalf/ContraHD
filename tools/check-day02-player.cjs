/* Record actual runtime frames and native APU samples from the input-only clear
 * replay. No game-state writes, god mode, synthetic footage or changed speed. */
'use strict';
const {app,BrowserWindow}=require('electron'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'video/day02/source');fs.mkdirSync(out,{recursive:true});
app.setPath('userData',path.join(root,'build-cache/video-day02-check-profile'));app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
let win,server,encoder;const ffmpeg=process.env.VIDEO_FFMPEG;
app.whenReady().then(async()=>{try{
 if(!ffmpeg)throw Error('VIDEO_FFMPEG is required');
 encoder=spawn(ffmpeg,['-y','-f','rawvideo','-pixel_format','rgba','-video_size','1024x960','-framerate','30','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p',path.join(out,'empty-player-check.mp4')],{windowsHide:true});
 encoder.stderr.pipe(fs.createWriteStream(path.join(out,'ffmpeg-record.log')));
 server=http.createServer((req,res)=>{let file;try{const u=new URL(req.url,'http://localhost');
  if(req.method==='POST'&&u.pathname==='/record-frame'){const chunks=[];req.on('data',c=>chunks.push(c));req.on('end',()=>{const buffer=Buffer.concat(chunks);if(buffer.length!==1024*960*4)throw Error('Incomplete RGBA frame');encoder.stdin.write(buffer,()=>res.end('ok'));});return;}
  if(req.method==='POST'&&u.pathname==='/record-audio'){const stream=fs.createWriteStream(path.join(out,'stage2-native-stereo.f32'));req.pipe(stream);stream.on('finish',()=>res.end('ok'));return;}
  if(req.method==='POST'&&u.pathname==='/record-progress'){let s='';req.on('data',c=>s+=c);req.on('end',()=>{fs.writeFileSync(path.join(out,'progress.json'),s);res.end('ok');});return;}
  file=u.pathname==='/local-game.nes'?path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes'):path.resolve(root,'.'+decodeURIComponent(u.pathname));if(file!==path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')&&!file.startsWith(root+path.sep))throw Error('Path');if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');res.writeHead(200,{'Content-Type':{'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
 }catch(error){res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1280,height:1000,webPreferences:{sandbox:true,contextIsolation:true,nodeIntegration:false,backgroundThrottling:false}});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);await win.webContents.executeJavaScript('(async()=>{await window.pcReady;if(!await window.hdReady)throw Error("HD assets failed");return true})()');
 const result=await win.webContents.executeJavaScript(`(async()=>{
 verifying=true;paused=true;booting=false;const rows=[];
 for(const f of [3114,3600,4200,4800,5400]){
  createCore();ContraJP.restoreState(nes,await fetch('/video/day02/source/probe-'+f+'.json').then(r=>r.json()));
  actors.reset();started=true;compatibleSession=false;lastLevel=-1;camera={x:0,y:0};if(f!==3114)nes.frame();frame++;updateLevel();
  const before=JSON.stringify(nes.toJSON());paint();const unchanged=before===JSON.stringify(nes.toJSON());
  rows.push({f,unchanged,draw:actors.lastDraw,hd:hdAvailable(),image:screen.toDataURL()});
 }
 return rows;
 })()`);
 for(const row of result){fs.writeFileSync(path.join(out,'fixed-player-'+row.f+'.png'),Buffer.from(row.image.split(',')[1],'base64'));delete row.image;}
 fs.writeFileSync(path.join(out,'player-fix-check.json'),JSON.stringify(result,null,2));
 encoder.stdin.end();await new Promise(resolve=>encoder.on('exit',resolve));
}catch(error){fs.writeFileSync(path.join(out,'player-fix-error.txt'),error.stack||String(error));process.exitCode=1;encoder?.kill();}finally{win?.destroy();server?.close();app.quit();}});
