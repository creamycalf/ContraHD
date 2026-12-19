/* PC 1080p real-time check, one browser, eight stages. WWW=<game dir> node pcperf.cjs <stateDir> <outDir> [display] [sec] [stages] */
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'../..');const {chromium}=require('C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const {createDevServer}=require(R+'/tools/serve-dev.cjs'),{begin,inputs}=require('./lib.cjs');const [,,DIR,OUT,MODE='stretch',SEC='5',ST='1,2,3,4,5,6,7,8']=process.argv,WWW=process.env.WWW;
(async()=>{const s=createDevServer(WWW,R+'/private/local-game.nes');await new Promise(r=>s.listen(0,'127.0.0.1',r));
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
const errs={},E=m=>console.log(m)|| (errs[m]=(errs[m]||0)+1);try{const p=await b.newPage({viewport:{width:+(process.env.W||1920),height:+(process.env.H||1080)}});p.on('pageerror',e=>E('PAGE '+e.message.slice(0,160)));p.on('console',m=>m.type()==='error'&&E(m.text().slice(0,160)));p.on('response',r=>r.status()>=400&&E(r.status()+' '+new URL(r.url()).pathname));
const t0=Date.now();await p.goto(`http://127.0.0.1:${s.address().port}/pc-app/index.html`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:240000});
console.log('boot ms',Date.now()-t0,'default display',await p.evaluate(()=>document.body.dataset.display));await p.screenshot({path:OUT+'/home.png'});await p.click('#story109');

const a=JSON.parse(fs.readFileSync(DIR+'/stage3.json')).out;
await begin(p,2,a[0].state);
const r=await p.evaluate(({inp,i})=>{
 const lands=[];let air=0;document.body.dataset.display='stretch';
 for(;i<inp.length&&level===2;i++){
 const h=inp[i],b4=frame;
 for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
 deferFramePaint=true;tick();deferFramePaint=false;
 i+=frame-b4-1;
 const m=nes.cpu.mem;
 if(m[0xa0])air++;else{
 if(air>10&&m[0x90]===1)lands.push([i,m[0x334],m[0x31a]]);
 air=0;
 }
 }
 return {level,lands}
},{inp:inputs(3).inputs,i:a[0].i+1});console.log(JSON.stringify(r));
}finally{await b.close();s.close()}})();

