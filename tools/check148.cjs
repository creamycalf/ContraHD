const {chromium}=require(process.env.PW||'C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const {createDevServer}=require('./serve-dev.cjs'),fs=require('fs'),path=require('path');
(async()=>{
for(const [root,id] of [['build-cache/mobile'+process.argv[2]+'/assets/www','new']]){
 const s=createDevServer(path.resolve(root),path.resolve(root,'local-game.nes'));
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
 try{
 const p=await b.newPage({viewport:{width:892,height:412},deviceScaleFactor:2.75,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>console.log('error',e.message));
 await p.goto('http://127.0.0.1:'+s.address().port+'/pc-app/index.html',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:90000});
 await p.tap('#story109',{timeout:5000});
 console.log(id,'tap',await p.evaluate(()=>[$('new-game').hidden,$('new-game').disabled,document.body.dataset.front]));
 const cdp=await p.context().newCDPSession(p);
 await p.evaluate(fs.readFileSync(path.join(__dirname,'probe143.js'),'utf8'));
 const base='dist/ContraHD-PC-v134-R1-Review/resources/app/campaign-inputs/';
 const read=name=>JSON.parse(fs.readFileSync(base+name+'.json','utf8'));
 await p.evaluate(async seed=>{
 verifying=true;transitionFastForwardEnabled=true;setNewArtTrial(true);await campaign059.start(0,'campaign','red');paused=true;
 createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;window.skip144=0;
 },read('initial-seed'));
 if(process.argv[3]?.startsWith('paired')){
 const source=fs.readFileSync('build-cache/mobile147/assets/www/pc-app/campaign-whole-v020.js','utf8');
 const extra=fs.readFileSync('build-cache/mobile147/assets/www/pc-app/performance-v048.js','utf8');
 const method=[source.slice(source.indexOf(' buildWholeState('),source.indexOf(' draw(raw,ppu,stage,time,scroll,effects,surface,terrainHD=true',source.indexOf(' buildWholeState('))),extra.slice(extra.indexOf('class FastCorrections048'),extra.indexOf('CorrectedCampaignRenderer.prototype.buildWholeState=')),extra.slice(extra.indexOf('class FastErasure048'),extra.indexOf('RefinedCampaignRenderer.prototype.buildWholeState='))];
 const spike=fs.readFileSync('build-cache/mobile147/assets/www/pc-app/visual-v075.js','utf8');
 method.push(spike.slice(spike.indexOf('class SceneRenderer075'),spike.indexOf('class MechanicalActors075')));
 await p.evaluate(old=>{
 const proto=renderer,modern=SceneRenderer075.prototype.buildWholeState,wrapper=renderer.buildWholeState;
 const oldCorrect=eval('('+old[1]+')').prototype.buildWholeState;
 const correction=CorrectedCampaignRenderer.prototype,saveCorrect=correction.buildWholeState;
 const orig=eval('('+old[2]+')').prototype.buildWholeState;
 const oldScene=eval('('+old[3]+')').prototype.buildWholeState,refined=RefinedCampaignRenderer.prototype,saveRefined=refined.buildWholeState;
 const legacy=eval('(class {'+old[0]+'})').prototype;
 const base=WholeCampaignRenderer.prototype,save={};
 for(const k of ['buildWholeState','hangarState','auditedFireState'])save[k]=base[k];
 function baseline(...args){
  for(const k in save)base[k]=legacy[k];
  correction.buildWholeState=oldCorrect;refined.buildWholeState=orig;try{return oldScene.apply(this,args)}finally{refined.buildWholeState=saveRefined;correction.buildWholeState=saveCorrect;Object.assign(base,save)}
 }
 const fast=modern;
 window.checks144=0;window.pairs144=[];
 proto.buildWholeState=function(...args){
  const flip=checks144%2,first=flip?fast:baseline,second=flip?baseline:fast;
  const a=performance.now();first.apply(this,args);const b=performance.now();const bytes=this.worldMeta.slice();
  const c=performance.now();second.apply(this,args);const d=performance.now();
  if(nes.cpu.mem[0x2c]===4)pairs144.push([frame,level+1,flip?d-c:b-a,flip?b-a:d-c]);
  for(let i=0;i<bytes.length;i++)if(bytes[i]!==this.worldMeta[i])throw Error([frame,i,bytes[i],this.worldMeta[i]].join('/'));
  checks144++;
 };
 },method);
 }
 for(let stage=1;stage<=8;stage++){
 const inputs=read(stage).inputs;
 const result=await p.evaluate(async ({inputs,stage})=>{
 const rows=[];let last=false;
 for(let i=0;i<inputs.length;i++){
 const h=inputs[i];
 if(skip144>0){skip144--;continue}
 const before=frame;
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
 deferFramePaint=true;tick();deferFramePaint=false;skip144=frame-before-1;
 const test=stage===3?i>=inputs.length-1700:stage===7?i>2300&&i<4300:[5,6,8].includes(stage)&&i>2000&&i<3200;
 if(test!==last){last=test;await new Promise(requestAnimationFrame)}
 if(i%(test?2:90)===0){
 if(test)await new Promise(requestAnimationFrame);
 const t=performance.now();paint();rows.push([i,level+1,frame,nes.cpu.mem[0x2c],performance.now()-t,test,renderer.wholeStats?.origin]);
 }
 }
 return {rows,pairs:window.pairs144?.splice(0),checks:window.checks144,gl:renderer.gl.getError(),events:events143.splice(0)}
 },{inputs,stage});
 if(!result.checks)throw Error("no paired checks");console.log(stage,result.rows.at(-1),result.gl);
 fs.writeFileSync('verification-current/check'+process.argv[2]+(process.argv[3]||'')+'-'+stage+'.json',JSON.stringify(result));
 }
 }finally{await b.close();s.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
