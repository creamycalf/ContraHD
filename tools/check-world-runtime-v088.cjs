const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto');
const R=path.resolve(__dirname,'..'),G=R,Q=path.join(R,'verification-v088/runtime');fs.mkdirSync(Q,{recursive:true});app.setPath('userData',path.join(Q,'isolated-scaling-profile'));let win,server;
const delay=t=>new Promise(r=>setTimeout(r,t));
app.whenReady().then(async()=>{const report={scope:'Same native snow-stage frame; presentation scaling comparison only'};try{
 server=http.createServer((req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname,f=p==='/local-game.nes'?path.join(R,'private/local-game.nes'):path.resolve(G,'.'+(p==='/pc-app/'?'/pc-app/preview-v088.html':p.endsWith('/')?p+'index.html':p));if(!f.startsWith(G+path.sep)&&f!==path.join(R,'private/local-game.nes'))throw Error('path');res.writeHead(200,{'Content-Type':{'.html':'text/html;charset=utf-8','.js':'text/javascript;charset=utf-8','.css':'text/css','.json':'application/json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.ogg':'audio/ogg','.gz':'application/gzip'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1920,height:1080,webPreferences:{sandbox:true,offscreen:true,backgroundThrottling:false}});const js=s=>win.webContents.executeJavaScript(s);
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);win.webContents.debugger.attach('1.3');await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width:1920,height:1080,deviceScaleFactor:1,mobile:false});
 for(let i=0;!await js('campaign059.ready&&renderAssetsReady');i++){if(i>80)throw Error('boot: '+JSON.stringify(await js('({boot:window.gameBootState,detail:document.getElementById("boot-detail")?.textContent})')));await delay(100);}
 await js('verifying=true;campaign059.start(4,"campaign","blue").then(()=>{paused=true;paint();})');await js('for(let i=0;i<16&&!actors.lastDraw?.visible;i++){tick();paint();}void 0');const before=await js('JSON.stringify(nes.toJSON())');

 report.settings=[];
 for(const mode of ['wide','original','wide']){
  await js(`document.getElementById('display-fit').value='${mode}';document.getElementById('display-fit').dispatchEvent(new Event('change'));void 0`);
  const d=await js(`({requested:'${mode}',actual:document.body.dataset.display,audit:window.wideAudit083,hidden:document.getElementById('wide-screen').hidden})`);
  if(d.actual!==mode||d.audit.stage!==5||d.audit.branch!==(mode==='wide'?'horizontal-scene':'original'))throw Error('Display branch mismatch '+JSON.stringify(d));report.settings.push(d);
 }
 report.snowSettings=await js(`(()=>{const result=[];for(const far of [true,false,true]){renderer.farEnabled=far;paint();result.push({far,samePainting:renderer.worldStages[4].image===renderer.snowComposed062,whole:renderer.wholeSnow086});}return result;})()`);
 if(!report.snowSettings.every(s=>s.samePainting&&s.whole.ready))throw Error('Snow painting regressed');
 const raw=await js('document.getElementById("wide-screen").toDataURL()');fs.writeFileSync(path.join(Q,'snow-native-canvas.png'),Buffer.from(raw.split(',')[1],'base64'));
 report.repeatedDraw=await js(`(()=>{paint();const c=document.getElementById('wide-screen'),a=c.toDataURL();drawWide083();return {samePixels:a===c.toDataURL()};})()`);
 report.glState=await js(`(()=>{const gl=renderer.gl;const state=()=>{const active=gl.getParameter(gl.ACTIVE_TEXTURE),textures=[];for(let i=0;i<7;i++){gl.activeTexture(gl.TEXTURE0+i);textures.push(gl.getParameter(gl.TEXTURE_BINDING_2D));}gl.activeTexture(active);return {active,textures,program:gl.getParameter(gl.CURRENT_PROGRAM),viewport:[...gl.getParameter(gl.VIEWPORT)],src:gl.getParameter(gl.BLEND_SRC_RGB),dst:gl.getParameter(gl.BLEND_DST_RGB),blend:gl.isEnabled(gl.BLEND)};};const a=state();drawWide083();const b=state();const same=a.active===b.active&&a.program===b.program&&a.textures.every((t,i)=>t===b.textures[i])&&JSON.stringify(a.viewport)===JSON.stringify(b.viewport)&&a.src===b.src&&a.dst===b.dst&&a.blend===b.blend;if(!same)throw Error('Wide draw leaked GL state');return {restored:same};})()`);

 report.nativeStateUnchanged=before===await js('JSON.stringify(nes.toJSON())');report.worldModel=await js('({ready:!!renderer.wideWorld,stages:renderer.wideWorld?.stages.length,observed:renderer.worldObservation088,view:renderer.wideWorld?.viewport(level,renderer.getOrigin(renderer.worldStages[level],nes.ppu)),farCollision:renderer.wideWorld?.terrain(level,400,200)})');report.surface=await js('({canvas:[screen.width,screen.height],window:[innerWidth,innerHeight],stage:level+1})');
 report.geometryMaskUnchanged=fs.readFileSync(path.join(R,'art/v068-repair/stage-5-materials.bin')).equals(fs.readFileSync(path.join(R,'art/v080-snow-scene/stage-5-materials.bin')));report.renderer=await js('renderer.snowHD080');report.webGLError=await js('renderer.gl.getError()');report.wide=await js('window.wideAudit083');report.wholeSnow=await js('renderer.wholeSnow084');
 report.frameAudit=await js(`(()=>{let audited=0;for(let i=0;i<120;i++){if(i===0)nes.buttonDown(1,pad.BUTTON_B);if(i===60)nes.buttonUp(1,pad.BUTTON_B);nes.frame();frame++;surface.lastKey=null;const before=JSON.stringify(nes.cpu.toJSON());paint();if(window.wideAudit083?.errors.length)throw Error('Wide GL error '+JSON.stringify(wideAudit083.errors));if(before!==JSON.stringify(nes.cpu.toJSON()))throw Error('Paint changed native CPU at '+i);audited++;}return {nativeFrames:audited,paintCpuWrites:0,glError:renderer.gl.getError()}})()`);
 report.resize=[];
 for(const [width,height] of [[1280,720],[2400,1080],[800,1280],[1920,1080]]){
  await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<1000});
  await js('paint();void 0');
  const d=await js('({window:[innerWidth,innerHeight],output:[document.getElementById("wide-screen").width,document.getElementById("wide-screen").height],audit:wideAudit083})');
  if(d.audit.stage!==5||d.audit.errors.length||d.output[0]!==Math.round(960*width/height)||d.audit.branch!==(width/height>1024/960?'horizontal-scene':'narrow'))throw Error('Resize mismatch '+JSON.stringify(d));report.resize.push(d);
 }

 report.saveAudit=await js(`(async()=>{await campaign059.persist(true);return {saved:!campaign059.saveError,hasSnapshot:!!campaign059.snapshot,stage:campaign059.profile.run.stage}})()`);
 report.worldRestoreReset=await js(`(()=>{const world=renderer.wideWorld;world.addActor({x:400,y:100,width:8,height:8});const state=nes.toJSON();ContraJP.restoreState(nes,state);if(world.actors.size)throw Error('Stale host objects after native restore');return true;})()`);

 report.displayPersistence=[];
 for(const requested of ['original','wide']){
  await js(`document.getElementById('display-fit').value='${requested}';document.getElementById('display-fit').dispatchEvent(new Event('change'));campaign059.persist(false)`);
  await win.reload();
  for(let i=0;!await js('window.campaign059?.ready&&renderAssetsReady');i++){if(i>600)throw Error('reload timeout');await delay(100);}
  const d=await js('({selected:document.getElementById("display-fit").value,actual:document.body.dataset.display,saved:campaign059.profile.settings.displayFit})');
  if(d.actual!==requested||d.selected!==requested||d.saved!==requested)throw Error('Display preference lost '+JSON.stringify(d));report.displayPersistence.push(d);
 }

 report.passed=report.worldRestoreReset&&report.worldModel.ready&&report.worldModel.stages===8&&report.worldModel.observed.cells>0&&report.repeatedDraw.samePixels&&report.glState.restored&&report.wide.branch==='horizontal-scene'&&report.wide.stage===5&&report.wide.sharedShader&&report.wide.visibleWidth>256&&report.wholeSnow.ready&&report.nativeStateUnchanged&&report.geometryMaskUnchanged&&report.renderer.ready&&report.webGLError===0&&report.wide.errors.length===0&&report.frameAudit.nativeFrames===120&&report.frameAudit.glError===0&&report.saveAudit.saved&&report.saveAudit.hasSnapshot;
 }catch(e){report.passed=false;report.error=e.stack;report.shader=await win.webContents.executeJavaScript('renderer.pendingWhole048?.shaders.map(s=>renderer.gl.getShaderInfoLog(s))');fs.writeFileSync(path.join(Q,'fragment.glsl'),await win.webContents.executeJavaScript('renderer.pendingWhole048?.fragment||""')); }finally{fs.writeFileSync(path.join(Q,'scaling-report.json'),JSON.stringify(report,null,2));win?.destroy();server?.close();app.quit();}});
setTimeout(()=>app.exit(1),120000).unref();
