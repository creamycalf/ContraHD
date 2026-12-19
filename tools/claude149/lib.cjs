/* Shared headless driver (Claude): serves a phone bundle, optionally overriding pc-app files from source. */
const fs=require('fs'),path=require('path');const R=path.resolve(__dirname,'../..');
const {chromium}=require(process.env.PW||'C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const {createDevServer}=require(R+'/tools/serve-dev.cjs');
const WWW=path.resolve(R,process.env.WWW||'build-cache/mobile148/assets/www');
exports.R=R;exports.inputs=n=>JSON.parse(fs.readFileSync(R+'/dist/ContraHD-PC-v134-R1-Review/resources/app/campaign-inputs/'+n+'.json','utf8'));
exports.open=async({w=892,h=412,dpr=2.75,override={}}={})=>{
 const s=createDevServer(WWW,path.join(WWW,'local-game.nes'));await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:dpr,isMobile:true,hasTouch:true});
 p.on('pageerror',e=>console.log('PAGEERROR',e.message.slice(0,300)));
 for(const [n,f] of Object.entries(override))await p.route('**/'+n.split('/').pop(),r=>r.fulfill({path:f,contentType:'text/javascript; charset=utf-8'}));
 await p.goto('http://127.0.0.1:'+s.address().port+'/pc-app/index.html',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:120000});
 await p.click('#story109',{timeout:8000});
 return {p,b,close:async()=>{await b.close();s.close();}};
};
exports.begin=async(p,stage,state)=>p.evaluate(async({stage,state})=>{verifying=true;window.transitionFastForwardEnabled=true;setNewArtTrial(true);await campaign059.start(stage,'campaign','red');paused=true;
 createCore();ContraJP.restoreState(nes,state);actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;document.body.dataset.display='stretch';},{stage,state});
