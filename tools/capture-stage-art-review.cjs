/* Six art snapshots only: archived inputs, isolated profile, no completion/RAM tests. */
const fs=require('node:fs'),path=require('node:path');
const stage=Number(process.env.CONTRA_STAGE||7);
const installedOnly=process.env.CONTRA_CAPTURE_INSTALLED==='1';
const reviewTag=process.env.CONTRA_REVIEW_TAG||'',artFile=process.env.CONTRA_ART_FILE||`../art/structure-redraw/stage-${stage}/screens/stage-${stage}-draft.webp`;
if(!/^[a-z0-9-]*$/.test(reviewTag)||!installedOnly&&!artFile.startsWith(`../art/structure-redraw/stage-${stage}/screens/`)||!/^[a-z0-9-]+[.]webp$/.test(artFile.split('/').pop()))throw Error('Invalid candidate review path');
let app,BrowserWindow;
const nativeElectron=!!process.versions.electron;
if(nativeElectron)({app,BrowserWindow}=require('electron'));
else{
 const {chromium}=require('playwright');
 app={whenReady:()=>Promise.resolve(),setPath:()=>{},exit:code=>process.exit(code)};
 BrowserWindow=class{
  constructor(){
   this.ready=chromium.launchPersistentContext(path.join(out,'edge-isolated-profile-'+process.pid),{
    executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    headless:true,chromiumSandbox:true,viewport:{width:844,height:475}
   }).then(context=>{this.context=context;this.page=context.pages()[0];});
   this.webContents={executeJavaScript:async expression=>{await this.ready;return this.page.evaluate(expression);}};
  }
  async loadURL(url){await this.ready;await this.page.goto(url);}
  async destroy(){await this.context?.close();}
 };
}
const {createDevServer}=require('./serve-dev.cjs');
const root=path.resolve(__dirname,'..'),out=path.join(root,`verification-current/structure-redraw/stage-${stage}/screens/mobile-v075${reviewTag?"-"+reviewTag:""}`);
fs.mkdirSync(out,{recursive:true});app.setPath('userData',path.join(out,'isolated-profile'));
let win,server;
app.whenReady().then(async()=>{
 const report={status:'候选',entry:'pc-app/preview-v075.html',rendererHost:nativeElectron?'Electron':'Installed Edge, isolated headless profile',installedOnly,scope:'Six same-frame v075 art screenshots from archived real controller inputs. Not a fixed-entry runtime acceptance, route-clear, memory-comparison, toggle-restoration or read-only validation. No actual player profile used.',frames:[]};
 try{
  server=createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
  win=new BrowserWindow({show:false,width:844,height:475,webPreferences:{sandbox:true,offscreen:true,backgroundThrottling:false}});
  const js=s=>win.webContents.executeJavaScript(s);
  console.log('Loading isolated art review page');
  await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/preview-v075.html`);
  console.log('Page loaded; waiting for art assets');
  for(let i=0;!await js('window.campaign059?.ready&&renderAssetsReady');i++){
   if(i>600)throw Error('Boot timeout');await new Promise(r=>setTimeout(r,100));
  }
  const seed=JSON.parse(fs.readFileSync(path.join(root,`video/eight-speedrun-v074/source/clear${stage}-seed.json`)));
  const inputs=JSON.parse(fs.readFileSync(path.join(root,`video/eight-speedrun-v074/source/clear${stage}.json`))).inputs;
  await js(`verifying=true;window.transitionFastForwardEnabled=false;campaign059.active=false;createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});started=true;paused=true;frame=0;camera={x:0,y:0};lastLevel=-1;actors.reset();document.body.dataset.display='original';window.artReviewOriginal=(${stage}===1?renderer.unifiedStageOne?.image:null)||renderer.worldStages[${stage-1}].image;window.reviewSnowOriginal=renderer.snowOriginal062;window.reviewSnowComposed=renderer.snowComposed062;void 0`);
  await js(`(async()=>{window.artReviewCandidate=${installedOnly} ? window.artReviewOriginal : await renderer.load(${JSON.stringify(artFile)});window.artReviewShot=()=>{paint();paint();const c=document.createElement('canvas');c.width=844;c.height=475;const x=c.getContext('2d');x.fillStyle='#030913';x.fillRect(0,0,844,475);const k=475/960;x.drawImage(screen,(844-1024*k)/2,0,1024*k,475);return c.toDataURL();};})()`);
  const targets=process.env.CONTRA_REVIEW_FRAMES?process.env.CONTRA_REVIEW_FRAMES.split(',').map(Number):(stage===7?[770,1050,1550,3000,4200,4600]:[.12,.25,.4,.55,.7,.85].map(f=>Math.floor(inputs.length*f)));
  if(targets.length!==6||targets.some(f=>!Number.isInteger(f)||f<0||f>inputs.length))throw Error('Six valid screenshot frames required');
  for(const target of targets){
   // Enter each requested picture independently. Intermediate screenshot paints
   // must not become part of the next archived controller prefix.
   const chunk=inputs.slice(0,target);
   await js(`verifying=true;campaign059.active=false;createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});started=true;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;actors.reset();renderer.worldStages[${stage-1}].image=window.artReviewOriginal;if(${stage}===1&&renderer.unifiedStageOne)renderer.unifiedStageOne.image=window.artReviewOriginal;if(${stage}===5){renderer.snowOriginal062=window.reviewSnowOriginal;renderer.snowComposed062=window.reviewSnowComposed;}renderer.boundPainting=null;renderer.detailBoundTarget=null;deferFramePaint=true;for(const input of ${JSON.stringify(chunk)}){for(let b=0;b<8;b++)input.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);tick();}deferFramePaint=false;void 0`);
   const before=await js('artReviewShot()');
   await js(`renderer.worldStages[${stage-1}].image=window.artReviewCandidate;if(${stage}===1&&renderer.unifiedStageOne)renderer.unifiedStageOne.image=window.artReviewCandidate;if(${stage}===5){renderer.snowOriginal062=window.artReviewCandidate;renderer.snowComposed062=window.artReviewCandidate;}renderer.boundPainting=null;renderer.detailBoundTarget=null;void 0`);
   const after=await js('artReviewShot()');
   for(const [label,data] of [['v075',before],['candidate',after]])fs.writeFileSync(path.join(out,`frame-${target}-${label}.png`),Buffer.from(data.split(',')[1],'base64'));
   const info=await js(`(()=>{const m=nes.cpu.mem;return {stage:level+1,frame,mode:m[0x18],routine:m[0x2c],origin:renderer.wholeStats?.origin,player:[m[0x334],m[0x31a]],fixedObjects:Array.from({length:16},(_,slot)=>({slot,type:m[0x528+slot],routine:m[0x4b8+slot],hp:m[0x578+slot],sprite:m[0x30a+slot]})).filter(x=>x.routine)}})()`);
   report.frames.push({...info,target,files:[`frame-${target}-v075.png`,`frame-${target}-candidate.png`],seamReview:'未开始',actorReview:'未开始',fixedStateReview:'未开始'});
  }
  report.captured=true;
 }catch(e){report.captured=false;report.error=e.stack;}
 finally{fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));await win?.destroy();server?.close();app.exit(report.captured?0:1);}
});setTimeout(()=>{
 fs.writeFileSync(path.join(out,'timeout.json'),JSON.stringify({status:'候选',captured:false,error:'Screenshot host did not finish within 180 seconds',scope:'No route, gameplay or art acceptance claimed'},null,2));
 app.exit(1);
},180000).unref();
