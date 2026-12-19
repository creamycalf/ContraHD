'use strict';
const $=id=>document.getElementById(id),screen=$('screen'),ctx=screen.getContext('2d');
const raw=document.createElement('canvas');raw.width=256;raw.height=240;
const rx=raw.getContext('2d'),pixels=rx.createImageData(256,240),words=new Uint32Array(pixels.data.buffer);
const pad=jsnes.Controller,audio=new GameAudio(),renderer=new SceneRenderer088(),actors=new MechanicalActors075(),presentation=new CompleteCampaignPresentation(),surface=new WorldSurface(),particles=new IntegratedCampaignParticles062(),keys=new Set();
const missions=[['丛林','JUNGLE','河岸 / 断桥 / 基地入口'],['基地一','BASE 01','纵深走廊 / 电子屏障'],['瀑布','WATERFALL','纵向攀登 / 水幕岩壁'],['基地二','BASE 02','纵深走廊 / 防卫机关'],['雪原','SNOW FIELD','冰岩 / 雪松 / 装甲车'],['能源区','ENERGY ZONE','高温管道 / 火焰机关'],['机库','HANGAR','重型机械 / 轨道闸门'],['异形巢穴','ALIEN LAIR','有机腔室 / 异形核心']];
const bindings=Controls073.bindings;
let verifying=false,deferFramePaint=false,skipPresentation048=false;window.framePacingStats={steps:0,presents:0};
let rom,nes,started=false,paused=true,booting=false,frame=0,level=0,clock=0,previous=0,lag=0,showHD=true,materials=true,effects=true,checkpoint,practice=false,renderAssetsReady=false,compatibleSession=false;
window.gameBootState={coreReady:false,hdReady:false,hdError:null};
function hdAvailable(){return renderAssetsReady&&!compatibleSession}
function renderStatus(){const node=$('render-status');if(node)node.textContent=hdAvailable()?'高清画面':'原版兼容画面';}
let camera={x:0,y:0},lastX=0,lastY=0,lastLevel=-1,gamepadButtons=new Set(),toastTimer=0,lastFrameBuffer;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function toast(text){$('toast').textContent=text;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2600)}
function menu(open){paused=open;$('menu').hidden=!open;$('stage-menu').hidden=true;$('resume').hidden=!started;$('save').hidden=!started;releaseKeys();audio.clear();if(!open){if(renderAssetsReady)compatibleSession=false;renderStatus();audio.unlock?.();screen.focus()}}
function gameplayPresentationActive(){const m=nes?.cpu.mem;return !!(started&&m&&m[0x18]===5&&(m[0x2c]===4||m[0x2c]>=4&&m[0x2c]<=10&&nes.mmap.toJSON().jpChrBanks?.[0]===1))}
// Native transitions and ROM credits must advance visibly in every display mode.
// This reads the most recent PPU output; it never changes the native clock.
let endingThanksClock108=null;
function paintIntermission063(play,hd,terrain){
 window.presentationFlowStats063={branch:play?'gameplay':'native',held:false};
 if(play||!started||booting){endingThanksClock108=null;return false;}
 if(!window.native122&&window.campaign059?.active&&campaign059.profile.run?.restartRequired){
   ctx.save();ctx.fillStyle='#05090e';ctx.fillRect(0,0,1024,960);ctx.restore();
   window.presentationFlowStats063.branch='failure';return true;
  }
  ctx.imageSmoothingEnabled=false;ctx.drawImage(raw,0,0,1024,960);
 const ram109=nes.cpu.mem,step109=ram109[0x2c];
 if(ram109[0x18]===5&&(step109===10||step109===5||step109<=3)){
  const next=ram109[0x30]+(step109===10||step109===5?1:0);
  if(next>0&&next<8){
   ctx.save();ctx.fillStyle='#05090e';ctx.fillRect(0,0,1024,960);
   ctx.translate(512,480);ctx.textAlign='center';
   if(document.body.dataset.display==='stretch')ctx.scale((1024/960)*screen.parentElement.clientHeight/screen.parentElement.clientWidth,1);
   ctx.fillStyle='#e6ad55';ctx.font='bold 32px monospace';ctx.fillText('STAGE  0'+(next+1),0,-92);
   ctx.fillStyle='#fff4db';ctx.font='bold 56px Microsoft YaHei';ctx.fillText(missions[next][0],0,0);
   ctx.font='30px Microsoft YaHei';ctx.fillText((campaign059.profile.run?.character==='red'?'兰斯':'比尔')+'    ×    '+(ram109[0x32]+1),0,86);
   ctx.restore();window.presentationFlowStats063.branch='stage-card';return true;
  }
 }
 // Use the existing HD sequence up to the native credits cue.
 if(ram109[0x18]===6&&ram109[0x19]<5&&hd){
  endingThanksClock108=null;
  // The painted film occupies rows 112..704. Use the letterbox space
  // to keep the helicopter and island proportional on a 16:9 display.
  const box=screen.parentElement;
  const scale=ram109[0x19]&&document.body.dataset.display==='stretch'?Math.min(1.57,Math.max(1,box.clientWidth/box.clientHeight*960/1024)):1;
  ctx.save();
  if(scale>1){ctx.translate(0,480-408*scale);ctx.scale(1,scale)}
  const drawn=ending048.draw(ctx,nes,lastFrameBuffer);ctx.restore();
  if(drawn){
   window.presentationFlowStats063={branch:'ending-hd',held:false,frame};return true;
  }
 }
 if(ram109[0x18]===6&&ram109[0x19]===5){
  if(!endingThanksClock108||endingThanksClock108.core!==nes||frame<endingThanksClock108.start)endingThanksClock108={core:nes,start:frame};
  const cue=music048.data?.cues?.ending,observation=music048.observation;
  const cueStart=observation?.core===nes&&observation.token?.startsWith('ending:')?observation.at:endingThanksClock108.start;
  const duration=cue?.duration||77.6166666667,elapsed=Math.max(0,(frame-cueStart)/60);
  thanks116(ctx,elapsed,duration);
  window.presentationFlowStats063={branch:'ending-album',held:false,frame};return true;
 }else endingThanksClock108=null;
 window.presentationFlowStats063={branch:nes.cpu.mem[0x18]===6?'ending-native':'intermission-native',held:false,stage:level+1,frame,nativeRoutine:nes.cpu.mem[0x2c]};
 return true;
}

// Resolve the lowest solid shoe row once per sprite rectangle. Ignore sparse
// antialiasing and retain native animation in the perspective rooms.
const soleCache115=new WeakMap();
function sole115(core,stage,standing){
 const y=core.cpu.mem[0x31a],fallback=[5,0,6,0,1,3,3,4][stage]||0;
 if(!standing||stage===1||stage===3||!y)return {lift:0,foot:y+17};
 const p=ContraJP.getPlayer(core.ppu),s=p&&actors.resolve(core,p);
 if(!s?.image||!s.sw||!s.sh||s.flipY)return {lift:fallback,foot:y+17-fallback};
 const bottom=poseBottom124(s,p);
 let target=y+(stage===2&&renderer.wholeStats?.origin?.y<=7?11:12);
 // A standing pose at the snow ledge can still carry the last takeoff
 // offset. Snap only the grounded support row within the current tile.
 if(stage===4){
  const row=Math.round(target/16)*16;
  if(Math.abs(row-target)<=6)target=snowContact124(row,(renderer.wholeStats?.origin?.x||0)+core.cpu.mem[0x334]);
 }
 // The cart deck moves with its OAM frame. Its visible lip is lower than
 // the stationary terrain probe. Require same-frame horizontal support.
 if(stage===6){
  const x=core.cpu.mem[0x334];
  const deck=actors.enemiesDrawn?.find(a=>/^campaign-details\/[67]$/.test(a.index)&&
   x>=a.x&&x<a.x+a.w&&Math.abs(a.y-target)<=4);
  if(deck)target=deck.y;
  else {
   // Stand on the tread between the railing and front bevel.
   const wx=(renderer.wholeStats?.origin?.x||0)+x;
   if(target===112)target=wx<600?117:116;
   else if(target===144)target=147;
   else if(target===176)target=wx<1000?181:wx<3300?179:177;
   else if(target===208)target=wx<1000?214:211;
  }
 }
 // Floating rocks in the waterfall: stand on the drawn slab, not on the
 // ledge line the ROM would use for fixed ground.
 if(stage===2){
  const m=core.cpu.mem;
  for(let i=0;i<16;i++)if(m[0x4b8+i]&&m[0x528+i]===16&&Math.abs(m[0x33e+i]-m[0x334])<=20&&Math.abs(m[0x324+i]-28-y)<=2){target=m[0x324+i]-11;break;}
 }
 // During landing, OAM can still show the last airborne pose for one tick.
 const lift=Math.max(-8,Math.min(stage===4&&target===198?11:8,Math.round((bottom-target)*4)/4));
 return {lift,foot:bottom-lift,bottom,target};
}
// Closed state of the retractable three-port unit. Never cover the
// firing or destroyed tiles, and keep native actors above the shutter.
function shutter132(g,ppu,width){
 const tiles=ppu.bgTileContext;
 if(tiles[80*320+160]!==28||tiles[88*320+160]!==168)return;
 const scale=document.body.dataset.display==='stretch'?Math.min(width/1024,2.1875):1;
 g.save();g.translate(width/2,0);g.scale(scale*4,4);
 g.fillStyle='#090f0d';g.fillRect(-15,66,30,29);
 const metal=g.createLinearGradient(-15,0,15,0);
 ['#353723','#898754','#42462f','#838154','#30331c'].forEach((c,i)=>metal.addColorStop(i/4,c));
 g.fillStyle=metal;g.fillRect(-14,67,28,27);
 for(let y=69;y<94;y+=4){
  g.fillStyle='#171d16';g.fillRect(-12,y,24,3);
  g.fillStyle='#555b40';g.fillRect(-12,y,24,1);
 }
 g.restore();
}
function paint(){
 if(!nes)return;
 const livesText=started?String(nes.cpu.mem[0x38]?0:nes.cpu.mem[0x32]+1):'3';if($('lives-count').textContent!==livesText)$('lives-count').textContent=livesText;ctx.imageSmoothingEnabled=false;
 const foreground=window.nativeForeground088??=document.createElement('canvas');const ratio106=screen.parentElement.clientWidth/screen.parentElement.clientHeight,wholeActors106=document.body.dataset.display==='wide'&&renderer.worldStages?.[level]?.kind==='horizontal'&&ratio106>4/3+.001;window.nativeActorPadding106=wholeActors106?256:0;const foregroundWidth=document.body.dataset.display==='stretch'?Math.round(960*ratio106):wholeActors106?Math.ceil(960*ratio106)+512:1024;if(foreground.width!==foregroundWidth){foreground.width=foregroundWidth;foreground.height=960;}const fx=foreground.getContext('2d');fx.setTransform(1,0,0,1,0,0);fx.clearRect(0,0,foreground.width,960);
 if(window.nativeActorPadding106)fx.translate(window.nativeActorPadding106,0);
 const play=gameplayPresentationActive(),hd=showHD&&hdAvailable(),terrain=materials&&hdAvailable(),layout=window.widescreenLayoutAudit;
 window.wideBackgroundOnly088=!!(play&&terrain&&document.body.dataset.display==='wide'&&renderer.worldStages?.[level]?.kind==='horizontal'&&layout&&layout.frame.width/layout.frame.height>4/3+.001);
 if(paintIntermission063(play,hd,terrain))return;
 if(play&&surface.lastKey!==frame){surface.update(nes);surface.lastKey=frame;}
 const background=play&&(terrain||hd)?renderer.draw(raw,nes.ppu,level,clock,camera,effects,surface,terrain,hd):raw;
 window.sceneBackground106=background;
 if(document.body.dataset.display!=='stretch'&&!window.wideBackgroundOnly088)ctx.drawImage(background,0,0,1024,960);
 if(play&&level===2&&document.body.dataset.display==='wide')window.waterfallEdges146?.(ctx,0,1024);
 if(document.body.dataset.display==='original')window.drawCanopyOriginal106?.(ctx);
 if(play){
  // Store explicit foreground alpha, never infer actors by differencing two
  // opaque backgrounds (which can restore a whole old-width scene panel).
  if(level===0&&terrain&&renderer.trialScenes?.enabled&&renderer.wholeStats?.origin?.x===3072){
   fx.save();
   if(document.body.dataset.display==='stretch')fx.scale(foreground.width/1024,1);
   passage117(fx,nes.ppu.bgTileContext);
   fx.restore();
  }
  if(effects&&hdAvailable())particles.paint(fx,level,clock,camera,nes,surface,renderer);
  if(hd){actors.surface=surface;actors.turrets(fx,nes);const m111=nes.cpu.mem;
   const standing111=m111[0x90]===1&&!m111[0xa0]&&!m111[0xa4]&&!m111[0xb2]&&!(m111[0xb4]&1);
   let contact=sole115(nes,level,standing111&&terrain);
   window.contactAudit111={standing:standing111,...contact};
   if(level===3&&renderer.wholeStats?.boss)shutter132(fx,nes.ppu,foreground.width);
   actors.enemies(fx,nes,frame);
   // Moving decks are available only after the current OAM pass.
   if(level===6&&standing111&&terrain){
    contact=sole115(nes,level,true);
    window.contactAudit111={standing:true,...contact};
   }
   const lift111=contact.lift;
   fx.save();fx.translate(0,-lift111*4);try{actors.player(fx,nes)}finally{fx.restore()}presentation.drawHUD(fx,nes,actors);}
  if(document.body.dataset.display!=='stretch'&&!window.wideBackgroundOnly088)ctx.drawImage(foreground,0,0);
  if(document.body.dataset.display!=='stretch'&&renderer.mechanismOverlay066&&terrain&&!renderer.mechanismWorldView106){fx.globalCompositeOperation='destination-over';fx.drawImage(renderer.mechanismOverlay066,0,0);fx.globalCompositeOperation='source-over';}
  if(renderer.jawOverlay106&&terrain&&window.wideBackgroundOnly088){fx.globalCompositeOperation='destination-over';fx.drawImage(renderer.jawOverlay106,0,0);fx.globalCompositeOperation='source-over';}
 }else if(hd)presentation.drawCinematic(ctx,nes,lastFrameBuffer);
}
function onFrame(buffer){lastFrameBuffer=buffer;if(skipPresentation048)return;for(let i=0;i<buffer.length;i++)words[i]=0xff000000|buffer[i];rx.putImageData(pixels,0,0)}
function createCore(startLevel=0){surface.lastKey=null;nes=new jsnes.NES({emulateSound:true,sampleRate:audio.context?.sampleRate||48000,onFrame,onAudioSample:(l,r)=>{if(!booting&&!skipPresentation048)audio.sample(l,r)}});nes.opts.mix132=audio;ContraJP.loadJapan(nes,rom);nes.ppu.hdEntitySet=()=>actors.hiddenEntities(nes,showHD&&hdAvailable());nes.ppu.hdSpriteIndices=()=>showHD&&hdAvailable()?presentation.hiddenIndices(nes):new Set();ContraJP.installRenderFilter(nes,()=>!window.native122&&showHD&&hdAvailable()&&gameplayPresentationActive());if(startLevel>0){const original=nes.cpu.emulate.bind(nes.cpu);let applied=false;nes.cpu.emulate=function(){if(!applied&&this.REG_PC===0xcc41&&this.mem[0x2c]===0){this.mem[0x30]=startLevel;applied=true;}return original()}}}
function updateLevel(){const current=nes.cpu.mem[0x30];if(current>=0&&current<8){level=current;if(lastLevel!==level){camera={x:0,y:0};lastX=nes.cpu.mem[0xfd];lastY=nes.cpu.mem[0xfc];lastLevel=level;window.prepareNewArtStage?.(level+1);$('level-name').textContent=`${String(level+1).padStart(2,'0')} / ${missions[level][0]}${practice?' · 练习':''}`;if(started&&!booting)toast(`第 ${level+1} 关 · ${missions[level][0]}`)}}const x=nes.cpu.mem[0xfd],y=nes.cpu.mem[0xfc],dx=(x-lastX+256)%256,dy=(lastY-y+256)%256;if(level===2){if(dy<8)camera.y-=dy}else if(dx<8)camera.x+=dx;lastX=x;lastY=y;}
function syncWideWorld088(){
 if(!renderer.wideWorld||!nes||nes.cpu.mem[0x2c]!==4)return;
 if(renderer.worldCore088!==nes){renderer.wideWorld.reset();renderer.worldCore088=nes;}
 renderer.wideWorld.attachNativeCore(nes);
 const s=renderer.worldStages[level],origin=renderer.getOrigin(s,nes.ppu);
 renderer.nativeBridge088=renderer.wideWorld.syncNative(nes.cpu.mem,origin,nes.wideGeneration088);
}
function tick(){nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);syncWideWorld088();if(!booting&&!deferFramePaint)paint()}
// v021: user-authorized 99 total lives for visual playthroughs only.
// Native RAM stores reserve lives; 98 reserves plus the current life = 99.
function grantPlaytestLives(){nes.cpu.mem[0x32]=98;if(nes.cpu.mem[0x22]===1)nes.cpu.mem[0x33]=98;}
async function begin(startLevel=0,isPractice=false){if(booting)return;booting=true;paused=true;$('loading').textContent=`准备进入${missions[startLevel][0]}…`;document.querySelectorAll('.menu-actions button,.mission').forEach(b=>b.disabled=true);try{await window.pcReady;await window.hdReady;if(!renderAssetsReady)throw Error(gameBootState.hdError);compatibleSession=false;await audio.init();started=false;releaseKeys();createCore(startLevel);actors.reset();practice=isPractice;frame=0;lastLevel=-1;await initializeNative048(startLevel);nes.buttonUp(1,pad.BUTTON_START);if(nes.cpu.mem[0x30]!==startLevel||nes.cpu.mem[0x2c]!==4)throw Error('关卡初始化未完成');grantPlaytestLives();started=true;checkpoint=nes.toJSON();
// Prepare/decode the selected scene and warm GPU composition while input is
// still paused. No native frame advances during this loading work.
await window.prepareNewArtStage?.(startLevel+1);
while(renderer.trialScenes?.loading.has(startLevel+1))await sleep(0);
await window.projectionSceneryReady106;
await Promise.all(window.environmentResources106||[]);
await window.prepareStageResources106?.(startLevel+1);
for(let warm=0;warm<3;warm++){paint();await new Promise(requestAnimationFrame);}
booting=false;await window.beforeGameplayReady106?.();await window.finishStageLoading106?.();audio.clear();menu(false);tick();
 // The menu hides the composite on some GPUs. Submit visible layers under
 // the curtain and let first presentation settle before accepting input.
 paused=true;
 try{
  const initial=clock;
  for(let i=0;i<12;i++){
   try{
    // Warm the next waterfall cycle, then restore the exact clock.
    clock=i===0&&level===2?Math.ceil(initial)+2:initial;
    paint();
   }finally{clock=initial}
   await new Promise(requestAnimationFrame);
  }
 }finally{paused=false}
 toast(`第 ${level+1} 关 · ${missions[level][0]}`);$('loading').textContent='已就绪'}catch(error){booting=false;menu(true);$('loading').textContent=error.message;throw error}finally{document.querySelectorAll('.menu-actions button,.mission').forEach(b=>b.disabled=false)}}
function setKey(code,down){if(down)keys.add(code);else keys.delete(code);if(!nes||bindings[code]===undefined)return;const button=bindings[code],held=Object.keys(bindings).some(k=>bindings[k]===button&&keys.has(k));held?nes.buttonDown(1,button):nes.buttonUp(1,button)}
function releaseKeys(){for(const code of [...keys])setKey(code,false);if(nes)for(const b of Object.values(bindings))nes.buttonUp(1,b);gamepadButtons.clear()}
function pollPad(){const g=[...navigator.getGamepads()].find(Boolean);if(!g){if($('pad-status').textContent!=='支持标准手柄')$('pad-status').textContent='支持标准手柄';return}$('pad-status').textContent=`手柄已连接 · ${g.id.split('(')[0].slice(0,24)}`;const held=new Set(),p=g.buttons;const swap=window.campaign059?.profile.settings.swapPad109;for(const [index,b]of [[0,pad.BUTTON_A],[1,pad.BUTTON_B],[2,pad.BUTTON_B],[3,pad.BUTTON_A],[8,pad.BUTTON_SELECT],[9,pad.BUTTON_START],[12,pad.BUTTON_UP],[13,pad.BUTTON_DOWN],[14,pad.BUTTON_LEFT],[15,pad.BUTTON_RIGHT]])if(p[swap&&index<4?index^1:index]?.pressed)held.add(b);if(g.axes[0]<-.35)held.add(pad.BUTTON_LEFT);if(g.axes[0]>.35)held.add(pad.BUTTON_RIGHT);if(g.axes[1]<-.35)held.add(pad.BUTTON_UP);if(g.axes[1]>.35)held.add(pad.BUTTON_DOWN);for(const b of held)nes.buttonDown(1,b);for(const b of gamepadButtons)if(!held.has(b)&&!Object.keys(bindings).some(k=>bindings[k]===b&&keys.has(k)))nes.buttonUp(1,b);gamepadButtons=held;}
// rAF timestamps are rounded. Keep fractional debt, but don't miss a
// presentation for a 16.6 ms interval followed by a 16.7 ms interval.
function loop(time){requestAnimationFrame(loop);const elapsed=previous?Math.min(100,time-previous):0;previous=time;if(paused||booting||!started){lag=0;return}lag+=elapsed;pollPad();let count=0;deferFramePaint=true;try{while(lag+.35>=1000/60&&count<5){tick();lag-=1000/60;count++;if(window.fastBatch111){lag=Math.min(lag,1000/60);break}}}finally{deferFramePaint=false}audio.flush();if(window.FRAME_PACING_PROBE106)(window.framePacingProbe106??=[]).push({time,elapsed,count,lag,at:performance.now()});if(count){paint();framePacingStats.steps+=count;framePacingStats.presents++}}
async function save(){if(!started)return;releaseKeys();const content=JSON.stringify({format:'contra-hd-pc-v005',build:'v021-99-lives-playtest',romSHA1:'376836361f404c815d404e1d5903d5d11f4eff0e',state:nes.toJSON(),camera,frame,practice});if(window.desktop)await desktop.save(content);else localStorage.setItem('contra-hd-save',content);toast('进度已保存');$('loading').textContent='进度已保存'}
async function load(){const content=window.desktop?await desktop.load():localStorage.getItem('contra-hd-save');if(!content){$('loading').textContent='还没有存档';return}const data=JSON.parse(content);if(data.format!=='contra-hd-pc-v005'||data.romSHA1!=='376836361f404c815d404e1d5903d5d11f4eff0e')throw Error('存档版本不匹配');await window.pcReady;compatibleSession=!renderAssetsReady;await audio.init();booting=true;actors.reset();createCore();ContraJP.restoreState(nes,data.state);camera=data.camera;frame=data.frame;practice=data.practice;started=true;lastLevel=nes.cpu.mem[0x30];level=lastLevel;lastX=nes.cpu.mem[0xfd];lastY=nes.cpu.mem[0xfc];checkpoint=nes.toJSON();booting=false;releaseKeys();menu(false);tick();$('level-name').textContent=`${level+1} / ${missions[level][0]}`;toast('已读取进度')}
async function fullscreen(){if(window.desktop)return desktop.fullscreen();if(document.fullscreenElement)return document.exitFullscreen();return document.documentElement.requestFullscreen()}
function handle(promise){Promise.resolve(promise).catch(e=>{$('loading').textContent=e.message;console.error(e)})}
window.addEventListener('keydown',e=>{if(e.defaultPrevented||Controls073.capturing)return;if(e.code==='F11'){e.preventDefault();if(!e.repeat)handle(fullscreen());return}if(e.code==='Escape'){e.preventDefault();if(!e.repeat&&!booting)menu($('menu').hidden);return}if(bindings[e.code]!==undefined&&!paused&&!booting){e.preventDefault();if(!e.repeat)setKey(e.code,true)}});
window.addEventListener('keyup',e=>{if(e.defaultPrevented||Controls073.capturing)return;if(bindings[e.code]!==undefined){e.preventDefault();setKey(e.code,false)}});window.addEventListener('blur',()=>{if(started&&!booting&&!verifying)menu(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!booting&&!verifying)menu(true)});
$('new-game').onclick=()=>handle(begin());$('resume').onclick=()=>menu(false);$('menu-button').onclick=()=>{if(!booting)menu(true)};$('fullscreen').onclick=()=>handle(fullscreen());$('practice').onclick=()=>{$('menu').hidden=true;$('stage-menu').hidden=false};$('stage-back').onclick=()=>menu(true);$('save').onclick=()=>handle(save());$('load').onclick=()=>handle(load());
$('hd').onchange=e=>{showHD=e.target.checked};$('materials').onchange=e=>{materials=e.target.checked};$('effects').checked=effects;$('effects').onchange=e=>{effects=e.target.checked};$('volume').oninput=e=>audio.setVolume(e.target.value/100);
missions.forEach(([name,en,detail],i)=>{const button=document.createElement('button');button.className='mission';button.innerHTML=`<div class="scene" style="background-position:${i%4/3*100}% ${Math.floor(i/4)*100}%"></div><div class="caption"><strong><em>${i+1}</em>${name}</strong><small>${en}</small><small>${detail}</small></div>`;button.onclick=()=>handle(begin(i,true));$('stage-grid').append(button)});
function bootMessage(text){$('loading').textContent=text;const node=$('mobile-start-status');if(node)node.textContent=text;}
function refreshBootUI(){const state=window.gameBootState;document.querySelectorAll('.menu-actions button,.mission').forEach(b=>b.disabled=!(state.coreReady&&state.hdReady));$('new-game').textContent='开始游戏';renderStatus();}
window.pcReady=(async()=>{const response=await fetch('/local-game.nes');if(!response.ok)throw Error('未找到本机游戏文件');rom=await response.arrayBuffer();window.gameBootState.coreReady=true;refreshBootUI();bootMessage('游戏已就绪，正在准备高清资源…');requestAnimationFrame(loop);return true})().catch(e=>{bootMessage('启动失败：'+e.message);$('mobile-reload').hidden=false;throw e});
window.hdReady=window.pcReady.then(async()=>{ending048.load();await Promise.all([renderer.init(),actors.init(),presentation.init(),ending048.pending]);if(!renderer.ready||!renderer.gl||!actors.ready||!presentation.ready||!ending048.ready)throw Error('高清绘图不可用');renderAssetsReady=true;window.gameBootState.hdReady=true;refreshBootUI();bootMessage('高清已就绪 · 选择角色出发');return true;}).catch(e=>{if(window.gameBootState.coreReady){window.gameBootState.hdError=e.message;refreshBootUI();bootMessage('高清资源未就绪：'+e.message+'。请重新加载高清资源。');$('mobile-reload').hidden=false;}return false;});
/* Deterministic desktop acceptance runner. It uses the same menu entry points,
 * begins with the explicitly authorized 99 lives; rendering checks do not
 * change weapons, enemy state or collision memory. Not original-life parity. */
window.runVerification=async()=>{verifying=true;await window.pcReady;await window.hdReady;const report={version:'0.63.0',stages:[],materialRenderer:renderer.ready,sound:{},completedCampaign:false};for(let i=0;i<8;i++){await begin(i,true);paused=true;const before=Array.from(nes.cpu.mem.slice(0,2048));paint();showHD=false;paint();showHD=true;paint();const unchanged=before.every((v,n)=>nes.cpu.mem[n]===v);const presentedColors=new Set(new Uint32Array(ctx.getImageData(0,0,1024,960).data.buffer)).size,entryPlayerVisible=nativeControlReady048();const cpu=nes.toJSON();const p1=nes.cpu.mem[0x334],measureStart=performance.now();for(let n=0;n<12;n++){nes.buttonDown(1,pad.BUTTON_B);tick()}nes.buttonUp(1,pad.BUTTON_B);const msPerFrame=(performance.now()-measureStart)/12;const advanced=nes.cpu.mem[0x1a]!==before[0x1a];ContraJP.restoreState(nes,structuredClone(cpu));const restored=Array.from(nes.cpu.mem.slice(0,2048)).every((v,n)=>v===before[n]);paint();report.stages.push({stage:i+1,name:missions[i][0],level:nes.cpu.mem[0x30],routine:nes.cpu.mem[0x2c],location:nes.cpu.mem[0x40],colors:new Set(lastFrameBuffer).size,presentedColors,entryPlayerVisible,presentationRamUnchanged:unchanged,advances:advanced,stateRestoreMatches:restored,playerX:p1,msPerFrame,actor:actors.lastDraw});await sleep(35);if(window.desktop)await desktop.capture(`v010-stage-${i+1}`)}report.sound={samplesGenerated:audio.generated,sampleRate:audio.context.sampleRate,worklet:!!audio.node,peak:audio.peak};report.passed=report.materialRenderer&&report.stages.every(s=>s.level===s.stage-1&&s.routine===4&&s.presentedColors>128&&s.entryPlayerVisible&&s.presentationRamUnchanged&&s.advances&&s.stateRestoreMatches)&&report.sound.samplesGenerated>0;await save();await load();paused=true;report.saveLoadLevel=nes.cpu.mem[0x30];menu(true);return report};
if(new URLSearchParams(location.search).has('verify')){$('verify').hidden=false;$('verify').onclick=()=>handle(window.runVerification().then(async result=>{await fetch('/save-evidence',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'pc-v005-verification',telemetry:result})});$('loading').textContent=JSON.stringify(result);menu(true)}))}


window.resourceBootMetrics={started:performance.now(),ready:null};window.hdReady.then(ok=>{resourceBootMetrics.ready=performance.now();resourceBootMetrics.hd=ok;resourceBootMetrics.rendererMs=renderer.refinementInitMs;});

// Put the opaque edge of the boot just inside the visible snow cap.
// HD snow caps alternate between two sets of 32-unit rows.
function snowContact124(row,wx){
 switch(row){
  case 96:case 128:case 192:return row+6;
  case 112:return 114;
  case 144:return 147;
  case 176:return wx<1800?181:177;
  case 208:return 213;
  default:return row;
 }
}
function poseBottom124(s,p){
 if(!s.image||!s.sw||!s.sh||s.flipY)return (s.y??p.y)+(s.h??p.h);
 let cache=soleCache115.get(s.image);if(!cache)soleCache115.set(s.image,cache=new Map());
 const key=[s.sx,s.sy,s.sw,s.sh].join('/');
 if(!cache.has(key)){
  const c=document.createElement('canvas');c.width=s.sw;c.height=s.sh;
  const a=c.getContext('2d',{willReadFrequently:true});a.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,0,0,c.width,c.height);
  const px=a.getImageData(0,0,c.width,c.height).data;
  let row=c.height;
  for(;row>0;row--){
   let n=0;for(let x=0;x<c.width;x++)if(px[((row-1)*c.width+x)*4+3]>=144)n++;
   if(n>=Math.max(2,c.width*.035))break;
  }
  cache.set(key,(row||c.height)/c.height);
 }
 return (s.y??p.y)+(s.h??p.h)*cache.get(key);
 }
