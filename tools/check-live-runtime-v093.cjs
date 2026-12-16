const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),{createDevServer}=require('./serve-dev.cjs');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-v093/runtime');fs.mkdirSync(Q,{recursive:true});app.setPath('userData',path.join(Q,'isolated-profile'));
const delay=t=>new Promise(r=>setTimeout(r,t));let win,server;
const progress=s=>fs.appendFileSync(path.join(Q,'progress.log'),s+'\n');progress('start');
app.whenReady().then(async()=>{const report={scope:'Actual v093 development entry, 4560 archived native inputs; extended drawing uses a separately identified injected enemy-bullet fixture. Not full campaign acceptance.'};try{
 progress('ready');
 server=createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
 win=new BrowserWindow({show:false,width:1920,height:1080,webPreferences:{sandbox:true,offscreen:true,backgroundThrottling:false}});const js=s=>win.webContents.executeJavaScript(s);
 win.webContents.on('console-message',(_e,_level,message)=>{if(/Error/.test(message))progress(message)});
 await win.loadURL(`http://127.0.0.1:${server.address().port}/`);
 progress('loaded');
 for(let i=0;!await js('window.campaign059?.ready&&renderAssetsReady');i++){if(i>600)throw Error('boot timeout '+JSON.stringify(await js('({boot:window.gameBootState,detail:document.getElementById("boot-detail")?.textContent})')));await delay(100);}
 progress('assets');

 const seed=JSON.parse(fs.readFileSync(path.join(R,"video/eight-speedrun-v074/source/clear1-seed.json"))),route=JSON.parse(fs.readFileSync(path.join(R,"video/eight-speedrun-v074/source/clear1.json")));
 await js(`verifying=true;campaign059.active=false;createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});started=true;paused=true;frame=0;camera={x:0,y:0};lastLevel=-1;actors.reset();void 0`);
 report.route=await js(`(()=>{const inputs=${JSON.stringify(route.inputs.slice(0,4560))};let sampled=0;deferFramePaint=true;try{for(const input of inputs){for(let b=0;b<8;b++)input.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);tick();if(nes.liveEnemies093.stats.projectedHits>0&&!window.nativeHitProof093){paint();window.nativeHitProof093=document.getElementById("wide-screen").toDataURL();window.nativeHitFrame093=frame;}if(frame%30===0){paint();if(liveEnemyAudit093.missing.length)throw Error(JSON.stringify(liveEnemyAudit093.missing));sampled++;}}}finally{deferFramePaint=false;}return {frames:inputs.length,sampled,hitFrame:window.nativeHitFrame093,nativeStage:nes.cpu.mem[0x30]+1,nativeRoutine:nes.cpu.mem[0x2c],stats:{...nes.liveEnemies093.stats}};})()`);
 const proof=await js("window.nativeHitProof093");if(proof)fs.writeFileSync(path.join(Q,"actual-native-projected-hit.png"),Buffer.from(proof.split(",")[1],"base64"));
 await js(`createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});started=true;paused=true;frame=0;camera={x:0,y:0};lastLevel=-1;tick();paint();void 0`);
 report.fixture=await js(`(async()=>{const saved=JSON.parse(JSON.stringify(nes.toJSON())),m=nes.cpu.mem,slot=15,origin=m[0x64]*256+m[0x65];m[0x4b8+slot]=2;m[0x528+slot]=1;m[0x588+slot]=1;m[0x598+slot]=128;m[0x33e+slot]=144;m[0x324+slot]=120;m[0x508+slot]=4;m[0x518+slot]=0;m[0x4e8+slot]=0;m[0x4f8+slot]=0;m[0x5b8+slot]=0;nes.liveEnemies093.stage=m[0x30];nes.liveEnemies093.slots.set(slot,{slot,x:origin+400,y:120,sprite:30,attr:1,detached:true});tick();paint();const drawn=liveEnemyAudit093.drawn,missing=liveEnemyAudit093.missing,active=m[0x4b8+slot]!==0,raw=document.getElementById("wide-screen").toDataURL(),state=JSON.parse(JSON.stringify(nes.toJSON()));ContraJP.restoreState(nes,state);const restored=JSON.stringify(state.wideEnemies093)===JSON.stringify(nes.liveEnemies093.snapshot()),before=JSON.stringify(nes.toJSON());paint();const readOnly=before===JSON.stringify(nes.toJSON());ContraJP.restoreState(nes,saved);return {drawn,missing,active,restored,readOnly,raw,gl:renderer.gl.getError()};})()`);
 fs.writeFileSync(path.join(Q,"enemy-world-fixture.png"),Buffer.from(report.fixture.raw.split(",")[1],"base64"));delete report.fixture.raw;
 report.passed=report.route.stats.virtual>0&&report.route.stats.projectedHits>0&&!!proof&&report.fixture.drawn>0&&report.fixture.active&&report.fixture.restored&&report.fixture.readOnly&&report.fixture.missing.length===0&&report.fixture.gl===0;
 }catch(e){report.passed=false;report.error=e.stack;}finally{fs.writeFileSync(path.join(Q,'runtime-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));win?.destroy();server?.close();app.quit();}});
setTimeout(()=>app.exit(1),456000).unref();
