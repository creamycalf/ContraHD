const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder})=>{
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n)),out={};
 const save=()=>fs.writeFileSync(path.join(folder,'live.json'),JSON.stringify(out));
 async function snap(id){await wait(62);fs.writeFileSync(path.join(folder,id+'.jpg'),(await win.webContents.capturePage()).resize({width:960}).toJPEG(93))}
 try{
 win.show();win.setContentSize(1920,1080);
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>900)throw Error('boot timeout');await wait(100)}
 await run("window.CONTRA_PC_FULL_ATLAS=true;setNewArtTrial(true);$('open-settings').click()");
 await snap('settings');
 out.defaults=await run("([campaign059.initialLives('campaign'),campaign059.initialLives('challenge')])");
 out.options=folder.includes('normal')?{}:await run("(()=>{for(const id of ['life116','spread116']){const e=$(id);if(e){e.value='1';e.dispatchEvent(new Event('change'))}}return campaign059.profile.settings})()");
 await snap('on');
 out.on=await run("([campaign059.initialLives('campaign'),campaign059.initialLives('challenge')])");
 for(const stage of [0,4,2,6]){
 await run(`(async()=>{await campaign059.start(${stage},'campaign','blue');paused=true;releaseKeys();document.body.dataset.display='stretch';paint()})()`);
 if(!stage&&!folder.includes('baseline')&&!folder.includes('normal')){

 await snap('still');
 out.ground=await run(`(()=>{const gl=renderer.gl,w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
 const read=()=>{paint();const a=new Uint8Array(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);return a};
 const a=read();window.windOffset112=1.4;const b=read();window.windOffset112=0;
 let changes=0;for(let j=Math.floor(h*.15)*w*4;j<Math.floor(h*.58)*w*4;j++)if(a[j]!==b[j])changes++;
 return {w,h,changes,gl:gl.getError(),peak:Math.max(...a.slice(Math.floor(a.length*.45),Math.floor(a.length*.45)+4000))}})()`);

 out.shot=await run(`(()=>{let peak=0,shots=[];deferFramePaint=true;try{for(let n=0;n<18;n++){if(!n)nes.buttonDown(1,1);else nes.buttonUp(1,1);tick();shots.push(Array.from({length:8},(_,i)=>ContraJP.getEntity(nes.ppu,i+2)).filter(Boolean).map(p=>[p.x,p.y]));peak=Math.max(peak,Array.from({length:8},(_,i)=>ContraJP.getEntity(nes.ppu,i+2)).filter(Boolean).length)}}finally{deferFramePaint=false}return {peak,shots}})()`);
 await run("(async()=>{await campaign059.start(0,'campaign','blue');paused=true;releaseKeys();paint()})()");
 }
 if(!stage&&!folder.includes("speed")){
 await run("window.base117=clock");
 for(let i=0;i<91;i++){await run("clock=base117+"+i+"/30;paint()");await snap('wind'+i)}
 await run("clock=base117;paint()");
 }
 out[stage]=await run(`new Promise(resolve=>{
 const rows=[],base=frame;let prev=0;
 const times={},restore=[];
 function wrap(o,k,name=k){const f=o[k];if(!f)return;restore.push(()=>o[k]=f);o[k]=function(...args){const t=performance.now();try{return f.apply(this,args)}finally{times[name]=(times[name]||0)+performance.now()-t}}}
 for(const k of ['texImage2D','texSubImage2D'])wrap(renderer.gl,k);
 wrap(audio,'flush');wrap(campaign059,'capture');wrap(renderer,'draw');const prevPaint=paint;
 paint=function(){const t=performance.now();try{return prevPaint()}finally{times.paint=(times.paint||0)+performance.now()-t}};
 const old=tick;tick=function(){nes.buttonDown(1,7);const t=performance.now();old();times.tick=(times.tick||0)+performance.now()-t};paused=false;
 const sample=t=>{
 const m=nes.cpu.mem,p=ContraJP.getPlayer(nes.ppu);
 rows.push([frame-base,prev?t-prev:0,m[0x90],m[0x31a],m[0xae],m[0x32],m[0xaa],p?.y,actors.lastDraw?.label,campaign059.stats.writes,performance.now()-t,window.snow116?.x,{...times}]);for(const k in times)times[k]=0;
 prev=t;
 if(frame-base>=(level===0?930:520)||rows.length>3000){paused=true;tick=old;paint=prevPaint;restore.forEach(f=>f());resolve(rows);return}
 requestAnimationFrame(sample)};requestAnimationFrame(sample)})`);
 save();await snap('scene'+stage);
 if(folder.includes('baseline')||folder.includes('normal')||stage!==0&&stage!==4)continue;
 await run(`(async()=>{await campaign059.start(${stage},'campaign','blue');paused=true;releaseKeys()})()`);
 out['drop'+stage]=await run(`(()=>{deferFramePaint=true;try{for(let i=0;i<900;i++){nes.buttonDown(1,7);tick();const m=nes.cpu.mem;if(m[0xae]>106&&m[0x31a]>35){paint();if(actors.lastDraw.label==='protected116')return [frame,m[0x31a],actors.lastDraw.y]}}}finally{deferFramePaint=false}return null})()`);
 await snap('drop'+stage);
 out['fx'+stage]=await run("({audit:fxClaude.audit,error:fxClaude.error,save:campaign059.saveError})");
 }
 }catch(e){out.error=String(e.stack)}finally{save();app.exit(0)}
}
