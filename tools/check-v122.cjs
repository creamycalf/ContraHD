const fs=require('fs'),path=require('path');
module.exports=async opts=>{
 const {app,win,folder}=opts;
 if(!folder.includes('switch122'))return require('./check-v117.cjs')(opts);
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n)),report={};
 const ready=async()=>{for(let i=0;i<600;i++){if(await run('window.campaign059?.ready&&renderAssetsReady'))return;await wait(100)}throw Error('boot')};
 const snap=async k=>{await wait(120);fs.writeFileSync(path.join(folder,k+'.jpg'),(await win.webContents.capturePage()).resize({width:960}).toJPEG(92))};
 try{
  win.show();await ready();
  await run("campaign059.start(0,'campaign','blue').then(()=>{paused=true;for(let i=0;i<160;i++)tick();paint()})");
  await snap('hd');
  report.change=await run("(()=>{const el=$('graphics122'),r=nes.cpu.mem.slice(0,2048),f=frame;el.value='native';el.onchange();return [f===frame,r.every((v,i)=>v===nes.cpu.mem[i]),window.native122]})()");
  await run('tick();paint()');await snap('native');
  report.active=await run("!$('native122').hidden");
  report.returned=await run("(()=>{const el=$('graphics122'),f=frame;el.value='hd';el.onchange();return $('native122').hidden&&f===frame})()");
  await run("tick();paint()");await snap('restored-hd');
  await run("$('graphics122').value='native';$('graphics122').onchange();campaign059.pending.then(()=>true)");
  await new Promise(resolve=>{win.webContents.once('did-finish-load',resolve);win.reload()});await ready();
  report.restored=await run("$('graphics122').value");
  report.saved=await run("campaign059.profile.settings.graphics122");
  await run("$('graphics122').value='hd';$('graphics122').onchange();campaign059.pending.then(()=>true)");
  report.profile=await run("campaign059.profile.settings.graphics122");
  report.back=await run("!window.native122");
 }catch(e){report.error=String(e.stack)}
 fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report));app.exit(0);
};
