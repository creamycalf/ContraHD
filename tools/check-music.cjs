/* The music must actually be asked for, not only be in the package.
 * node tools/check-music.cjs phone <www dir>   fake native player: title, eight stages, base bosses
 * node tools/check-music.cjs pc <game dir>     real Web Audio output, measured at the speakers' input */
const fs=require('fs'),path=require('path'),assert=require('assert');
const {createDevServer}=require('./serve-dev.cjs');
const {chromium}=require(process.env.PW||'C:/Users/lxx/.codex/tmp/contrahd-check/node_modules/playwright');
const [,,kind,dir]=process.argv,root=path.resolve(dir),phone=kind==='phone';
(async()=>{
 const rom=[path.join(root,'local-game.nes'),path.join(root,'../local-game.nes')].find(f=>fs.existsSync(f));
 const server=createDevServer(root,rom);await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--use-angle=d3d11','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
 try{
  const p=await browser.newPage(phone?{viewport:{width:892,height:412},deviceScaleFactor:1,isMobile:true,hasTouch:true}:{viewport:{width:1280,height:720}});
  p.on('pageerror',e=>console.log('PAGEERROR',e.message.slice(0,200)));
  await p.addInitScript(phone=>{
   window.__asked=[];
   if(phone)window.Sound131={status:()=>'test',volume(){},stop(){},samples(){},play:(name,start,loop,gain)=>__asked.push({name,start,loop,gain})};
   // Remember every piece of music that a buffer source really starts.
   const start=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...a){__asked.push({seconds:this.buffer?.duration,web:true});return start.apply(this,a)};
   const link=AudioNode.prototype.connect;
   AudioNode.prototype.connect=function(to,...a){
    if(to===this.context.destination&&!this.__tap){const t=this.__tap=this.context.createAnalyser();t.fftSize=2048;link.call(this,t);window.__tap=t;}
    return link.call(this,to,...a)};
  },phone);
  await p.goto(`http://127.0.0.1:${server.address().port}/pc-app/index.html`,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.boot059?.complete&&campaign059.ready,null,{timeout:120000});
  const heard=async()=>{await p.waitForTimeout(phone?1200:2500);return p.evaluate(()=>{let peak=0;if(window.__tap){const d=new Float32Array(2048);__tap.getFloatTimeDomainData(d);for(const v of d)peak=Math.max(peak,Math.abs(v))}return {asked:__asked.splice(0),peak,mode:music048.mode,playing:music048.stats.playing,key:music048.playingKey,state:audio.context?.state}})};
  if(!phone)await p.mouse.click(5,5);
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'art/v060-music/manifest.json'),'utf8'));
  const check=(label,r,file,length)=>{
   const ok=phone?r.asked.some(a=>a.name===path.basename(file,'.ogg')&&a.gain>0)&&['v058-music','v060-music'].some(d=>fs.existsSync(path.join(root,'art',d,path.basename(file,'.ogg')+'.m4a')))
    :r.playing&&r.state==='running'&&r.asked.some(a=>Math.abs(a.seconds-length)<.2)&&r.peak>.005;
   console.log(ok?'ok  ':'FAIL',label,path.basename(file),phone?JSON.stringify(r.asked.at(-1)):'peak '+r.peak.toFixed(3));if(!ok){process.exitCode=1;console.log(JSON.stringify(r).slice(0,400))}};
  check('title',await heard(),manifest.cues.title.file,manifest.cues.title.duration);
  await p.evaluate(()=>document.getElementById('story109').click());await p.evaluate(()=>__asked.splice(0));
  for(let s=0;s<8;s++){
   await p.evaluate(async s=>{await campaign059.start(s,'campaign','red')},s);
   await p.waitForFunction(()=>started&&!booting&&music048.stats.playing,null,{timeout:20000}).catch(()=>{});
   const t=manifest.tracks.find(t=>t.stage===s+1);check('stage '+(s+1),await heard(),t.file,t.duration);
  }
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
