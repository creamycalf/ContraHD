const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder,routes})=>{
 if(folder.includes('-battle'))return require('./base124.cjs')({app,win,folder,routes});
 if(folder.includes('-live'))return require('./live-v117.cjs')({app,win,folder});
 if(folder.includes('-timing'))return require('./time-v115.cjs')({app,win,folder,routes});
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n)),report={};
 const snap=async name=>{await wait(27);const img=await win.webContents.capturePage();fs.writeFileSync(path.join(folder,name+'.jpg'),img.resize({width:960}).toJPEG(90))};
 try{
 if(folder.endsWith('-skip'))await run('window.testSkip111=true');win.show();win.setContentSize(folder.includes("phone")?2400:1920,1080);
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i===200){await snap('startup');report.boot=await run("([document.body.innerText.slice(0,400),window.campaign059?.ready,typeof renderAssetsReady,window.resourceBootMetrics,window.newArtTrialAudit,performance.getEntriesByType('resource').slice(-5).map(a=>a.name)])")}if(i>1600)throw Error('boot timeout');await wait(100)}
await run(`(async()=>{if(!window.mobileTouch076)window.CONTRA_PC_FULL_ATLAS=true;verifying=true;transitionFastForwardEnabled=true;window.checkpoints111=[];window.skipTest111=location.search.includes('skip111')||Boolean(window.testSkip111);window.testKeys111=[];window.trace109=[];window.skip109=0;window.count109={};setNewArtTrial(true);await campaign059.start(0,'campaign','red');paused=true;})()`);

const windowSkip=await run("skipTest111");const base=routes||path.join(__dirname,'campaign-inputs');const seed=JSON.parse(fs.readFileSync(path.join(base,'initial-seed.json'),'utf8'));await run(`(()=>{createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;
window.draw111=[];window.cost111={};
const old=actors.drawCampaignFrame;
actors.drawCampaignFrame=function(c,n,p,s){draw111.push([s.source,s.index,p.x,p.y,p.w,p.h,s.x,s.y,s.w,s.h,p.id,s.slot]);return old.apply(this,arguments)};
if(${folder.includes('stretch')})document.body.dataset.display='stretch';setWidescreenAspect('auto',false);paint()})()`);
await run(fs.readFileSync(path.join(__dirname,'probe143.js'),'utf8'));
for(let stage=1;stage<=8;stage++){const inputs=JSON.parse(fs.readFileSync(path.join(base,stage+'.json'),'utf8')).inputs;let transitionCount=0;const seenStates=new Set();let step=30;
 for(let at=0;at<inputs.length;at+=step){
 step=[3,6,7,8].includes(stage)?6:48;
 const row=await run(`(()=>{deferFramePaint=true;try{for(const h of ${JSON.stringify(inputs.slice(at,at+step))}){if(skip109>0){skip109--;continue}const f=frame;
 const force=skipTest111&&nes.cpu.mem[0x2c]===9&&level<7&&!testKeys111[level];
 if(force){const key=Object.keys(bindings).find(k=>bindings[k]===(level%2?pad.BUTTON_A:pad.BUTTON_START));keys.add(key);testKeys111[level]=key;}
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);const t=performance.now();tick();
 if(force)keys.delete(testKeys111[level]);
 if(nativeControlReady048()&&!checkpoints111[level])checkpoints111[level]={frame,remaining:nes.cpu.mem[0x32]+1,ram:Array.from(nes.cpu.mem.slice(0,2048))};
 const ms=performance.now()-t,m=nes.cpu.mem,k=[level+1,m[0x18],m[0x2c],gameplayPresentationActive()].join("/");if(trace109.at(-1)?.k!==k||frame-f>1)trace109.push({k,f,ms,advance:frame-f});skip109=frame-f-1;if(cardFrames109>0&&cardFrames109<=84){let s=nes.cpu.mem[0x30]+(nes.cpu.mem[0x2c]===10?1:0);count109[s]=(count109[s]||0)+1}}}finally{deferFramePaint=false}draw111.length=0;const t140=performance.now();paint();const m=nes.cpu.mem,p=ContraJP.getPlayer(nes.ppu),s=p&&actors.resolve(nes,p);
return level})()`);
 }fs.writeFileSync(path.join(folder,'stage.txt'),String(stage));}
 report.data=await run('({events143,draws143,display:document.body.dataset.display,gl:renderer.gl.getError(),trial:window.newArtTrialAudit})');
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.exit(0)}
};
