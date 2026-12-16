const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder,routes})=>{
 if(folder.includes('-battle'))return require('./base124.cjs')({app,win,folder,routes});
 if(folder.includes('-live'))return require('./live-v117.cjs')({app,win,folder});
 if(folder.includes('-timing'))return require('./time-v115.cjs')({app,win,folder,routes});
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n)),report={};
 const snap=async name=>{await wait(36);const img=await win.webContents.capturePage();fs.writeFileSync(path.join(folder,name+'.jpg'),img.resize({width:960}).toJPEG(90))};
 try{
 if(folder.endsWith('-skip'))await run('window.testSkip111=true');win.show();win.setContentSize(folder.includes("phone")?2400:1920,1080);
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i===200){await snap('startup');report.boot=await run("([document.body.innerText.slice(0,400),window.campaign059?.ready,typeof renderAssetsReady,window.resourceBootMetrics,window.newArtTrialAudit,performance.getEntriesByType('resource').slice(-5).map(a=>a.name)])")}if(i>1600)throw Error('boot timeout');await wait(100)}
await run(`(async()=>{if(!window.mobileTouch076)window.CONTRA_PC_FULL_ATLAS=true;verifying=true;transitionFastForwardEnabled=true;window.checkpoints111=[];window.skipTest111=location.search.includes('skip111')||Boolean(window.testSkip111);window.testKeys111=[];window.trace109=[];window.skip109=0;window.count109={};setNewArtTrial(true);await campaign059.start(0,'campaign','red');paused=true;})()`);

if(folder.includes('direct')){
 report.mix=await run(`(async()=>{
  const set=(id,value)=>{const e=$(id);e.value=value;for(const t of ['input','change'])e.dispatchEvent(new Event(t))};
  set('volume',0);set('sfx-volume',80);
  const a=[audio.volume,audio.sfxVolume];set('volume',70);set('sfx-volume',0);
  await campaign059.persist(false);return [a,[audio.volume,audio.sfxVolume],campaign059.profile.settings];
 })()`);
 for(const st of [5,6]){
  await run(`(async()=>{await campaign059.start(${st-1},'practice','blue');paused=true;await renderer.trialScenes.apply(${st});paint()})()`);
  report[st]=await run(`(()=>{const trace=[];for(let i=0;i<2400;i++){nes.buttonDown(1,7);if(i%60===0)nes.buttonDown(1,0);else nes.buttonUp(1,0);if(i%6===0)nes.buttonDown(1,1);else nes.buttonUp(1,1);tick();if(i%12===0){paint();trace.push([level+1,frame,renderer.wholeStats?.origin?.x,renderer.gl.getError()])}}return trace})()`);
  await snap('direct'+st);
 }
 report.speed=await run(`(async()=>{
  const results=[];
  for(const native of [true,false]){
   await campaign059.start(4,'practice','blue');
   const raf=window.requestAnimationFrame,old=window.native122;
   try{
    window.requestAnimationFrame=()=>0;window.native122=native;paused=false;previous=1000;lag=0;
    const start=frame;
    for(let n=1;n<=120;n++)loop(1000+n*1000/120);
    results.push([native,frame-start]);
   }finally{paused=true;window.requestAnimationFrame=raf;window.native122=old}
  }
  return results;
 })()`);
 return;
}
if(folder.endsWith('-alt')||folder.endsWith('-alt-dev')){
 const inputs=JSON.parse(fs.readFileSync(path.join(folder,'../../verification-current/stage1-r6-runtime/stage1-inputs.json'),'utf8'));
 await run("(async()=>{await campaign059.start(0,'practice','blue');paused=true;document.body.dataset.display='stretch';await renderer.trialScenes.apply(1);paint()})()");
 for(let n=0;n<1400;n++)inputs.push([7,...(n%6===0?[1]:[]),...(n%30===0?[0]:[])]);
 let step=30;for(let n=0;n<inputs.length;n+=step){
 const stepSize=n>=2700&&n<2892?2:30;step=stepSize;
 const info=await run(`(()=>{deferFramePaint=true;try{for(const h of ${JSON.stringify(inputs.slice(n,n+step))}){for(let k=0;k<8;k++)h.includes(k)?nes.buttonDown(1,k):nes.buttonUp(1,k);tick()}}finally{deferFramePaint=false}paint();return {x:renderer.wholeStats.origin.x,rows:renderer.wholeTileStates106.filter(t=>t.layered&&!t.surface).map(t=>[t.x,t.y,t.id]),draw:actors.enemiesDrawn.map(a=>[a.index,a.x,a.y])}})()`);
 report[n+step]=info;if(n>=1800)await snap('alt-'+(n+step));
 }
 return;
}
const windowSkip=await run("skipTest111");const base=routes||path.join(__dirname,'campaign-inputs');const seed=JSON.parse(fs.readFileSync(path.join(base,'initial-seed.json'),'utf8'));await run(`(()=>{createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;
window.draw111=[];window.cost111={};
const old=actors.drawCampaignFrame;
actors.drawCampaignFrame=function(c,n,p,s){draw111.push([s.source,s.index,p.x,p.y,p.w,p.h,s.x,s.y,s.w,s.h,p.id,s.slot]);return old.apply(this,arguments)};
if(${folder.includes('stretch')})document.body.dataset.display='stretch';setWidescreenAspect('auto',false);paint()})()`);
for(let stage=1;stage<=8;stage++){const inputs=JSON.parse(fs.readFileSync(path.join(base,stage+'.json'),'utf8')).inputs;let transitionCount=0;const seenStates=new Set();let step=30;
 for(let at=0;at<inputs.length;at+=step){
 const dense=true;
 step=stage===4&&at>=4500&&at<4710||stage===3&&at>=4310&&at<4400?2:at>=780&&at<900?2:12;
 const row=await run(`(()=>{deferFramePaint=true;try{for(const h of ${JSON.stringify(inputs.slice(at,at+step))}){if(skip109>0){skip109--;continue}const f=frame;
 const force=skipTest111&&nes.cpu.mem[0x2c]===9&&level<7&&!testKeys111[level];
 if(force){const key=Object.keys(bindings).find(k=>bindings[k]===(level%2?pad.BUTTON_A:pad.BUTTON_START));keys.add(key);testKeys111[level]=key;}
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);const t=performance.now();tick();
 if(force)keys.delete(testKeys111[level]);
 if(nativeControlReady048()&&!checkpoints111[level])checkpoints111[level]={frame,remaining:nes.cpu.mem[0x32]+1,ram:Array.from(nes.cpu.mem.slice(0,2048))};
 const ms=performance.now()-t,m=nes.cpu.mem,k=[level+1,m[0x18],m[0x2c],gameplayPresentationActive()].join("/");if(trace109.at(-1)?.k!==k||frame-f>1)trace109.push({k,f,ms,advance:frame-f});skip109=frame-f-1;if(cardFrames109>0&&cardFrames109<=84){let s=nes.cpu.mem[0x30]+(nes.cpu.mem[0x2c]===10?1:0);count109[s]=(count109[s]||0)+1}}}finally{deferFramePaint=false}draw111.length=0;paint();const m=nes.cpu.mem,p=ContraJP.getPlayer(nes.ppu),s=p&&actors.resolve(nes,p);
return{boss132:renderer.wholeStats?.boss,center132:Array.from({length:6},(_,i)=>nes.ppu.bgTileContext[(80+8*i)*320+160]),gl:renderer.gl.getError(),trial:window.newArtTrialAudit,paging:window.newArtTrialPaging,guardian:renderer.stateStats066?.guardian,en:actors.enemiesDrawn.map(v=>[v.slot,v.index,v.x,v.y,v.w,v.h]),aim:m[0xc2],pose:s&&[s.index,s.flip,p.x,p.y,p.w,p.h,s.x,s.y,s.w,s.h,s.source],shots:Array.from({length:8},(_,i)=>ContraJP.getEntity(nes.ppu,i+2)).map(p=>p&&[p.x+p.w/2,p.y+p.h/2,p.w,p.h]),t:window.launch128?.audit, mouths:renderer.stateStats066?.wallMouths,spike:renderer.stateStats066?.spike075,tiles:[160,192].map(x=>Array.from({length:8},(_,i)=>nes.ppu.bgTileContext[(176+(i>>2)*8)*320+x+32+(i%4)*8])),draw:draw111,mem:[0x90,0xa0,0xa4,0xb2,0xb4,0x31a].map(i=>nes.cpu.mem[i]),px117:nes.cpu.mem[0x334],origin117:renderer.wholeStats?.origin,feetAudit:window.contactAudit111,leaves:window.canopyAudit111,arms:window.armAudit111,feet:nes.cpu.mem[0x31a]+17,air:nes.cpu.mem[0xa0]||nes.cpu.mem[0xa4],player:actors.lastDraw?.label,x:camera.x,y:camera.y,crowns:fxClaude.audit?.crowns,active:gameplayPresentationActive(),frame,mode:nes.cpu.mem[0x18],routine:nes.cpu.mem[0x2c],level:level+1,bank:nes.mmap.toJSON().jpChrBanks[0]}})()`);
 if(dense){
 const id=stage+'-'+at;
 if(stage>=2&&stage<=4)row.details=await run('([renderer.stateStats066?.exit,renderer.stateStats066?.guardian?.destroyedCells?.length,document.body.dataset.display,renderer.wholeStats?.boss,nes.ppu.bgTileContext[128*320+160],nes.ppu.bgTileContext[104*320+160],renderer.baseGridStats?.segments,actors.lastDraw?.index])');
 if(stage===1&&at===900)row.projection=await run("([document.body.dataset.display,window.wideAudit083?.branch,screen.parentElement.clientHeight,screen.parentElement.clientWidth,nativeForeground088.width])");
 report[id]=row;
 const close=row.shots.some(a=>a&&Math.hypot(a[0]-row.px117,a[1]-row.mem[5])<21);
 if((stage>=5&&at%1200===0)||(stage===2&&at>0&&at%96===0)||(stage===3&&at>=4340&&at%96<12)||(stage===4&&at>0&&at%96<12)||stage===1&&at===900){
 seenStates.add(row.aim);await snap(id);
 }
 }
}fs.writeFileSync(path.join(folder,'stage.txt'),String(stage));}
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.exit(0)}
};
