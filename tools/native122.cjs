const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder,routes})=>{
 if(folder.includes('-battle'))return require('./battle117.cjs')({app,win,folder,routes});
 if(folder.includes('-live'))return require('./live-v117.cjs')({app,win,folder});
 if(folder.includes('-timing'))return require('./time-v115.cjs')({app,win,folder,routes});
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n)),report={};
 const snap=async name=>{await wait(36);const img=await win.webContents.capturePage();fs.writeFileSync(path.join(folder,name+'.jpg'),img.resize({width:960}).toJPEG(90))};
 try{
 if(folder.endsWith('-skip'))await run('window.testSkip111=true');win.show();win.setContentSize(1920,1080);
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>1200)throw Error('boot timeout');await wait(100)}
await run(`(async()=>{window.CONTRA_PC_FULL_ATLAS=true;verifying=true;transitionFastForwardEnabled=true;window.checkpoints111=[];window.skipTest111=location.search.includes('skip111')||Boolean(window.testSkip111);window.testKeys111=[];window.trace109=[];window.skip109=0;window.count109={};setNewArtTrial(true);await campaign059.start(0,'campaign','blue');paused=true;})()`);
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
document.body.dataset.display='stretch';setWidescreenAspect('auto',false);paint()})()`);
for(let stage=1;stage<=8;stage++){const inputs=JSON.parse(fs.readFileSync(path.join(base,stage+'.json'),'utf8')).inputs;let transitionCount=0;const seenStates=new Set();for(let at=0;at<inputs.length;at+=30){const row=await run(`(()=>{deferFramePaint=true;try{for(const h of ${JSON.stringify(inputs.slice(at,at+30))}){if(skip109>0){skip109--;continue}const f=frame;
 const force=skipTest111&&nes.cpu.mem[0x2c]===9&&level<7&&!testKeys111[level];
 if(force){const key=Object.keys(bindings).find(k=>bindings[k]===(level%2?pad.BUTTON_A:pad.BUTTON_START));keys.add(key);testKeys111[level]=key;}
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);const t=performance.now();showHD=false;try{tick()}finally{showHD=true}
 if(force)keys.delete(testKeys111[level]);
 if(nativeControlReady048()&&!checkpoints111[level])checkpoints111[level]={frame,remaining:nes.cpu.mem[0x32]+1,ram:Array.from(nes.cpu.mem.slice(0,2048))};
 const ms=performance.now()-t,m=nes.cpu.mem,k=[level+1,m[0x18],m[0x2c],gameplayPresentationActive()].join("/");if(trace109.at(-1)?.k!==k||frame-f>1)trace109.push({k,f,ms,advance:frame-f});skip109=frame-f-1;if(cardFrames109>0&&cardFrames109<=84){let s=nes.cpu.mem[0x30]+(nes.cpu.mem[0x2c]===10?1:0);count109[s]=(count109[s]||0)+1}}}finally{deferFramePaint=false}draw111.length=0;paint();return{draw:draw111,mem:[0x90,0xa0,0xa4,0xb2,0xb4,0x31a].map(i=>nes.cpu.mem[i]),px117:nes.cpu.mem[0x334],origin117:renderer.wholeStats?.origin,feetAudit:window.contactAudit111,leaves:window.canopyAudit111,arms:window.armAudit111,feet:nes.cpu.mem[0x31a]+17,air:nes.cpu.mem[0xa0]||nes.cpu.mem[0xa4],player:actors.lastDraw?.label,x:camera.x,y:camera.y,crowns:fxClaude.audit?.crowns,active:gameplayPresentationActive(),frame,mode:nes.cpu.mem[0x18],routine:nes.cpu.mem[0x2c],level:level+1,bank:nes.mmap.toJSON().jpChrBanks[0]}})()`);
 if(row.mode===6&&folder.endsWith('-movie')){
 report.movie=await require('./film-v116.cjs')(run,folder);return;
}
if(row.mode===6){
 const a=await run("({phase:nes.cpu.mem[0x19],art:ending048.last,hd:presentationFlowStats063.branch,frame,thanks:window.endingThanksAudit108})");
 (report.film??=[]).push(a);
 if(a.phase<5||a.phase===5&&a.thanks?.musicElapsed<2){
  await snap('film'+a.frame);
  if(a.phase<5&&at%120===0){
   await run("document.body.dataset.display='original';setWidescreenAspect('auto',false);paint()");
   await snap('film'+a.frame+'-original');
   await run("document.body.dataset.display='stretch';setWidescreenAspect('auto',false);paint()");
  }
 }
}
if(!windowSkip&&stage<=8&&row.active&&row.level===stage){
 (report.feet??=[]).push([stage,at,row.frame,row.feetAudit,row.mem,row.player,row.px117,row.origin117]);
 const extra=folder.includes('-extra');
 if(extra?({1:[3630,3660],3:[720,1470,2670,3270,4140],5:[6300,6330],7:[1080,1110,1140,1170,1200],8:[1350,1380,1410]}[stage]||[]).includes(at):stage===8&&at>=3420&&at<3870||row.feetAudit?.standing&&[840,1230,1290,2340,2910,3180].includes(at)||at%300===0||stage===1&&at%60===0||stage===3&&at%30===0||stage===7&&[1110,1140,1170,4920,5400].includes(at)||stage===1&&at===3630||stage===5&&[6300,6330].includes(at)||stage===8&&at===1380||stage===3&&at===3540){
 const id=stage+'-'+String(at).padStart(5,'0');
 report[id]={...row,stats:await run('({cells:level===0?renderer.wholeTileStates106?.filter(t=>t.layered&&!t.surface).map(t=>[t.x,t.y,t.id,t.mx,t.my,t.occupied,t.continuous]):[],wind:window.breezeAudit112,door:window.hatchAudit112,gl:renderer.gl.getError(),tiles:(()=>{const p=nes.ppu,base=p.f_bgPatternTable?256:0,rows=[];for(let y=16;y<192;y+=8){const row=[];for(let x=64;x<224;x+=8){const id=p.bgTileContext[y*320+x+32];row.push(id)}rows.push(row)}return rows})(),states:renderer.stateStats066,jaw:renderer.jawCells,overlay:!!renderer.jawOverlay106,heart:renderer.heart066,origin:renderer.wholeStats.origin})')};await snap(id);
 {const u=await run("raw.toDataURL()");fs.writeFileSync(path.join(folder,id+'.png'),Buffer.from(u.split(',')[1],'base64'))}
 if(!report['guide'+stage]&&row.feetAudit?.standing&&row.player==='source-pose-hd'){
  await run(`(()=>{const c=document.createElement('canvas');c.id='guide115';c.width=1024;c.height=960;c.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:15;pointer-events:none';screen.parentElement.append(c);const x=c.getContext('2d'),r=contactAudit111;x.fillStyle='#00fdf7';x.fillRect(0,r.foot*4,1024,2);if(r.bottom){x.fillStyle='#ff9354';x.fillRect(0,r.bottom*4,1024,2)}})()`);
  await snap('guide'+stage);await run("document.getElementById('guide115').remove()");report['guide'+stage]=id;
 }
 if(extra||stage===3&&[1470,3270,4140].includes(at)||at===1200||stage===7&&[1110,1140,1170,4920,5400].includes(at)||stage===1&&at===3630||stage===5&&[6300,6330].includes(at)||stage===8&&at===1380||stage===3&&at===3540){
 const change=mode=>run(`(()=>{document.body.dataset.display='${mode}';paint();return frame})()`);
 await change('original');await snap(id+'-original');await change('stretch');
 }
 }
 }
 }
 report.trace=await run('trace109');fs.writeFileSync(path.join(folder,'progress.json'),JSON.stringify(report));
 }
 report.ending=[];
 for(let n=0;n<6000;n+=30){
  const item=await run(`(()=>{deferFramePaint=true;try{for(let k=0;k<30;k++)tick()}finally{deferFramePaint=false}paint();
   const m=nes.cpu.mem;
   return {frame,mode:m[0x18],phase:m[0x19],flow:presentationFlowStats063.branch,art:ending048.last,ready:ending048.ready,error:ending048.error,thanks:window.endingThanksAudit108,fx:fxClaude.error}})()`);
  report.ending.push(item);
  if(item.mode!==6)break;
  if(item.phase===6&&n%180===0)await snap('tail'+n);
  const label=item.phase<5?'film':'credits';
  if(item.phase<5&&n%90===0||item.phase<5&&item.art.explosions>0||item.phase===5&&n%240===0){
   await snap(label+n);
   if(item.phase<5||n%960===0){
    await run("document.body.dataset.display='original';setWidescreenAspect('auto',false);paint()");
    await snap(label+n+'-original');
    await run("document.body.dataset.display='stretch';setWidescreenAspect('auto',false);paint()");
   }
  }
 }
 report.control=await run("({uploads:window.uploaded115,checkpoints:checkpoints111,testKeys:testKeys111,grass:window.grassAudit111,bands:window.bandAudit111,load:window.earlyLoad111,loadError:window.preloadError111,counts:count109,stats:transitionStats048,mode:campaign059.profile.run.mode,level,fit:[...$('display-fit').options].map(x=>x.value)})");
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.exit(0)}
};