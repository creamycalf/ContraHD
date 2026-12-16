const fs=require('fs'),path=require('path'),cp=require('child_process'),{chromium}=require('playwright'),{createDevServer}=require('./serve-dev.cjs');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-current/seven-hud-sky-menu');
(async()=>{fs.mkdirSync(Q,{recursive:true});const server=createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});const report={scope:'Actual practice-menu entries, same frozen native frame before/after HUD-band painting repair. Not full route, collisions or performance acceptance.',cases:[],errors:[]};try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});page.on('pageerror',e=>report.errors.push(e.message));await page.addInitScript(()=>{CONTRA_NEW_ART_TRIAL_DEFAULT=true;CONTRA_WIDE_LAYOUT_DEFAULT=true;CONTRA_PC_FULL_ATLAS=true;});await page.goto(`http://127.0.0.1:${server.address().port}/pc-app/preview.html`);await page.waitForFunction(()=>campaign059?.ready&&renderAssetsReady,null,{timeout:180000});
 const old=cp.execFileSync('git',['show','fb1cedd:pc-app/campaign-whole-v020.js'],{cwd:R,encoding:'utf8'}),a=old.indexOf(' buildWholeState(ppu,s,boss,origin){'),z=old.indexOf('\n // Flood',a);
 await page.evaluate('window.beforeSky106=({'+old.slice(a,z)+'}).buildWholeState;');
 await page.evaluate(()=>{verifying=true;const previous=begin;begin=async(...a)=>{try{return await previous(...a);}finally{paused=true;}};});
 for(const stage of [1,5,6,7,8]){
  await page.evaluate(()=>campaign059.home());await page.click('#practice');await page.locator('#stage-grid .mission').nth(stage-1).click();await page.click('#launch-run');await page.waitForFunction(()=>started&&!booting&&paused);
  const row=await page.evaluate(()=>{document.body.dataset.display='stretch';setWidescreenAspect('auto',false);const before=JSON.stringify(nes.toJSON()),current=WholeCampaignRenderer.prototype.buildWholeState;let oldImage,newImage;
   try{WholeCampaignRenderer.prototype.buildWholeState=beforeSky106;paint();const c=$('stretch-screen'),x=c.getContext('2d');oldImage=c.toDataURL();const bg=document.createElement('canvas');bg.width=renderer.canvas.width;bg.height=renderer.canvas.height;bg.getContext('2d').drawImage(renderer.canvas,0,0);window.oldSkyBackground106=bg.toDataURL();
    WholeCampaignRenderer.prototype.buildWholeState=current;paint();newImage=c.toDataURL();return {stage:level+1,frame,readOnly:before===JSON.stringify(nes.toJSON()),gl:renderer.gl.getError(),oldBackground:oldSkyBackground106,newBackground:renderer.canvas.toDataURL(),raster:renderer.stretchRaster106};
   }finally{WholeCampaignRenderer.prototype.buildWholeState=current;}
  });
  for(const name of ['oldBackground','newBackground']){fs.writeFileSync(path.join(Q,`stage${stage}-${name}.png`),Buffer.from(row[name].split(',')[1],'base64'));delete row[name];}
  await page.screenshot({path:path.join(Q,`stage${stage}-after.png`)});report.cases.push(row);
 }
 report.passed=report.cases.length===5&&report.errors.length===0&&report.cases.every(x=>x.readOnly&&!x.gl);
}catch(e){report.errors.push(String(e.stack||e));report.passed=false;}finally{fs.writeFileSync(path.join(Q,'report.json'),JSON.stringify(report,null,2));await browser.close();server.close();}console.log(JSON.stringify(report));})().catch(e=>{console.error(e);process.exitCode=1;});
