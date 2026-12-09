const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{createDevServer}=require('./serve-dev.cjs');const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-current',process.env.CONTRA_ACCEPT_FOLDER||'seven-live-routes');fs.mkdirSync(Q,{recursive:true});
const stages=(process.argv.find(x=>x.startsWith('--stages='))?.split('=')[1]||'2,4,1,3,5,6,7,8').split(',').map(Number);
(async()=>{const s=createDevServer();await new Promise(r=>s.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});const report={scope:'Actual practice-menu stage selection and live-core controller buttons. Forecast snapshots restored only into a disposable native planner, never the live core. Not a continuous campaign.',cases:(fs.existsSync(path.join(Q,'report.json'))?JSON.parse(fs.readFileSync(path.join(Q,'report.json'))).cases:[]).filter(x=>!stages.includes(x.stage)),errors:[]};try{
 const p=await b.newPage({viewport:{width:1280,height:720}});p.on('pageerror',e=>report.errors.push(String(e)));await p.addInitScript(()=>{window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;});await p.goto(`http://127.0.0.1:${s.address().port}/pc-app/preview.html`);await p.waitForFunction(()=>window.campaign059?.ready&&renderAssetsReady,null,{timeout:180000});await p.addScriptTag({path:path.join(R,'tools/acceptance-controller-v106.js')});await p.evaluate(j=>window.acceptJumpReference106=j,JSON.parse(fs.readFileSync(path.join(R,'verification-current/v106-practice-input/stage3-reference-jumps.json'))).jumps);
 for(const stage of stages){
  await p.addScriptTag({path:path.join(R,'tools/acceptance-controller-v106.js')});
  await p.evaluate(()=>{verifying=true;campaign059.home();});await p.click('#practice');await p.locator('#stage-grid .mission').nth(stage-1).click();await p.click('#launch-run');await p.waitForFunction(stage=>!booting&&started&&nes.cpu.mem[0x30]===stage-1,stage,{timeout:180000});
  await p.evaluate(stage=>{paused=true;window.acceptDriver106=makeAcceptanceDriver106(stage);window.acceptMovie106=[];window.acceptObserved106={deaths:[],respawns:[],weapons:[],actualStateRestores:0};const core=nes,restore=core.cpu.fromJSON.bind(core.cpu);core.cpu.fromJSON=function(...args){acceptObserved106.actualStateRestores++;return restore(...args);};},stage);
  if(stage===6){await p.evaluate(t=>window.acceptJumpReference6=t,JSON.parse(fs.readFileSync(path.join(R,'verification-current/v106-practice-input/stage6-reference-jumps.json'))).jumps);await p.evaluate(t=>window.acceptReference6=t,JSON.parse(fs.readFileSync(path.join(R,'verification-current/v106-practice-input/stage6-reference-trace.json'))).trace.filter(x=>x.a0===0&&x.a4===0&&x.c6===0));}
  const row={stage,menuStarted:true,shots:[],marks:[],bossReached:false,completed:false};let early=false,middle=false,boss=false,lastState=1,firstProgress=null,maxProgress=-Infinity,stagnant=0,startFrame=null,middlePending=null,bossPending=null;
  const shot=async label=>{
   if(stage===5&&label==='middle'&&process.env.CONTRA_DUMP_LAYERS==='1'){
    const dump=await p.evaluate(()=>({background:renderer.canvas.toDataURL(),foreground:nativeForeground088.toDataURL(),mechanism:renderer.mechanismOverlay066?.toDataURL(),truck:renderer.liveTruck066,stats:renderer.stateStats066,origin:renderer.wholeStats.origin,state:nes.toJSON()}));
    for(const k of ['background','foreground','mechanism'])if(dump[k]){fs.writeFileSync(path.join(Q,k+'.png'),Buffer.from(dump[k].split(',')[1],'base64'));delete dump[k];}
    fs.writeFileSync(path.join(Q,'middle-layer-state.json'),JSON.stringify(dump));
   }
   for(const [aspect,width,height]of [['16x9',1280,720],['21x9',1680,720]]){await p.setViewportSize({width,height});await p.evaluate(()=>paint());const file=`stage${stage}-${label}-${aspect}.png`;await p.screenshot({path:path.join(Q,file)});row.shots.push({file,aspect,label});}await p.setViewportSize({width:1280,height:720});};
  const routeStarted=Date.now();for(let batch=0;batch<18000;batch++){if(Date.now()-routeStarted>600000){row.blocked={reason:'Ten-minute controller route budget exceeded; continue independent checks.'};break;}
   const mark=await p.evaluate(({stage,lastState})=>{
    const plan=acceptDriver106.plan(frame),m=nes.cpu.mem,initialFrame=frame;let bossReached=false,state=lastState;deferFramePaint=true;
    try{for(let k=0;k<plan.count;k++){
     const h=plan.buttons(k);for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);acceptMovie106.push(h);tick();
     if(m[0x90]===2&&state!==2)acceptObserved106.deaths.push(frame);if(m[0x90]===1&&state===2)acceptObserved106.respawns.push(frame);state=m[0x90];if(!acceptObserved106.weapons.includes(m[0xaa]))acceptObserved106.weapons.push(m[0xaa]);
     const bounds={1:12,3:8,5:19,6:12,7:14,8:10};bossReached=[2,4].includes(stage)?!!(m[0x40]&128):m[0x64]>=bounds[stage];
     if(m[0x30]!==stage-1||m[0x38])break;
    }}finally{deferFramePaint=false;}paint();return{frame,advanced:frame-initialFrame,nativeStage:m[0x30]+1,screen:m[0x64],x:m[0x334],y:m[0x31a],progress:acceptDriver106.progress(),state,bossReached,remaining:m[0x32]+1,over:m[0x38],plan:plan.method,shotCount:window.projectileVisibilityAudit?.count||0,weapon:m[0xaa],nativeShots:Array.from({length:8},(_,i)=>ContraJP.getEntity(nes.ppu,i+2)).filter(Boolean).length,forecast:plan.forecast?{score:plan.forecast.score,dead:plan.forecast.dead,advanced:plan.forecast.advanced,c:plan.forecast.c}:null};
   },{stage,lastState});lastState=mark.state;row.marks.push(mark);if(startFrame===null)startFrame=mark.frame;if(firstProgress===null)firstProgress=mark.progress;
   if(!row.flightShot&&mark.frame-startFrame>=120&&mark.shotCount&&mark.nativeShots){row.flightShot=`stage${stage}-flying-shot.png`;row.flightWeapon=mark.weapon;await p.screenshot({path:path.join(Q,row.flightShot)});}
   if(!early&&mark.frame-startFrame>=([2,4].includes(stage)?240:0)){await shot('early');early=true;}
   const count=await p.evaluate(stage=>renderer.worldStages[stage-1].screen_count,stage),mid=(stage===3?(count-1)*240:count*256)*.45;
   if(!middle&&mark.progress>=mid){if(middlePending===null)middlePending=mark.frame;if(mark.frame-middlePending>=([2,4].includes(stage)?120:0)){await shot('middle');middle=true;}}
   if(mark.bossReached&&!boss){if(bossPending===null)bossPending=mark.frame;row.bossReached=true;if(mark.frame-bossPending>=([2,4].includes(stage)?180:0)){await shot('boss');boss=true;}}
   if(mark.nativeStage!==stage){row.completed=true;break;}
   if(row.bossReached&&boss)break;
   if(mark.progress>maxProgress+2){maxProgress=mark.progress;stagnant=0;}else stagnant+=mark.advanced;
   if(stagnant>1500&&!row.bossReached||mark.over||mark.frame>25000){row.blocked={reason:mark.over?'native game over':'no spatial progress for1500 native frames',mark};break;}
   if(stage===3&&mark.advanced>16||batch%(stage===3?120:10)===0)console.log(JSON.stringify({stage,batch,frame:mark.frame,progress:mark.progress,boss:row.bossReached,lives:mark.remaining}));
  }
  row.observed=await p.evaluate(()=>acceptObserved106);row.sourceMode='stretch';fs.writeFileSync(path.join(Q,`stage${stage}-inputs.json`),JSON.stringify(await p.evaluate(()=>acceptMovie106)));row.accepted=row.bossReached&&row.shots.length===6&&row.observed.actualStateRestores===0;report.cases.push(row);fs.writeFileSync(path.join(Q,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({stage,boss:row.bossReached,completed:row.completed,shots:row.shots.length,blocked:row.blocked,observed:row.observed}));
 }
 report.passed=report.cases.length===8&&report.cases.every(x=>x.accepted)&&!report.errors.length;
 }catch(e){report.errors.push(String(e.stack||e));report.passed=false;}finally{fs.writeFileSync(path.join(Q,'report.json'),JSON.stringify(report,null,2));await b.close();s.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
