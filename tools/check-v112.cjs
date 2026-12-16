const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder,routes})=>{
 if(folder.includes('-timing'))return require('./time-v111.cjs')({app,win,folder,routes});
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n)),report={};
 const snap=async name=>{await wait(36);const img=await win.webContents.capturePage();fs.writeFileSync(path.join(folder,name+'.jpg'),img.resize({width:960}).toJPEG(90))};
 try{
 if(folder.endsWith('-skip'))await run('window.testSkip111=true');win.show();win.setContentSize(1920,1080);
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>1200)throw Error('boot timeout');await wait(100)}
await run(`(async()=>{window.CONTRA_PC_FULL_ATLAS=true;verifying=true;transitionFastForwardEnabled=true;window.checkpoints111=[];window.skipTest111=location.search.includes('skip111')||Boolean(window.testSkip111);window.testKeys111=[];window.trace109=[];window.skip109=0;window.count109={};setNewArtTrial(true);await campaign059.start(0,'campaign','blue');paused=true;})()`);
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
 const ms=performance.now()-t,m=nes.cpu.mem,k=[level+1,m[0x18],m[0x2c],gameplayPresentationActive()].join("/");if(trace109.at(-1)?.k!==k||frame-f>1)trace109.push({k,f,ms,advance:frame-f});skip109=frame-f-1;if(cardFrames109>0&&cardFrames109<=84){let s=nes.cpu.mem[0x30]+(nes.cpu.mem[0x2c]===10?1:0);count109[s]=(count109[s]||0)+1}}}finally{deferFramePaint=false}draw111.length=0;paint();return{draw:draw111,mem:[0x90,0xa0,0xa4,0xb2,0xb4,0x31a].map(i=>nes.cpu.mem[i]),feetAudit:window.contactAudit111,leaves:window.canopyAudit111,arms:window.armAudit111,feet:nes.cpu.mem[0x31a]+17,air:nes.cpu.mem[0xa0]||nes.cpu.mem[0xa4],player:actors.lastDraw?.label,x:camera.x,y:camera.y,crowns:fxClaude.audit?.crowns,active:gameplayPresentationActive(),frame,mode:nes.cpu.mem[0x18],routine:nes.cpu.mem[0x2c],level:level+1,bank:nes.mmap.toJSON().jpChrBanks[0]}})()`);
 if(!windowSkip&&stage<=8&&row.active&&row.level===stage){
 const frequent=row.routine!==4||at>inputs.length-2400;
 if(at%600===0||stage===7&&at>=4800&&at%150===0||stage===8&&at>=3300&&at%150===0||stage===5&&at===900){
 const id=stage+'-'+String(at).padStart(5,'0');
 report[id]={...row,stats:await run('({wind:window.breezeAudit112,door:window.hatchAudit112,gl:renderer.gl.getError(),tiles:(()=>{const p=nes.ppu,base=p.f_bgPatternTable?256:0,rows=[];for(let y=16;y<192;y+=8){const row=[];for(let x=64;x<224;x+=8){const id=p.bgTileContext[y*320+x+32];row.push(id)}rows.push(row)}return rows})(),states:renderer.stateStats066,jaw:renderer.jawCells,overlay:!!renderer.jawOverlay106,heart:renderer.heart066,origin:renderer.wholeStats.origin})')};await snap(id);
 if([1,3,5].includes(stage)&&[900,1200,2400,3000].includes(at)){
 await run("window.disableBreeze112=true;paint()");await snap(id+'-still');
 await run("window.disableBreeze112=false;window.windOffset112=1;paint()");await snap(id+'-wind');
 await run("window.windOffset112=0;paint()");
 }
 if(stage===3&&at===3600){const v=await run("renderer.guardianCave066.toDataURL()");fs.writeFileSync(path.join(folder,'cave.png'),Buffer.from(v.split(',')[1],'base64'))}
 if(!report['line'+stage]&&row.feetAudit?.standing&&row.player==='source-pose-hd'){
 await run(`(()=>{const c=document.createElement('canvas');c.id='guide111';c.width=1024;c.height=960;c.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:15;pointer-events:none';screen.parentElement.append(c);const x=c.getContext('2d');x.fillStyle='#00fdf7';x.fillRect(0,contactAudit111.foot*4,1024,2);x.fillStyle='#ff9354';x.fillRect(0,(contactAudit111.foot+contactAudit111.lift)*4+2,1024,2)})()`);
 await snap('line'+stage);await run("document.getElementById('guide111').remove()");report['line'+stage]=id;
 }
 if(stage!==8){const u=await run("raw.toDataURL()");fs.writeFileSync(path.join(folder,id+'.png'),Buffer.from(u.split(',')[1],'base64'))}
 if(stage===8&&[1200,3600].includes(at)){
 const change=mode=>run(`(()=>{document.body.dataset.display='${mode}';paint();return frame})()`);
 await change('original');await snap(id+'-original');await change('stretch');
 }
 }
 }
 }
 report.trace=await run('trace109');fs.writeFileSync(path.join(folder,'progress.json'),JSON.stringify(report));
 }
 report.control=await run("({checkpoints:checkpoints111,testKeys:testKeys111,grass:window.grassAudit111,bands:window.bandAudit111,load:window.earlyLoad111,loadError:window.preloadError111,counts:count109,stats:transitionStats048,mode:campaign059.profile.run.mode,level,fit:[...$('display-fit').options].map(x=>x.value)})");
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.exit(0)}
};