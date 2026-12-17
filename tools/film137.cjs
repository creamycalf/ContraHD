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
window.film=document.createElement('canvas');film.width=1920;film.height=1080;window.fctx=film.getContext('2d',{alpha:false});
nes.opts.mix132={volume:native122?1:0,sfxVolume:1};window.pcm=[];nes.opts.onAudioSample=(l,r)=>pcm.push(l,r);
paint()})()`);
const pixel=folder.includes('pixel'),dir=path.join(folder,'frames');fs.mkdirSync(dir);
let n=0;
const ref=fs.readFileSync(path.join(folder,'../v117-pkg134filmA-dev/frames.jsonl'),'utf8').trim().split('\n').map(JSON.parse);
const ranges=(pixel?[[72,155],[516,563],[998,1050],[2275,2325],[3530,3585]]:[[8,53],[72,155],[405,447],[515,560],[620,652],[993,1050],[1065,1096],[1240,1280],[1335,1386],[1514,1541],[1898,1953],[2032,2077],[2270,2330],[2415,2448],[2890,2929],[3072,3120],[3270,3294],[3457,3508],[3522,3593],[3670,3711],[3870,3914],[4000,4042],[4230,4267],[4320,4376],[4464,4570]]).map(([a,b])=>[ref[a][0]-12,ref[b][0]+12]);
await run('window.clips136='+JSON.stringify(ranges));
for(let stage=1;stage<=(pixel?7:8);stage++){
const inputs=JSON.parse(fs.readFileSync(path.join(base,stage+'.json'),'utf8')).inputs;
await run('window.movieInputs='+JSON.stringify(inputs));
for(let at=0;at<inputs.length;at+=2){
 const data=await run(`(()=>{deferFramePaint=true;pcm.length=0;
 try{for(const h of movieInputs.slice(${at},${at+2})){if(skip109>0){skip109--;continue}const f=frame;
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
 tick();skip109=frame-f-1}}finally{deferFramePaint=false}
 if(!clips136.some(([a,b])=>frame>=a&&frame<=b))return null;paint();const m=nes.cpu.mem,play=gameplayPresentationActive();
 if(!play&&m[0x18]!==6)return null;
 let src=screen;
 if(play&&native122)src=raw;
 else if(play&&!$('stretch-screen').hidden){
 fctx.drawImage(renderer.canvas,0,0,1920,1080);
 for(const id of ['fx-claude','canopy-background']){const c=$(id);if(c&&!c.hidden)fctx.drawImage(c,0,0,1920,1080)}
 fctx.drawImage($('stretch-screen'),0,0,1920,1080);src=film}
 const a=new Float32Array(pcm.slice(-16000));
 return {im:src.toDataURL(native122?'image/png':'image/jpeg',.94).split(',')[1],audio:btoa(String.fromCharCode(...new Uint8Array(a.buffer))),meta:[a.length,frame,level+1,m[0x18],m[0x2c],m[0x334],m[0x31a],play,src.width,fxClaude.audit,fxClaude.error,!$('fx-claude').hidden]}})()`);
 if(!data)continue;
 if([12,28,45,88,111,995,1007,1020,1036,1078,1090].some(k=>Math.abs(ref[k][0]-data.meta[1])<2)){
 const lock=data.meta[1];
 for(let i=0;i<120;i++){
 const shot=await run(`(()=>{const save=clock;clock+=${i}/30;paint();clock=save;
 fctx.drawImage(renderer.canvas,0,0,1920,1080);
 for(const id of ['fx-claude','canopy-background']){const c=$(id);if(c&&!c.hidden)fctx.drawImage(c,0,0,1920,1080)}
 return film.toDataURL('image/jpeg',.96).split(',')[1]})()`);
 fs.writeFileSync(path.join(folder,'env'+lock+'-'+i+'.jpg'),Buffer.from(shot,'base64'));
 }}

 fs.writeFileSync(path.join(dir,n+(pixel?'.png':'.jpg')),Buffer.from(data.im,'base64'));
 fs.appendFileSync(path.join(folder,'pcm.f32'),Buffer.from(data.audio,'base64'));
 fs.appendFileSync(path.join(folder,'frames.jsonl'),JSON.stringify(data.meta)+'\n');n++;
}
fs.writeFileSync(path.join(folder,'stage.txt'),String(stage))}
report.n=n;report.end=await run('([nes.cpu.mem[0x18],nes.cpu.mem[0x19],frame,nes.opts.sampleRate])');
}catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report));app.exit(0)}
};
