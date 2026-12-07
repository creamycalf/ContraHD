'use strict';
// One public new campaign; ordinary archived controller inputs. Never restore
// per-stage states, alter combat RAM, teleport or refill lives.
const fs=require('node:fs'),path=require('node:path');
module.exports=async({app,win,folder,routes})=>{
 fs.mkdirSync(folder,{recursive:true});const report={scope:'Packaged PC, one public new campaign, archived controller inputs, no state restores or combat writes',stages:[],errors:[],continuousCompleted:false};
 const run=code=>win.webContents.executeJavaScript(code);
 try{
  for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>900)throw Error('Boot timeout');await new Promise(r=>setTimeout(r,100));}
  await run('(async()=>{verifying=true;transitionFastForwardEnabled=false;await campaign059.start(0,"campaign","blue");paused=true;document.body.dataset.display="original";setNewArtTrial(true);await renderer.trialScenes.apply(1);paint();})()');
  if(process.argv.includes('--archived-initial-seed')){
   const seed=JSON.parse(fs.readFileSync(path.join(routes,'initial-seed.json'),'utf8'));
   await run(`(()=>{createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();})()`);
   report.scope='Packaged PC continuous rendering diagnostic: original archived initial stage1 seed once, then controller inputs through all stages, no later restores or combat writes. Separate from public new-campaign acceptance.';
   report.initialSeedRestores=1;
  }
  report.initial=await run('({stage:nes.cpu.mem[0x30]+1,lives:nes.cpu.mem[0x32]+1,x:nes.cpu.mem[0x334],y:nes.cpu.mem[0x31a],frame,active:campaign059.active})');
  for(let stage=1;stage<=8;stage++){
   const inputs=JSON.parse(fs.readFileSync(path.join(routes,stage+'.json'),'utf8')).inputs;
   if(stage===1&&process.argv.includes('--first-spawn-input-alignment')){
    // The old route spends35frames entering at x48 and drifting to x82.
    // Public new game starts already grounded at x48. Reproduce that missing
    // travel with ordinary RIGHT inputs; never change player/native state.
    const rightFrames=82-report.initial.x;if(rightFrames<0||rightFrames>35||report.initial.y!==100)throw Error('Unexpected public entry geometry');
    for(let f=0;f<35;f++)inputs[f]=f<rightFrames?[7]:[];
    report.inputAlignment={frames:35,rightFrames,targetX:82,reason:'Observed archived first35frames end at x82,y100; public entry already grounded. Only controller inputs changed.'};
   }
   const row={stage,frames:inputs.length,captures:[]};report.stages.push(row);
   let previous=0;
   for(const target of [...new Set([Math.floor(inputs.length*.2),Math.floor(inputs.length*.45),Math.floor(inputs.length*.7),Math.floor(inputs.length*.88),inputs.length])]){
    const part=inputs.slice(previous,target);previous=target;
    const state=await run(`(async()=>{deferFramePaint=true;try{for(const held of ${JSON.stringify(part)}){for(let b=0;b<8;b++)held.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);tick();if(frame%120===0)await new Promise(r=>setTimeout(r,0));}}finally{deferFramePaint=false;}await renderer.trialScenes.apply(level+1);paint();paint();return {nativeStage:nes.cpu.mem[0x30]+1,routine:nes.cpu.mem[0x2c],mode:nes.cpu.mem[0x18],lives:nes.cpu.mem[0x32]+1,gameOver:nes.cpu.mem[0x38],deaths:campaign059.stats.deaths,frame,newArtReady:renderer.trialScenes.originals.has(level+1),gl:renderer.gl.getError(),actor:actors.lastDraw,completed:campaign059.profile.run?.completed};})()`);
    const name=`stage-${stage}-frame-${target}.png`;fs.writeFileSync(path.join(folder,name),(await win.webContents.capturePage()).toPNG());row.captures.push({file:name,...state});
    fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));
    if(state.gameOver)throw Error('Game over at stage'+stage);
   }
   const end=row.captures.at(-1);row.advanced=end.nativeStage===stage+1||(stage===8&&end.completed);
   if(!row.advanced)throw Error('Archived route did not advance public new campaign at stage '+stage+'; retain real failure, no state correction');
  }
  report.continuousCompleted=report.stages.length===8&&report.stages.every(r=>r.advanced);
 }catch(e){report.errors.push(String(e.stack||e));}
 fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.quit();
};
