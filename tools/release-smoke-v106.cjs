/* Actual packaged Electron entry smoke. Input/session checks are separate. */
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');
module.exports=async({app,win,folder})=>{fs.mkdirSync(folder,{recursive:true});const run=s=>win.webContents.executeJavaScript(s),report={scope:'Actual v106 executable/resources, eight practice openings and two device aspects; no campaign/Boss clearance claim.',cases:[],errors:[]};try{
 for(let n=0;!await run('window.campaign059?.ready&&renderAssetsReady');n++){if(n>900)throw Error('Package boot timeout');await new Promise(r=>setTimeout(r,100));}
 win.webContents.debugger.attach('1.3');
 for(let stage=1;stage<=8;stage++){
  await run(`(async()=>{verifying=true;await campaign059.start(${stage-1},'practice','blue');paused=true;paint();})()`);
  for(const [width,height]of [[1280,720],[1680,720]]){
   await win.webContents.debugger.sendCommand('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false});
   const r=await run(`(()=>{setWidescreenAspect('auto',false);const before=Array.from(nes.cpu.mem.slice(0,2048));paint();return{stage:level+1,layout:widescreenLayoutAudit,sides:projectionSidesAudit,art:newArtTrialAudit,uniform:window.uniformOriginalArtStages,sideError:window.projectionSceneryError106||null,readOnly:before.every((v,i)=>v===nes.cpu.mem[i]),gl:renderer.gl.getError(),foreground:actors.lastDraw};})()`);
   assert.equal(r.stage,stage);assert.ok(r.readOnly);assert.equal(r.gl,0);assert.equal(r.sideError,null);if([2,3,4].includes(stage))assert.ok(r.sides?.drawn);if([1,8].includes(stage))assert.deepEqual(r.uniform,[1,8]);assert.equal(Object.keys(r.art?.failures||{}).length,0);
   r.width=width;r.height=height;r.file=`stage${stage}-${width}x${height}.png`;fs.writeFileSync(path.join(folder,r.file),(await win.webContents.capturePage()).toPNG());report.cases.push(r);
  }
 }
 report.passed=true;
}catch(e){report.passed=false;report.errors.push(String(e.stack||e));}fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.quit();};
