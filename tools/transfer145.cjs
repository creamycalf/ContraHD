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
 if(process.argv[3]==='audit')await p.evaluate(()=>{
 const gl=renderer.gl,shadow=new WeakMap();
 renderer.rows145=new WeakMap();let unit=0;window.audit145=[];
 const active=gl.activeTexture;
 gl.activeTexture=function(x){unit=x-gl.TEXTURE0;return active.call(this,x)};
 for(const op of ['texImage2D','texSubImage2D']){
  const orig=gl[op];
  gl[op]=function(...args){
   const data=args.at(-1),tex=renderer.wholeTextures?.[unit];
   if([1,3,5].includes(unit)&&tex&&ArrayBuffer.isView(data)&&gl.getParameter(gl.TEXTURE_BINDING_2D)===tex){
    if(op==='texImage2D')shadow.set(tex,data.slice());
    else shadow.get(tex).set(data,args[3]*1024);
    audit145.push([frame,unit,data.byteLength,op==='texImage2D'?1:0]);
   }
   return orig.apply(this,args)
  }
 }
 const proto=WholeCampaignRenderer.prototype,fn=proto.uploadRows145;
 if(fn)proto.uploadRows145=function(slot,data){
  fn.call(this,slot,data);
  const buf=shadow.get(this.wholeTextures[slot]);
  if(!buf||buf.length!==data.length)throw Error('size '+[slot,buf?.length,data.length,unit,audit145.length]);
  for(let i=0;i<data.length;i++)if(buf[i]!==data[i])throw Error([slot,frame,i].join('/'));
  audit145.push([frame,slot,0,2]);
 }
 });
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
 return {rows,uploads:window.audit145?.splice(0),gl:renderer.gl.getError(),events:events143.splice(0)}
 },{inputs,stage});
 console.log(stage,result.rows.at(-1),result.gl);
 fs.writeFileSync('verification-current/transfer'+process.argv[2]+(process.argv[3]||'')+'-'+stage+'.json',JSON.stringify(result));
 }
 }finally{await b.close();s.close()}
}
})().catch(e=>{console.error(e);process.exit(1)});
