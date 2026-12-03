const {app,BrowserWindow}=require('electron'),fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),{createDevServer}=require('./serve-dev.cjs');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-current/projection');fs.mkdirSync(Q,{recursive:true});app.setPath('userData',path.join(Q,'isolated-profile'));let win,server;
app.whenReady().then(async()=>{const report={scope:'Actual fixed entry, archived native seeds, presentation-only 2/3/4 stage and mode switching. Not campaign completion.',cases:[]};try{
 server=createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));win=new BrowserWindow({show:false,width:1920,height:1080,webPreferences:{sandbox:true,offscreen:true,backgroundThrottling:false}});const js=s=>win.webContents.executeJavaScript(s);
 await win.loadURL(`http://127.0.0.1:${server.address().port}/pc-app/`);
 for(let i=0;!await js('window.campaign059?.ready&&renderAssetsReady');i++){if(i>600)throw Error('boot timeout');await new Promise(r=>setTimeout(r,100));}
 assert.equal(await js('document.getElementById("projection-sides").checked'),false,'Candidate defaults off');
 for(const stage of [2,3,4,1,4,3,2,5]){
  const seed=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}-seed.json`)));
  await js(`verifying=true;campaign059.active=false;createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});started=true;paused=true;frame=0;camera={x:0,y:0};lastLevel=-1;actors.reset();void 0`);
  const inputs=JSON.parse(fs.readFileSync(path.join(R,`video/eight-speedrun-v074/source/clear${stage}.json`))).inputs.slice(0,120);await js(`deferFramePaint=true;try{for(const input of ${JSON.stringify(inputs)}){for(let b=0;b<8;b++)input.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);tick();}}finally{deferFramePaint=false;}void 0`);
  for(const mode of ['wide','original','wide']){
   const row=await js(`(()=>{document.body.dataset.display=${JSON.stringify(mode)};campaign059.profile.settings.projectionSides=true;const before=JSON.stringify(nes.toJSON());paint();const out=$('wide-screen'),a=window.projectionSidesAudit;let centralEqual=null;if(a?.drawn){const c=out.getContext('2d'),expected=document.createElement('canvas');expected.width=out.width;expected.height=960;expected.getContext('2d').drawImage(screen,(out.width-1024)/2,0);const b=expected.getContext('2d').getImageData(Math.ceil((out.width-1024)/2),0,1023,960).data,v=c.getImageData(Math.ceil((out.width-1024)/2),0,1023,960).data;centralEqual=b.every((x,i)=>x===v[i]);}return {stage:level+1,mode:document.body.dataset.display,branch:wideAudit083.branch,audit:a,readOnly:before===JSON.stringify(nes.toJSON()),centralEqual};})()`);
   report.cases.push(row);assert.ok(row.readOnly,'Drawing writes no state');
   if([2,3,4].includes(stage)&&mode==='wide'){assert.ok(row.audit?.drawn,'Side scenery present');assert.ok(row.centralEqual,'Native center unchanged');const png=await js(`$('wide-screen').toDataURL()`);fs.writeFileSync(path.join(Q,`stage-${stage}.png`),Buffer.from(png.split(',')[1],'base64'));}else assert.ok(!row.audit?.drawn,'No stale scenery');
  }
 }
 report.passed=true;
 }catch(e){report.passed=false;report.error=e.stack;}finally{fs.writeFileSync(path.join(Q,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));win?.destroy();server?.close();app.exit(report.passed?0:1);}});setTimeout(()=>app.exit(1),180000).unref();
