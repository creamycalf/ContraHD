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
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);const t=performance.now();tick();
 if(force)keys.delete(testKeys111[level]);
 if(nativeControlReady048()&&!checkpoints111[level])checkpoints111[level]={frame,remaining:nes.cpu.mem[0x32]+1,ram:Array.from(nes.cpu.mem.slice(0,2048))};
 const ms=performance.now()-t,m=nes.cpu.mem,k=[level+1,m[0x18],m[0x2c],gameplayPresentationActive()].join("/");if(trace109.at(-1)?.k!==k||frame-f>1)trace109.push({k,f,ms,advance:frame-f});skip109=frame-f-1;if(cardFrames109>0&&cardFrames109<=84){let s=nes.cpu.mem[0x30]+(nes.cpu.mem[0x2c]===10?1:0);count109[s]=(count109[s]||0)+1}}}finally{deferFramePaint=false}draw111.length=0;paint();return{draw:draw111,mem:[0x90,0xa0,0xa4,0xb2,0xb4,0x31a].map(i=>nes.cpu.mem[i]),px117:nes.cpu.mem[0x334],origin117:renderer.wholeStats?.origin,feetAudit:window.contactAudit111,leaves:window.canopyAudit111,arms:window.armAudit111,feet:nes.cpu.mem[0x31a]+17,air:nes.cpu.mem[0xa0]||nes.cpu.mem[0xa4],player:actors.lastDraw?.label,x:camera.x,y:camera.y,crowns:fxClaude.audit?.crowns,active:gameplayPresentationActive(),frame,mode:nes.cpu.mem[0x18],routine:nes.cpu.mem[0x2c],level:level+1,bank:nes.mmap.toJSON().jpChrBanks[0]}})()`);
 if(stage===5&&at>=6930&&at<=7200||stage===7&&at>=1650&&at<=1830||stage===8&&at>=3450&&at<=3660){
 const id=stage+'-'+at;
 report[id]=row;await snap(id);
}
}}
await run("campaign059.start(4,'campaign','blue').then(()=>{paused=true;releaseKeys()})");
report.respawn=[];
for(let n=0;n<1800;n+=12){
 const status=await run(`(()=>{deferFramePaint=true;try{for(let i=0;i<12;i++){nes.buttonDown(1,7);tick()}}finally{deferFramePaint=false}paint();return [frame,nes.cpu.mem[0x90],nes.cpu.mem[0xae],nes.cpu.mem[0x32],actors.lastDraw?.label]})()`);
 if(n>180&&status[2]>70&&status[1]===1){
  for(let j=0;j<40;j++){
   const v=await run("(()=>{tick();return [frame,nes.cpu.mem[0xae],actors.lastDraw?.label,!!ContraJP.getPlayer(nes.ppu)]})()");
   report.respawn.push(v);await snap('respawn'+j)
  }break
 }
}
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.exit(0)}
};