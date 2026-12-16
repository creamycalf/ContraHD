/* Supplemental checks with a disposable profile. Same page and runtime as R2. */
const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder,routes})=>{
 fs.mkdirSync(folder,{recursive:true});
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n));
 const report={practice:[],ending:[],errors:[]};
 win.webContents.on('console-message',(_,l,m)=>{if(l>=3)report.errors.push(m)});
 const snap=async name=>{await wait(80);fs.writeFileSync(path.join(folder,name+'.jpg'),(await win.webContents.capturePage()).resize({width:960}).toJPEG(94))};
 try{
  win.show();win.setContentSize(1920,1080);
  for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>1200)throw Error('timeout');await wait(100)}
  await run("verifying=true;window.CONTRA_PC_FULL_ATLAS=true;setNewArtTrial(true);document.body.dataset.display='stretch';setWidescreenAspect('auto',false)");
  const base=routes||path.join(__dirname,'campaign-inputs');
  for(let stage=1;stage<=8;stage++){
   const row=await run(`(async()=>{await campaign059.start(${stage-1},'practice','blue');paused=true;paint();return {stage:level+1,preload:stageResourcePreloadAudit106,gl:renderer.gl.getError(),fx:fxClaude.audit,error:fxClaude.error||null}})()`);
   report.practice.push(row);await snap('opening-'+stage);
   if([1,5].includes(stage)){
    row.motion=await run("(()=>{const was=clock;clock+=0.74;paint();const result={audit:fxClaude.audit,error:fxClaude.error||null,leaves:window.canopyAudit111};clock=was;return result})()");
    await snap('motion-'+stage);
    await run("document.body.dataset.display='original';paint()");await snap('original-'+stage);
    await run("document.body.dataset.display='stretch';paint()");
   }
  }
  const seed=JSON.parse(fs.readFileSync(path.join(base,'initial-seed.json'),'utf8'));
  const route=Array.from({length:8},(_,i)=>JSON.parse(fs.readFileSync(path.join(base,(i+1)+'.json'),'utf8')).inputs).flat();
  await run(`(async()=>{await campaign059.start(0,'campaign','blue');paused=true;createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;window.routeExtra=${JSON.stringify(route)};paint()})()`);
  for(let n=0;n<170;n++){
   const result=await run(`(async()=>{
    const m=nes.cpu.mem,phase=m[0x19],mode=m[0x18];
    deferFramePaint=true;
    try{for(let i=0;i<(mode===6?100:600);i++){
     const h=routeExtra[frame]||[];
     for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
     tick();
     if((m[0x18]===6||mode===6)&&(mode!==m[0x18]||phase!==m[0x19]))break;
    }}finally{deferFramePaint=false}
    paint();return {frame,mode:m[0x18],phase:m[0x19],thanks:window.endingThanksAudit108}
   })()`);
   if(result.mode===6){
    const last=report.ending.at(-1);
    if(!last||last.phase!==result.phase||result.frame-last.frame>=600||result.thanks?.complete){
     report.ending.push(result);await snap('end-'+result.frame);
    }
    if(result.thanks?.complete)break;
   }else if(report.ending.length)break;
  }
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.exit(0)}
};
