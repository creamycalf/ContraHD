const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder})=>{
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n));
 try{
 win.show();win.setContentSize(1920,1080);
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>900)throw Error('boot timeout');await wait(100)}
 await run("window.CONTRA_PC_FULL_ATLAS=true;setNewArtTrial(true);$('open-settings').click()");
 await wait(150);
 for(const stage of [0,2]){
 const trace=require('electron').contentTracing;
 await run(`(()=>{
 const proto=CanvasRenderingContext2D.prototype;
 window.draws117=[];window.seen117=new WeakSet();
 window.first117??=proto.drawImage;
 proto.drawImage=function(img,...a){
 if(!seen117.has(img)){seen117.add(img);draws117.push([frame,this.canvas.id,img.width,img.height,img.src?.split('/').slice(-2).join('/'),a.length])}
 return first117.call(this,img,...a)
 };
 })()`);
 await trace.startRecording({included_categories:['devtools.timeline','blink.user_timing','v8','gpu','cc','renderer.scheduler']});
 await run(`(async()=>{await campaign059.start(${stage},'campaign','blue');paused=true;releaseKeys();document.body.dataset.display='stretch';paint()})()`);
 await run(`new Promise(resolve=>{const base=frame;const old=tick;tick=function(){nes.buttonDown(1,7);old()};paused=false;
 performance.mark('go117');const sample=t=>{performance.mark("frame117-"+(frame-base));if(frame-base>(level===0?20:145)){paused=true;tick=old;resolve(true);return}requestAnimationFrame(sample)};requestAnimationFrame(sample)})`);
 fs.writeFileSync(path.join(folder,"draw"+stage+".json"),JSON.stringify(await run("draws117")));await trace.stopRecording(path.join(folder,'trace'+stage+'.json'));
 }
 }catch(e){fs.writeFileSync(path.join(folder,'error.txt'),String(e.stack))}finally{app.exit(0)}
}
