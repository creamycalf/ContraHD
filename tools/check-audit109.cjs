const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder,routes})=>{
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n)),report={};
 const snap=async name=>{await wait(36);const img=await win.webContents.capturePage();fs.writeFileSync(path.join(folder,name+'.jpg'),img.resize({width:960}).toJPEG(90))};
 try{
 win.show();win.setContentSize(1920,1080);
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>1200)throw Error('boot timeout');await wait(100)}
await run(`(async()=>{verifying=true;transitionFastForwardEnabled=true;window.trace109=[];window.skip109=0;window.count109={};setNewArtTrial(true);await campaign059.start(0,'campaign','blue');paused=true;})()`);
const base=routes||path.join(__dirname,'campaign-inputs');const seed=JSON.parse(fs.readFileSync(path.join(base,'initial-seed.json'),'utf8'));await run(`(()=>{createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;document.body.dataset.display='stretch';setWidescreenAspect('auto',false);paint()})()`);
for(let stage=1;stage<=8;stage++){const inputs=JSON.parse(fs.readFileSync(path.join(base,stage+'.json'),'utf8')).inputs;let transitionCount=0;const seenStates=new Set();for(let at=0;at<inputs.length;at+=30){const row=await run(`(()=>{deferFramePaint=true;try{for(const h of ${JSON.stringify(inputs.slice(at,at+30))}){if(skip109>0){skip109--;continue}const f=frame;for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);const t=performance.now();tick();const ms=performance.now()-t,m=nes.cpu.mem,k=[level+1,m[0x18],m[0x2c],gameplayPresentationActive()].join("/");if(trace109.at(-1)?.k!==k||frame-f>1)trace109.push({k,f,ms,advance:frame-f});skip109=frame-f-1;if(cardFrames109>0&&cardFrames109<=84){let s=nes.cpu.mem[0x30]+(nes.cpu.mem[0x2c]===10?1:0);count109[s]=(count109[s]||0)+1}}}finally{deferFramePaint=false}paint();return{x:camera.x,y:camera.y,crowns:fxClaude.audit?.crowns,active:gameplayPresentationActive(),frame,mode:nes.cpu.mem[0x18],routine:nes.cpu.mem[0x2c],level:level+1,bank:nes.mmap.toJSON().jpChrBanks[0]}})()`);
 if([1,3,5,7,8].includes(stage)&&row.active&&row.level===stage){
 const frequent=row.routine!==4||at>inputs.length-2400;
 if(at%(frequent?90:300)===0){
 const id=stage+'-'+String(at).padStart(5,'0');
 report[id]=row;await snap(id);
 }
 }
 }
 report.trace=await run('trace109');fs.writeFileSync(path.join(folder,'progress.json'),JSON.stringify(report));
 }
 report.control=await run("({counts:count109,stats:transitionStats048,mode:campaign059.profile.run.mode,level,fit:[...$('display-fit').options].map(x=>x.value)})");
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.exit(0)}
};