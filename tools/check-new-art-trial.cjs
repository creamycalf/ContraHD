'use strict';
const fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright'),{createDevServer}=require('./serve-dev.cjs');
const R=path.resolve(__dirname,'..'),Q=path.join(R,process.env.CONTRA_TRIAL_BOSS==='1'?'verification-current/new-art-trial-boss':process.env.CONTRA_TRIAL_WIDE==='1'?'verification-current/new-art-trial-wide':'verification-current/new-art-trial');fs.mkdirSync(Q,{recursive:true});
(async()=>{const server=createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const report={scope:'Existing fixed renderer, archived controller prefixes, isolated profile; not full campaign or phone hardware acceptance',stages:[],errors:[]};
try{
 browser=await chromium.launchPersistentContext(path.join(Q,'isolated-profile'),{executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,viewport:{width:844,height:475}});const page=browser.pages()[0];page.on('pageerror',e=>report.errors.push(e.message));
 const shot=async name=>{const data=await page.evaluate(()=>{const c=document.createElement('canvas');c.width=844;c.height=475;const x=c.getContext('2d');x.fillStyle='#030913';x.fillRect(0,0,844,475);const target=document.body.dataset.display==='wide'?document.getElementById('wide-screen'):screen;const k=Math.min(844/target.width,475/target.height);x.drawImage(target,(844-target.width*k)/2,(475-target.height*k)/2,target.width*k,target.height*k);return c.toDataURL();});fs.writeFileSync(path.join(Q,name),Buffer.from(data.split(',')[1],'base64'));};
 await page.goto(`http://127.0.0.1:${server.address().port}/pc-app/preview.html`);await page.waitForFunction(()=>window.campaign059?.ready&&renderAssetsReady,{timeout:90000});
 const samples=process.env.CONTRA_TRIAL_BOSS==='1'?[[1,3500],[2,3174],[3,4359],[4,4543],[5,6866],[6,4614],[7,5185],[8,3812]]:[[1,140],[2,1173],[3,1372],[4,1530],[5,2035],[6,1488],[7,1550],[8,2500]];
 for(const [stage,target]of samples.filter(r=>!process.env.CONTRA_TRIAL_A_ONLY||[1,8].includes(r[0]))){
  const seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`))),inputs=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`))).inputs.slice(0,target);
  await page.evaluate(({seed,inputs})=>{setNewArtTrial(false);verifying=true;window.transitionFastForwardEnabled=false;campaign059.active=false;createCore();ContraJP.restoreState(nes,seed);started=true;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;actors.reset();document.body.dataset.display='original';deferFramePaint=true;for(const input of inputs){for(let b=0;b<8;b++)input.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);tick();}deferFramePaint=false;paint();paint();},{seed,inputs});
  await shot(`stage-${stage}-original.png`);
  if(process.env.CONTRA_TRIAL_WIDE==='1')await page.evaluate(()=>{document.body.dataset.display='wide';paint();paint();});
  await page.evaluate(async stage=>{renderer.trialScenes.enabled=true;await renderer.trialScenes.load(stage);await renderer.trialScenes.apply(stage);paint();paint();},stage);
  await shot(`stage-${stage}-new.png`);
  const info=await page.evaluate(()=>({stage:level+1,loaded:[...renderer.trialScenes.originals.keys()],failures:renderer.trialScenes.failures,paging:window.newArtTrialPaging,glError:renderer.gl.getError(),firstFire:window.CONTRA_FIRST_FIRE_CANDIDATE,wideAudit:window.unifiedWideAudit||window.wideAudit083}));report.stages.push(info);console.log(JSON.stringify(info));
  await page.evaluate(()=>{setNewArtTrial(false);paint();paint();});
  await shot(`stage-${stage}-restored.png`);
 }
}catch(e){report.errors.push(e.stack);console.log(e.stack);}finally{fs.writeFileSync(path.join(Q,'report.json'),JSON.stringify(report,null,2));await browser?.close();server.close();process.exitCode=report.errors.length?1:0;}})();
