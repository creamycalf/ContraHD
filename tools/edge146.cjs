const {chromium}=require(process.env.PW||'C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const {createDevServer}=require('./serve-dev.cjs'),fs=require('fs'),path=require('path');
(async()=>{
for(const id of (process.argv[3]?[process.argv[3]]:['android','pc'])){
 const pc=id==='pc',root=pc?'build-cache/pc146test/resources/app/game':'build-cache/mobile145/assets/www';
 const s=createDevServer(path.resolve(root),path.resolve(root,pc?'../local-game.nes':'local-game.nes'));
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
 try{
 const p=await b.newPage(pc?{viewport:{width:1280,height:720}}:{viewport:{width:892,height:412},deviceScaleFactor:2.75,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>console.log('error',e.message));
 if(process.argv[2]==='afterfull2')for(const n of ['projection-sides.js','scene-stretch.js','game-modern-v088.js'])await p.route('**/'+n,r=>r.fulfill({path:'build-cache/'+id+'146/'+n,contentType:'text/javascript'}));
 await p.goto('http://127.0.0.1:'+s.address().port+'/pc-app/index.html',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:90000});
 await p.click('#story109',{timeout:5000});
 console.log(id,'tap',await p.evaluate(()=>[$('new-game').hidden,$('new-game').disabled,document.body.dataset.front]));
 const cdp=await p.context().newCDPSession(p);
 await p.evaluate(fs.readFileSync(path.join(__dirname,'probe143.js'),'utf8'));
 const base='dist/ContraHD-PC-v134-R1-Review/resources/app/campaign-inputs/';
 const read=name=>JSON.parse(fs.readFileSync(base+name+'.json','utf8'));
 await p.evaluate(async seed=>{
 verifying=true;transitionFastForwardEnabled=true;setNewArtTrial(true);await campaign059.start(0,'campaign','red');paused=true;
 createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;window.skip144=0;
 },read('initial-seed'));
for(let stage=1;stage<=3;stage++){
 const result=await p.evaluate(({inputs,stage})=>{
 let rows=[],shots=[];
 for(let i=0;i<inputs.length;i++){
 if(skip144>0){skip144--;continue}
 const h=inputs[i],before=frame;
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
 deferFramePaint=true;tick();deferFramePaint=false;skip144=frame-before-1;
 if(stage!==3||level!==2||nes.cpu.mem[44]!==4)continue;
 const px=nes.cpu.mem[0x334];
 rows.push([i,px,nes.cpu.mem[0x31a]]);
 if(i%180===0||px<=16||px>=240){
 if(shots.length&&i-shots.at(-1).i<130)continue;
 for(const mode of ['wide','stretch']){
 document.body.dataset.display=mode;campaign059.profile.settings.projectionSides=true;paint();paint();
 const c=document.createElement('canvas');c.width=640;c.height=310;const x=c.getContext('2d');
 for(const el of document.querySelectorAll('canvas'))if(!el.hidden&&el.style.opacity!=='0'&&el.clientWidth)x.drawImage(el,0,0,640,310);
 shots.push({mode,i,px,y:renderer.wholeStats?.origin.y,img:c.toDataURL('image/jpeg',.9).split(',')[1]});
 }
 }
 }
 return {rows,shots,gl:renderer.gl.getError()}
 },{stage,inputs:read(stage).inputs});
 if(stage===3){
 if(result.gl)throw Error(String(result.gl));const dir='verification-current/edge146-'+id+process.argv[2];fs.mkdirSync(dir,{recursive:true});
 for(const a of result.shots)fs.writeFileSync(dir+'/'+a.mode+a.i+'.jpg',Buffer.from(a.img,'base64'));
 fs.writeFileSync(dir+'/rows.json',JSON.stringify(result.rows));const x=result.rows.map(r=>r[1]);console.log(id,x.length,Math.min(...x),Math.max(...x),result.gl,result.shots.filter(s=>s.mode==='wide').map(s=>[s.i,s.px,s.y]));
 }
 }
 }finally{await b.close();s.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
