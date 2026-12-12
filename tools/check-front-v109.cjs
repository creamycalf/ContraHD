const fs=require('fs'),path=require('path');
module.exports=async({app,win,folder,routes})=>{
 const run=s=>win.webContents.executeJavaScript(s),wait=n=>new Promise(r=>setTimeout(r,n)),report={};
 const snap=async name=>{await wait(240);const img=await win.webContents.capturePage();fs.writeFileSync(path.join(folder,name+'.png'),img.toPNG());fs.writeFileSync(path.join(folder,name+'.jpg'),img.resize({width:720}).toJPEG(90))};
 try{
 win.show();win.setContentSize(1920,1080);
 for(let i=0;!await run('window.campaign059?.ready&&renderAssetsReady');i++){if(i>1200)throw Error('boot timeout');await wait(100)}
 for(const [name,cmd] of Object.entries({home:'true',story:"$('story109').click()",faces:"$('practice').click();document.querySelectorAll('#stage-grid .mission')[4].click();campaign059.chooseCharacter('red')",settings:"$('selection-back').click();$('stage-back').click();$('back109').click();$('open-settings').click()",challenge:"$('settings-back').click();$('challenge109').click()"})){
 await run(cmd);await snap(name);report[name]=await run("document.body.dataset.front");
 }
 await run("verifying=true;setNewArtTrial(true);$('back109').click()");
 report.slots=await run(`(async()=>{
 const c=campaign059,out=[];
 const waitGame=async()=>{for(let i=0;i<400;i++){if(started&&!booting&&c.active&&!window.stagePresentationLoading106){paused=true;return}await sleep(50)}throw Error('start timeout')};
 for(const branch of ['story109','challenge109']){
  $(branch).click();
  if(branch==='story109'){$('practice').click();document.querySelectorAll('#stage-grid .mission')[4].click();c.chooseCharacter('red')}
  else{$('new-game').click();c.chooseCharacter('blue')}
  $('launch-run').click();await waitGame();
  for(let i=0;i<20;i++)tick();
  if(!await c.persist(true))throw Error(c.saveError);
  out.push({mode:c.profile.run.mode,character:c.profile.run.character,level,frame});c.home();
 }
 for(const branch of ['story109','challenge109']){
  $(branch).click();if($('resume').disabled)throw Error('missing slot');
  $('resume').click();await waitGame();out.push({mode:c.profile.run.mode,character:c.profile.run.character,level,frame});c.home();
 }
 return out;
 })()`);
 await run("setNewArtTrial(true)");
await run(`(async()=>{verifying=true;transitionFastForwardEnabled=true;window.skip109=0;window.count109={};setNewArtTrial(true);await campaign059.start(0,'campaign','blue');paused=true;})()`);
const base=routes||path.join(__dirname,'campaign-inputs');const seed=JSON.parse(fs.readFileSync(path.join(base,'initial-seed.json'),'utf8'));await run(`(()=>{createCore();ContraJP.restoreState(nes,${JSON.stringify(seed)});actors.reset();started=true;booting=false;paused=true;frame=0;clock=0;camera={x:0,y:0};lastLevel=-1;releaseKeys();updateLevel();campaign059.active=true;document.body.dataset.display='stretch';setWidescreenAspect('auto',false);paint()})()`);
for(let stage=1;stage<=8;stage++){const inputs=JSON.parse(fs.readFileSync(path.join(base,stage+'.json'),'utf8')).inputs;let transitionCount=0;const seenStates=new Set();for(let at=0;at<inputs.length;at+=30){const row=await run(`(()=>{deferFramePaint=true;try{for(const h of ${JSON.stringify(inputs.slice(at,at+30))}){if(skip109>0){skip109--;continue}const f=frame;for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);tick();skip109=frame-f-1;if(cardFrames109>0&&cardFrames109<=84){let s=nes.cpu.mem[0x30]+(nes.cpu.mem[0x2c]===10?1:0);count109[s]=(count109[s]||0)+1}}}finally{deferFramePaint=false}paint();return{active:gameplayPresentationActive(),frame,mode:nes.cpu.mem[0x18],routine:nes.cpu.mem[0x2c],level:level+1,bank:nes.mmap.toJSON().jpChrBanks[0]}})()`);
 if(!row.active&&(row.routine===10||row.routine<=3)&&!report['card'+stage]){
  report['card'+stage]=await run('presentationFlowStats063');await snap('card'+stage);
 }
 if(row.active&&row.level===stage&&[1,5].includes(stage)){
 const x=await run('fxClaude.audit?.origin?.x');
 const origin=(stage===1?[10,900,2100]:[1824,2420,3300]).find(v=>x>=v&&x<v+100&&!report[stage+'-'+v+'-1']);
 if(!origin)continue;
 for(const t of [1,2]){
 report[stage+'-'+origin+'-'+t]=await run('('+function(sec){
 const x=$('fx-claude').getContext('2d'),draw=x.drawImage,water=[],saved=clock;
 x.drawImage=function(img,...args){
 if(level===4&&img.width===1024&&img.height===960&&args.length===2){
 const d=img.getContext('2d').getImageData(0,0,1024,960).data;let sum=0,n=0;
 for(let i=3;i<d.length;i+=4){if(d[i])n++;sum+=d[i]}water.push({sum,n})}
 return draw.call(this,img,...args)};
 try{clock+=sec;paint();return {water,audit:fxClaude.audit,error:fxClaude.error,hidden:x.canvas.hidden}}finally{x.drawImage=draw;clock=saved}
 }+')('+t+')');await snap('stage'+stage+'-'+origin+'-'+t);
 }

 }
 }
 report['end'+stage]=await run('({level,frame})');
 fs.writeFileSync(path.join(folder,'progress.json'),JSON.stringify(report));
 }
 report.credits=[];
 for(let i=0;i<75;i++){
 const r=await run('(()=>{deferFramePaint=true;try{for(let k=0;k<120;k++)tick()}finally{deferFramePaint=false}paint();return {mode:nes.cpu.mem[0x18],phase:nes.cpu.mem[0x19],visible:window.endingThanksAudit108?.visibleCharacters}})()');
 report.credits.push(r);
 if(r.phase===5&&(r.visible===58||r.visible>=24)&&!report['shot'+(r.visible===58)]){await snap('credits'+r.visible);report['shot'+(r.visible===58)]=true}
 if(r.mode!==6)break;
 }
 report.control=await run("({counts:count109,stats:transitionStats048,mode:campaign059.profile.run.mode,level,fit:[...$('display-fit').options].map(x=>x.value)})");
 }catch(e){report.error=String(e.stack)}finally{fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2));app.exit(0)}
};
