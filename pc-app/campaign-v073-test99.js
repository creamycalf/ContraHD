/* User-authorized campaign rules. Combat, maps, AI and native animation stay
 * intact. New rule writes are confined to lives, fixed-life bonus suppression
 * in challenge mode, and new-attempt initialization. */
const campaign059={profile:{format:'contra-hd-campaign-v059',romSHA1:'376836361f404c815d404e1d5903d5d11f4eff0e',cleared:[],run:null,settings:{}},snapshot:null,active:false,ready:false,failed:false,selection:{stage:0,character:'blue',mode:'campaign',replay:false},stats:{deaths:0,bonusLives:0,suppressedBonuses:0,writes:0},pending:Promise.resolve()};
window.campaign059=campaign059;
(()=>{
 const c=campaign059,romHash=c.profile.romSHA1;
 const test135=!!window.TEST135;
 c.initialLives=mode=>test135?99:mode!=='challenge'&&c.profile.settings.life116?30:3;
 c.retryLives=r=>test135?99:r.startingLives===30?30:3;
 c.canSelectStage=i=>Number.isInteger(i)&&i>=0&&i<8&&(test135||i===0||c.profile.cleared.includes(i-1));
 const hide=id=>{$(id).hidden=true},show=id=>{$(id).hidden=false};
 function validate(d){
  if(!d||d.format!=='contra-hd-campaign-v059'||d.romSHA1!==romHash||!Array.isArray(d.cleared)||d.cleared.some(n=>!Number.isInteger(n)||n<0||n>7))throw Error('存档内容无效');
  const r=d.run;if(r&&(!['campaign','challenge'].includes(r.mode)||!['blue','red'].includes(r.character)||!Number.isInteger(r.stage)||r.stage<0||r.stage>7||!Number.isInteger(r.remaining)||r.remaining<0||r.remaining>255))throw Error('存档模式无效');
  if(d.snapshot&&(!d.snapshot.state?.cpu?.mem||d.snapshot.state.cpu.mem.length<2048||d.snapshot.state.cpu.mem[0x30]>8||!Number.isFinite(d.snapshot.frame)))throw Error('存档点无效');
  return d;
 }
 c.validate=validate;
 c.capture=()=>{
  if(!c.active||!started||booting||!nes||c.profile.run?.restartRequired||c.profile.run?.completed)return;
  c.snapshot={state:copyNativeSnapshot106(nes.toJSON()),camera:{...camera},frame,practice:false};
 };
 c.persist=function(capture=false){
  if(capture)c.capture();
  c.pending=c.pending.catch(()=>{}).then(async()=>{
   const text=JSON.stringify({...c.profile,snapshot:c.snapshot,updatedAt:new Date().toISOString()});
   if(window.desktop?.campaignWrite)await desktop.campaignWrite(text);else localStorage.setItem('contra-hd-campaign-v064-test99',text);
   c.stats.writes++;c.saveError=null;c.sync();return true;
  }).catch(error=>{c.saveError=String(error.message||error);$('campaign-status').textContent='自动存档失败：'+c.saveError;return false;});
  return c.pending;
 };
 c.flushBeforeClose=()=>{if(c.ready)return c.persist(true);return c.pending;};
 c.sync=()=>{
  const r=c.profile.run,has=!!(r&&!r.completed),core=!!(window.gameBootState.coreReady&&window.gameBootState.hdReady);
  $('new-game').textContent='开始游戏';$('new-game').disabled=!core||!c.ready;
  $('resume').hidden=false;$('resume').disabled=!core||!c.ready||!has;
  $('resume').textContent='继续游戏';$('practice').textContent='选择关卡';$('practice').disabled=!core||!c.ready;
  const names={campaign:'剧情模式',challenge:'闯关模式'};
  $('campaign-status').textContent=c.saveError?'自动存档失败：'+c.saveError:has?`${names[r.mode]} · ${r.character==='red'?'兰斯':'比尔'} · 第 ${(r.restartRequired&&r.mode==='challenge'?0:r.stage)+1} 关${r.restartRequired?' · 重新出发':` · 剩余 ${r.remaining} 条命`}`:c.profile.cleared.length?`已通关 ${c.profile.cleared.length} / 8 关`:'新的征程，从第一关出发';
  document.querySelectorAll('#stage-grid .mission').forEach((b,i)=>{const unlocked=c.canSelectStage(i);b.disabled=!core||!unlocked;b.classList.toggle('locked',!unlocked);const label=unlocked?'可进入':`通过第 ${i} 关后解锁`;b.setAttribute('aria-label',`第${i+1}关 ${missions[i][0]} ${label}`);b.querySelector('.stage-lock').textContent=label;});
  $('stage-unlock-summary').textContent=test135?'测试版 · 99 命 · 默认散弹':`已解锁 ${Array.from({length:8},(_,i)=>i).filter(c.canSelectStage).length} / 8 关 · 通过当前关后解锁下一关`;
 };
 function screenState(name){document.body.dataset.front=name;}
 c.home=function(){
  paused=true;releaseKeys();audio.clear();music048.stop();started=false;c.active=false;c.failed=false;
  for(const id of ['character-menu','stage-menu','settings-menu','failure-menu'])hide(id);show('menu');screenState('title');c.sync();music048.update();
 };
 c.select=function(stage=0,replay=false){
  c.selection={stage,replay,character:c.profile.run?.character||'blue',mode:'campaign'};
  hide('menu');hide('stage-menu');show('character-menu');screenState('character');
  $('selection-heading').textContent=replay?`重玩第 ${stage+1} 关 · ${missions[stage][0]}`:'选择你的战士';
  $('mode-challenge').disabled=replay;$('mode-campaign').checked=true;$('mode-challenge').checked=false;
  c.chooseCharacter(c.selection.character);c.drawPortraits();
 };
 c.chooseCharacter=character=>{c.selection.character=character;for(const b of document.querySelectorAll('[data-character]'))b.setAttribute('aria-pressed',String(b.dataset.character===character));};
 const faces=new Image();
 c.drawPortraits=()=>{
  if(!faces.naturalWidth)return;
  for(const [i,name] of ['blue','red'].entries()){
   const canvas=$('portrait-'+name);
   canvas.width=480;canvas.height=640;
   const cx=canvas.getContext('2d');cx.imageSmoothingQuality='high';
   cx.drawImage(faces,i*768+2,0,764,1024,0,0,480,640);
  }
 };
 faces.onload=c.drawPortraits;faces.src='../art/v001/accepted/faces-v109-r2.png';
 const tints=new WeakMap();
 c.tint=function(art){
  let cache=tints.get(art.image);if(!cache){cache=new Map();tints.set(art.image,cache);}const key=[art.sx,art.sy,art.sw,art.sh].join('/');if(cache.has(key))return cache.get(key);
  const canvas=document.createElement('canvas');canvas.width=art.sw;canvas.height=art.sh;const cx=canvas.getContext('2d',{willReadFrequently:true});cx.drawImage(art.image,art.sx,art.sy,art.sw,art.sh,0,0,canvas.width,canvas.height);
  const im=cx.getImageData(0,0,canvas.width,canvas.height),a=im.data;
  for(let i=0;i<a.length;i+=4){const r=a[i],g=a[i+1],b=a[i+2];if(a[i+3]&&b>r*1.18&&b>g*1.08){a[i]=b;a[i+1]=g*.60;a[i+2]=r*.65;}}
  cx.putImageData(im,0,0);const result={image:canvas,sx:0,sy:0,sw:canvas.width,sh:canvas.height};cache.set(key,result);return result;
 };
 const drawPlayer=actors.player.bind(actors);
 // Base rooms also use the common roll sprites, which bypass paletteArt.
 // Tint the final source crop for every player path, never the enemy atlas.
 c.drawTinted143=function(ctx,drawPlayer,...args){
  if(c.profile.run?.character!=='red')return drawPlayer(ctx,...args);
  const draw=ctx.drawImage;
  ctx.drawImage=function(image,...a){
   const [sx,sy,sw,sh]=a.length===8?a:[0,0,image.width,image.height];
   const art=c.tint({image,sx,sy,sw,sh});
   return draw.call(this,art.image,...(a.length===8?[0,0,art.sw,art.sh,...a.slice(4)]:a));
  };
  try{return drawPlayer(ctx,...args)}finally{ctx.drawImage=draw}
 };

 actors.player=function(ctx,...args){
  // Barrier poses are tinted at their source, before the full-screen passes.
  if(args[0]?.cpu.mem[0xb0]&&this.barrierSource143)return drawPlayer(ctx,...args);
  return c.drawTinted143(ctx,drawPlayer,...args);
 };
 // Native fallback pixels are recolored only at nontransparent P1 OAM pixels
 // whose actual raster color matches that sprite. No palette/RAM edits.
 const nativeOnFrame=onFrame;
 onFrame=function(buffer){nativeOnFrame(buffer);if(skipPresentation048||c.profile.run?.character!=='red'||!nes)return;
  const p=ContraJP.getPlayer(nes.ppu);if(!p||showHD&&hdAvailable()&&actors.resolve(nes,p))return;
  const ppu=nes.ppu;
  for(const part of p.parts){const count=ppu.f_spriteSize?2:1,base=ppu.f_spriteSize?((part.tile&1)*256+(part.tile&254)):part.tile+(ppu.f_spPatternTable?256:0),flip=part.attr&64,flipY=part.attr&128;
   for(let yy=0;yy<8*count;yy++)for(let xx=0;xx<8;xx++){const x=part.x+xx,y=part.y+yy;if(x<0||x>=256||y<0||y>=240)continue;const sy=flipY?8*count-1-yy:yy,sx=flip?7-xx:xx,index=ppu.ptTile[base+(sy>>3)]?.pix[(sy&7)*8+sx];if(!index)continue;const color=ppu.sprPalette[(part.attr&3)*4+index],r=color&255,g=color>>8&255,b=color>>16&255;if(b>r*1.18&&b>g*1.08&&buffer[y*256+x]===color)words[y*256+x]=0xff000000|b|(Math.round(g*.6)<<8)|(Math.round(r*.65)<<16);}
  }rx.putImageData(pixels,0,0);
 };
 c.start=async function(stage=0,mode='campaign',character='blue',remaining=c.initialLives(mode),keepRun=false){
  if(booting)return;
  c.failed=false;hide('failure-menu');hide('character-menu');hide('settings-menu');hide('stage-menu');
  if(!keepRun)c.profile.run={id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8),mode,character,stage,remaining,spread116:test135||mode==='campaign'&&!!c.profile.settings.spread116,startingLives:c.initialLives(mode),restartRequired:false,completed:false};
  else Object.assign(c.profile.run,{stage,remaining,restartRequired:false,completed:false});
  c.active=true;c.snapshot=null;c.lastNativeStage=stage;c.lastSaveFrame=0;c.pendingCheckpoint=true;
  screenState('game');await begin(stage,false);c.sync();
 };
 // Capture and serialize the initial checkpoint while input is still paused.
 // Otherwise begin() unlocks the first frame before this large initial write.
 window.beforeGameplayReady106=async()=>{if(!c.active)return;await c.persist(true);c.pendingCheckpoint=false;c.criticalSave=false;c.lastSaveFrame=frame;};
 // Assign only at new-run spawn and after loss of a life. Pickups still work.
 grantPlaytestLives=function(){const r=c.profile.run;if(r?.spread116)nes.cpu.mem[0xaa]=3;nes.cpu.mem[0x32]=Math.max(0,(r?.remaining||c.initialLives(r?.mode))-1);};
 const originalCreate=createCore;
 createCore=function(...args){const result=originalCreate(...args),core=nes,nativeWrite=core.cpu.write.bind(core.cpu),nativeFrame=core.frame.bind(core);
  core.cpu.write=function(address,value){
   if(address!==0x32&&address!==0x38)return nativeWrite(address,value);
   const old=this.mem[address],r=c.profile.run,active=c.active&&!booting&&started&&r&&!r.restartRequired&&!r.completed;
   if(active&&address===0x32&&r.mode==='challenge'&&value>old){value=old;c.stats.suppressedBonuses++;}
   const output=nativeWrite(address,value);
   if(active&&address===0x32&&value!==old){if(value<old){c.stats.deaths++;c.criticalSave=true;}else{c.stats.bonusLives+=value-old;c.criticalSave=true;}r.remaining=this.mem[0x32]+1;}
   if(active&&address===0x38&&!old&&value){r.remaining=0;r.restartRequired=true;c.snapshot=null;c.stats.deaths++;c.criticalSave=true;}
   return output;
  };
  core.frame=function(){const state=core.cpu.mem[0x90],output=nativeFrame(),m=core.cpu.mem;
   if(c.active&&!booting&&started&&c.profile.run?.spread116&&state!==1&&m[0x90]===1&&m[0x2c]===4&&m[0xae]&&!m[0xaa])m[0xaa]=3;
   c.afterFrame(core);return output;};return result;
 };
 c.afterFrame=function(core){
  if(!c.active||booting||!started||core!==nes)return;const r=c.profile.run,m=core.cpu.mem;if(!r)return;
  const stage=m[0x30];
  if(!r.restartRequired&&!r.completed&&stage<8&&stage!==c.lastNativeStage){
   if(stage===c.lastNativeStage+1){c.profile.cleared=[...new Set([...c.profile.cleared,c.lastNativeStage])].sort();c.criticalSave=true;}
   r.stage=stage;c.lastNativeStage=stage;c.pendingCheckpoint=true;
  }
  if(!r.completed&&m[0x18]===6&&stage===8){c.profile.cleared=[...new Set([...c.profile.cleared,7])].sort();r.completed=true;c.criticalSave=true;c.snapshot=null;}
  if(r.completed&&m[0x18]!==6){paused=true;queueMicrotask(()=>{c.home();toast('八关通关！已解锁的关卡可随时重玩。');});}
  if(r.restartRequired&&!c.failed&&(m[0x106]===110||m[0x107]===110||m[0x108]===110||m[0x109]===110)){
   paused=true;c.failed=true;queueMicrotask(()=>c.showFailure());
  }
  const safe=m[0x18]===5&&m[0x2c]===4&&m[0x90]===1&&!m[0x38]&&!m[0xc6]&&!m[0xa4]&&!m[0xa0]&&!m[0xba];
  if(c.criticalSave||safe&&(c.pendingCheckpoint||frame-c.lastSaveFrame>=720)){
   c.criticalSave=false;c.pendingCheckpoint=false;c.lastSaveFrame=frame;
   if(!c.saveScheduled){c.saveScheduled=true;queueMicrotask(()=>{c.saveScheduled=false;c.persist(true);});}
  }
 };
 c.showFailure=()=>{
  releaseKeys();audio.clear();screenState('failure');show('failure-menu');const r=c.profile.run,target=r.mode==='challenge'?0:r.stage;
  $('failure-title').textContent=r.mode==='challenge'?'挑战结束':'整装，再出发';
  $('failure-detail').textContent=r.mode==='challenge'?'三条命已用完，这次挑战将从第一关重新开始。':`本轮生命已用完，可从第 ${target+1} 关起点重新开始，不限续关次数。`;
  $('retry-run').textContent=`从第 ${target+1} 关重新开始`;c.persist(false);music048.update();
 };
 const musicUpdate=music048.update.bind(music048);
 music048.update=function(){if(c.failed&&started){const was=paused;paused=false;try{return musicUpdate();}finally{paused=was;}}return musicUpdate();};
 c.resume=async()=>{
  await c.pending;const r=c.profile.run;if(!r||r.completed)return;
  if(r.restartRequired||!c.snapshot)return c.start(r.mode==='challenge'&&r.restartRequired?0:r.stage,r.mode,r.character,r.restartRequired?c.retryLives(r):r.remaining,true);
  const snapshot=c.snapshot;await pcReady;await hdReady;if(!renderAssetsReady)throw Error(gameBootState.hdError);await audio.init();music048.stop();booting=true;paused=true;compatibleSession=!renderAssetsReady;actors.reset();
  try{createCore();ContraJP.restoreState(nes,structuredClone(snapshot.state));camera={...snapshot.camera};frame=snapshot.frame;clock=frame/60;practice=false;level=nes.cpu.mem[0x30];lastLevel=level;lastX=nes.cpu.mem[0xfd];lastY=nes.cpu.mem[0xfc];started=true;c.active=true;c.failed=false;c.lastNativeStage=r.stage;booting=false;releaseKeys();audio.clear();screenState('game');hide('failure-menu');hide('character-menu');menu(false);tick();toast('已继续上次存档点');}
  catch(error){booting=false;c.home();throw error;}
 };
 save=()=>c.persist(true);
 load=()=>c.resume();
 const nativeMenu=menu;
 menu=function(open){const result=nativeMenu(open);if(open){hide('character-menu');hide('settings-menu');hide('failure-menu');screenState('title');c.sync();if(c.active)c.persist(true);}else screenState('game');return result;};
 const nativeRefresh=refreshBootUI;
 refreshBootUI=function(){nativeRefresh();if(c.ready)c.sync();};
 $('new-game').onclick=()=>c.select();$('resume').onclick=()=>handle(c.resume());
 $('practice').onclick=()=>{paused=true;hide('menu');show('stage-menu');screenState('stages');c.sync();};
 $('stage-back').onclick=()=>{hide('stage-menu');show('menu');screenState('title');c.sync();};
 $('selection-back').onclick=()=>{hide('character-menu');show('menu');screenState('title');c.sync();};
 for(const b of document.querySelectorAll('[data-character]'))b.onclick=()=>c.chooseCharacter(b.dataset.character);
 $('launch-run').onclick=()=>{const s=c.selection,mode=$('mode-challenge').checked?'challenge':'campaign';handle(c.start(s.replay?s.stage:0,mode,s.character));};
 $('retry-run').onclick=()=>{const r=c.profile.run;handle(c.start(r.mode==='challenge'?0:r.stage,r.mode,r.character,c.retryLives(r),true));};
 $('failure-home').onclick=()=>{c.persist(false);c.home();};
 document.querySelectorAll('#stage-grid .mission').forEach((b,i)=>{const tag=document.createElement('small');tag.className='stage-lock';b.querySelector('.caption').append(tag);b.onclick=()=>{if(c.canSelectStage(i))c.select(i,true);};});
 $('open-settings').onclick=()=>{hide('menu');show('settings-menu');screenState('settings');};
 $('settings-back').onclick=()=>{hide('settings-menu');show('menu');screenState('title');c.persist(false);c.sync();};
 const settingsKeys=['hd','materials','depth-preview','surface-detail','far-scenery','campaign-weather','effects'];
 function readSettings(){const s={...c.profile.settings,volume:Number($('volume').value),sfxVolume:Number($('sfx-volume').value)};for(const key of settingsKeys)s[key]=$(key).checked;c.profile.settings=s;}
 for(const key of settingsKeys){$(key).addEventListener('change',()=>{readSettings();c.persist(false);});}
 $('sfx-volume').oninput=e=>audio.sfxVolume=Number(e.target.value)/100;
 $('sfx-volume').addEventListener('change',()=>{readSettings();c.persist(false);});
 $('volume').addEventListener('change',()=>{readSettings();c.persist(false);});
 $('settings-fullscreen').onclick=()=>handle(fullscreen());
 window.campaignReady059=(async()=>{
  try{
   let stored=window.desktop?.campaignRead?await desktop.campaignRead():{text:localStorage.getItem('contra-hd-campaign-v064-test99')};
   if(stored?.text){const d=validate(JSON.parse(stored.text));c.profile={...d,settings:d.settings||{}};delete c.profile.snapshot;c.snapshot=d.snapshot||null;if(stored.backup)c.restoredBackup=true;}
   else{
    const text=window.desktop?await desktop.load():localStorage.getItem('contra-hd-save-test99-v064');
    if(text)try{const old=JSON.parse(text);if(old.format==='contra-hd-pc-v005'&&old.romSHA1===romHash&&old.state?.cpu?.mem?.[0x30]<8){const stage=old.state.cpu.mem[0x30];old.state.cpu.mem[0x32]=98;old.state.cpu.mem[0x38]=0;c.profile.run={id:'legacy-'+Date.now(),mode:'campaign',character:'blue',stage,remaining:99,restartRequired:false,completed:false};c.snapshot={state:old.state,camera:old.camera,frame:old.frame};c.importedLegacy=true;}}catch{}
   }
  }catch(error){c.saveError=error.message;}
  const s=c.profile.settings;
  for(const key of settingsKeys)if(typeof s[key]==='boolean'&&$(key).checked!==s[key]){$(key).checked=s[key];$(key).dispatchEvent(new Event('change'));}
  if(Number.isFinite(s.volume)){$('volume').value=Math.max(0,Math.min(100,s.volume));audio.setVolume(Number($('volume').value)/100);}
  $('sfx-volume').value=Number.isFinite(s.sfxVolume)?s.sfxVolume:$('volume').value;
  audio.sfxVolume=Number($('sfx-volume').value)/100;
  readSettings();
  c.ready=true;c.sync();boot059.phase('profile');return true;
 })();
 window.pcReady.then(()=>{boot059.phase('core');c.sync();}).catch(()=>{boot059.failed=true;$('boot-detail').textContent='游戏程序未能加载，请重新打开或重新加载。';$('boot-reload').hidden=false;});
 $('boot-reload').onclick=()=>location.reload();
 Promise.all([window.hdReady,window.campaignReady059]).then(([hd])=>{if(hd){c.drawPortraits();c.sync();
   requestAnimationFrame(()=>requestAnimationFrame(()=>{
    if(!started&&!booting)screenState('title');
    boot059.finish();
   }));}else{boot059.failed=true;$('boot-detail').textContent='高清资源未准备好，请重新加载。'+(gameBootState.hdError||'');$('boot-reload').hidden=false;c.sync();}});
 // The native HUD count still follows native reserves and this wrapper changes
 // only the pre-game placeholder from the retired 99-life development mode.
 const originalPaint=paint;paint=function(){const result=originalPaint();if(!started)$('lives-count').textContent=String(c.initialLives('campaign'));else if(c.profile.run)document.querySelector('.brand small').textContent=`v0.135 · ${c.profile.run.mode==='challenge'?'闯关模式':'剧情模式'} · ${c.profile.run.character==='red'?'兰斯':'比尔'}`;return result;};
 window.runVerification=async()=>{
  verifying=true;await pcReady;if(!await hdReady)throw Error('HD not ready');await campaignReady059;
  const c=campaign059,checks={boot:boot059.percent===100,noCompatibilityEntry:!$('boot-compatible')},stages=[];
  const savedCleared=c.profile.cleared.slice(),savedProgress=JSON.stringify(c.snapshot);c.profile.cleared=[];c.sync();
  const buttons=[...document.querySelectorAll('#stage-grid .mission')];
  checks.allStagesOpenOnFreshProfile=buttons.length===8&&buttons.every(b=>!b.disabled&&!b.classList.contains('locked'));
  checks.stageSelectionWorks=buttons.every((b,i)=>{b.click();return c.selection.stage===i&&!$('character-menu').hidden;});
  checks.unlockDoesNotFakeClears=c.profile.cleared.length===0&&JSON.stringify(c.snapshot)===savedProgress;
  c.profile.cleared=savedCleared;c.home();
  for(let stage=0;stage<8;stage++){
   await c.start(stage,'campaign',stage%2?'red':'blue');paused=true;const before=JSON.stringify(nes.toJSON());paint();
   stages.push({stage:stage+1,reserves:nes.cpu.mem[0x32],remaining:c.profile.run.remaining,readOnly:before===JSON.stringify(nes.toJSON()),colors:new Set(new Uint32Array(ctx.getImageData(0,0,1024,960).data.buffer)).size});
  }
  checks.eightStages99=stages.every(r=>r.reserves===98&&r.remaining===99&&r.colors>128&&r.readOnly);
  await c.start(3,'campaign','blue');paused=true;
  const cpu=nes.cpu,ret=cpu.REG_PC,sp=cpu.REG_SP,a=cpu.REG_ACC,x=cpu.REG_X,y=cpu.REG_Y,status=cpu.getStatus();cpu.mem[0x10]=0;cpu.push(ret>>8);cpu.push(ret&255);cpu.REG_PC=0xd930-1;let returned=false;
  for(let n=0;n<10000;n++){cpu.emulate();if(cpu.REG_PC===ret&&cpu.REG_SP===sp){returned=true;break;}}
  cpu.REG_ACC=a;cpu.REG_X=x;cpu.REG_Y=y;cpu.setStatus(status);
  checks.nativeDeathConsumesOne=returned&&cpu.mem[0x32]===97&&c.profile.run.remaining===98;
  const savedFrame=frame;await c.persist(true);await c.resume();paused=true;
  checks.continuePreservesRemaining=nes.cpu.mem[0x30]===3&&nes.cpu.mem[0x32]===97&&c.profile.run.remaining===98&&frame===savedFrame+1;
  nes.cpu.write(0x32,98);checks.normalBonusRetained=nes.cpu.mem[0x32]===98&&c.profile.run.remaining===99;
  nes.cpu.write(0x38,1);await c.resume();paused=true;
  checks.normalRetry99=nes.cpu.mem[0x30]===3&&nes.cpu.mem[0x32]===98&&c.profile.run.remaining===99;
  await c.start(3,'challenge','red');paused=true;checks.challengeStill3=nes.cpu.mem[0x32]===2;
  nes.cpu.write(0x32,3);checks.challengeBonusSuppressed=nes.cpu.mem[0x32]===2;
  nes.cpu.write(0x38,1);await c.resume();paused=true;checks.challengeRetryStage1=nes.cpu.mem[0x30]===0&&nes.cpu.mem[0x32]===2;
  await c.start(0,'campaign','blue');paused=true;await c.persist(true);c.home();
  return {version:'0.73.0-test99',passed:Object.values(checks).every(Boolean),checks,stages,fixture:true,fullCampaignClear:false};
 };

})();

// The front end has no attract/demo timer. A title-screen tick is also blocked
// explicitly; native initialization remains allowed only during booting.
const menuNativeTick060=tick;
tick=function(){if(!started&&!booting)return;return menuNativeTick060();};
window.menuPolicy060={automaticDemo:false};
const finishMenuBoot060=boot059.finish;
boot059.finish=function(){finishMenuBoot060();queueMicrotask(()=>music048.update());};
