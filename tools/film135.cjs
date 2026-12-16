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
await run(`(async()=>{if(!window.mobileTouch076)window.CONTRA_PC_FULL_ATLAS=true;verifying=true;transitionFastForwardEnabled=true;window.checkpoints111=[];window.skipTest111=location.search.includes('skip111')||Boolean(window.testSkip111);window.testKeys111=[];window.trace109=[];window.skip109=0;window.count109={};setNewArtTrial(true);await campaign059.start(0,'campaign','blue');paused=true;})()`);

const windowSkip=await run("skipTest111");const base=routes||path.join(__dirname,'campaign-inputs');const seed=JSON.parse(fs.readFileSync(path.join(base,'initial-seed.json'),'utf8'));await run(`(()=>{createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;
window.native122=${folder.includes('pixel')};document.body.dataset.display='stretch';setWidescreenAspect('auto',false);
window.film=document.createElement('canvas');film.width=1600;film.height=900;window.fctx=film.getContext('2d',{alpha:false});
window.pcm=[];nes.opts.onAudioSample=(l,r)=>pcm.push(l,r);
paint()})()`);
const pixel=folder.includes('pixel'),dir=path.join(folder,'frames');fs.mkdirSync(dir);
let n=0;
for(let stage=1;stage<=8;stage++){
const inputs=JSON.parse(fs.readFileSync(path.join(base,stage+'.json'),'utf8')).inputs;
await run('window.movieInputs='+JSON.stringify(inputs));
for(let at=0;at<inputs.length;at+=8){
 const data=await run(`(()=>{deferFramePaint=true;pcm.length=0;
 try{for(const h of movieInputs.slice(${at},${at+8})){if(skip109>0){skip109--;continue}const f=frame;
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
 tick();skip109=frame-f-1}}finally{deferFramePaint=false}
 paint();const m=nes.cpu.mem,play=gameplayPresentationActive();
 if(!play&&m[0x18]!==6)return null;
 let src=screen;
 if(play&&native122)src=raw;
 else if(play&&!$('stretch-screen').hidden){
 fctx.drawImage(renderer.canvas,0,0,1600,900);
 fctx.drawImage($('stretch-screen'),0,0,1600,900);src=film}
 const a=new Float32Array(pcm.slice(-16000));
 return {im:src.toDataURL(native122?'image/png':'image/jpeg',.94).split(',')[1],audio:native122?'':btoa(String.fromCharCode(...new Uint8Array(a.buffer))),meta:[frame,level+1,m[0x18],m[0x2c],m[0x334],m[0x31a],play,src.width]}})()`);
 if(!data)continue;
 fs.writeFileSync(path.join(dir,n+(pixel?'.png':'.jpg')),Buffer.from(data.im,'base64'));
 if(!pixel)fs.appendFileSync(path.join(folder,'pcm.f32'),Buffer.from(data.audio,'base64'));
 fs.appendFileSync(path.join(folder,'frames.jsonl'),JSON.stringify(data.meta)+'\n');n++;
}
fs.writeFileSync(path.join(folder,'stage.txt'),String(stage))}
report.n=n;report.end=await run('([nes.cpu.mem[0x18],nes.cpu.mem[0x19],frame,nes.opts.sampleRate])');
}catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report));app.exit(0)}
};
