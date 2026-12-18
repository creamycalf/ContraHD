const {chromium}=require(process.env.PW||'C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const {createDevServer}=require('./serve-dev.cjs'),fs=require('fs'),path=require('path');
(async()=>{
for(const [root,id] of [['build-cache/mobile'+process.argv[2]+'/assets/www','new']]){
 const s=createDevServer(path.resolve(root),path.resolve(root,'local-game.nes'));
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist']});
 try{
 const p=await b.newPage({viewport:{width:892,height:412},deviceScaleFactor:2.75,isMobile:true,hasTouch:true});
 p.on('response',r=>{if(r.status()===404)console.log(r.url().slice(-100))});
 p.on('pageerror',e=>console.log('error',e.message));
 await p.goto('http://127.0.0.1:'+s.address().port+'/pc-app/index.html',{waitUntil:'domcontentloaded'});
 p.on("console",m=>{if(m.type()==="error")console.log(m.text().slice(0,100))});await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:45000}).catch(async e=>{console.log(await p.evaluate(()=>[document.body.innerText.slice(0,200),window.gameBootState]));throw e});
 await p.tap('#story109',{timeout:5000});
 console.log(id,'tap',await p.evaluate(()=>[$('new-game').hidden,$('new-game').disabled,document.body.dataset.front]));
 const cdp=await p.context().newCDPSession(p);
 const out={};
 for(const n of [1,3,5,6,7,8,3]){
 if(n)await p.evaluate(async n=>{setNewArtTrial(true);await campaign059.start(n-1,'campaign','blue');paused=false},n);
 await p.waitForTimeout(1400);await p.evaluate(()=>{paused=true;paint()});
 const data=await p.evaluate(async n=>{
 const hash=async c=>{
 const g=c.getContext('2d'),sum=[];
 for(let y=0;y<c.height;y+=256){
 const bytes=g.getImageData(0,y,c.width,Math.min(256,c.height-y)).data;
 sum.push(...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)));
 }
 return [...new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(sum)))].map(x=>x.toString(16).padStart(2,'0')).join('');
 };
 const art=renderer.worldStages[n-1].image;
 const canvases=n===3?renderer.guardianStates066:[art];
 const hashes=[];
 for(const c of canvases)if(c.getContext)hashes.push(await hash(c));
 const gl=renderer.gl.getError();
 if(gl||level!==n-1||Object.keys(renderer.trialScenes.failures).length)throw Error('stage '+n+' '+gl+' '+level);
 return {n,hashes,gl}
 },n);
 console.log(n,data.hashes.length);
 out[Object.keys(out).length]=data;
 fs.writeFileSync('verification-current/atlas'+process.argv[2]+'.json',JSON.stringify(out));
 }
 }finally{await b.close();s.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
