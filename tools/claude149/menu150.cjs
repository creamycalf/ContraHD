/* PC 720p real-time check, one browser, eight stages. WWW=<game dir> node pcperf.cjs <stateDir> <outDir> [display] [sec] [stages] */
const fs=require('fs'),path=require('path'),R=path.resolve(__dirname,'../..');const {chromium}=require('C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const {createDevServer}=require(R+'/tools/serve-dev.cjs'),{begin,inputs}=require('./lib.cjs');const [,,DIR,OUT,MODE='stretch',SEC='5',ST='1,2,3,4,5,6,7,8']=process.argv,WWW=process.env.WWW;
(async()=>{const s=createDevServer(WWW,R+'/private/local-game.nes');await new Promise(r=>s.listen(0,'127.0.0.1',r));
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
const errs={},E=m=>errs[m]=(errs[m]||0)+1;try{const p=await b.newPage({viewport:{width:+(process.env.W||1280),height:+(process.env.H||720)}});p.on('pageerror',e=>E('PAGE '+e.message.slice(0,160)));p.on('console',m=>m.type()==='error'&&E(m.text().slice(0,160)));p.on('response',r=>r.status()>=400&&E(r.status()+' '+new URL(r.url()).pathname));
const t0=Date.now();await p.goto(`http://127.0.0.1:${s.address().port}/pc-app/index.html`,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:120000});

await p.waitForTimeout(1500);await p.click('#open-settings');console.log('bounds',await p.evaluate(()=>[document.querySelector('#settings-fullscreen').getBoundingClientRect().bottom,document.querySelector('#settings-menu .front-dialog').scrollHeight]));await p.click('#settings-back');const key=async k=>{await p.keyboard.press(k);console.log(k,await p.evaluate(()=>[document.activeElement.id,document.body.dataset.front]))};
for(const k of ['ArrowDown','ArrowDown','ArrowDown','Enter'])await key(k);
console.log(errs,await p.evaluate(()=>[booting,Controls073.capturing,[...document.querySelectorAll('button')].filter(x=>x.offsetWidth).map(x=>x.id)]));
console.log(await p.evaluate(()=>{let e=document.querySelector('#settings-fullscreen'),d=document.querySelector('#settings-menu .front-dialog');return [e.getBoundingClientRect().bottom,d.clientHeight,d.scrollHeight,d.scrollTop]}));
await key('Escape');
await p.evaluate(()=>{window.btn=13;navigator.getGamepads=()=>[{buttons:Array.from({length:16},(_,i)=>({pressed:i===btn})),axes:[0,0]}]});
await p.waitForTimeout(200);console.log(await p.evaluate(()=>document.activeElement.id),errs)
}finally{await b.close();s.close()}})();


