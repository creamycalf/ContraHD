/* User-authorized cinematic skip: run the actual transition frames invisibly.
 * Never write routine/timer/position/health or skip an active gameplay frame. */
window.transitionFastForwardEnabled=true;
window.transitionStats048={sequences:0,nativeFrames:0,failures:0};
function nativeControlReady048(){const m=nes.cpu.mem;return m[0x18]===5&&m[0x2c]===4&&m[0x90]===1&&nes.mmap.toJSON().jpChrBanks[0]===1;}
async function initializeNative048(target){
 const start=performance.now();
 if(!window.exportEntryTemplates048&&!window.disableEntryCache048&&await restoreEntry048(target))return;
 let steps=0,stable=0,standingY=-1;skipPresentation048=true;
 try{
  for(;steps<2400;steps++){
   if(steps%120===90&&steps<635)nes.buttonDown(1,pad.BUTTON_START);
   if(steps%120===94||steps===635)nes.buttonUp(1,pad.BUTTON_START);
   tick();
   const m=nes.cpu.mem,y=m[0x31a],settled=nativeControlReady048()&&y>=64&&!m[0xc6]&&!m[0xa4]&&!m[0xa0]&&!m[0xba];
   stable=settled?(y===standingY?stable+1:1):0;standingY=y;
   if(stable>=4)break;
   if(steps%120===0)await sleep(0);
  }
 }finally{skipPresentation048=false;nes.buttonUp(1,pad.BUTTON_START);if(lastFrameBuffer)onFrame(lastFrameBuffer);}
 if(!nativeControlReady048()||nes.cpu.mem[0x30]!==target)throw Error('关卡初始化未完成，请重新开始');
 if(steps===2400)throw Error('原生出生流程尚未完成，请重新开始');
 window.entryStats048={stage:target+1,nativeFrames:steps+1,ms:performance.now()-start,nativeInitializationComplete:true,nativeSpawnSettled:true};
 if(window.exportEntryTemplates048)window.entryTemplate048=structuredClone(nes.toJSON());
}
let entryManifest048;
async function restoreEntry048(target){
 if(!window.DecompressionStream)return false;
 const start=performance.now(),controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2000);
 try{
  const root='../art/v048-entries/';
  const manifest=await (entryManifest048??=fetch(root+'manifest.json',{signal:controller.signal}).then(r=>r.json()));
  if(manifest.sampleRate!==(audio.context?.sampleRate||48000))return false;
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',rom)),b=>b.toString(16).padStart(2,'0')).join('');
  if(digest!==manifest.romSHA256)throw Error('Entry cache belongs to a different ROM');
  const record=manifest.entries[target],bytes=await fetch(root+record.file,{signal:controller.signal}).then(r=>r.arrayBuffer());
  if(bytes.byteLength>2000000)throw Error('Invalid entry cache size');
  const stateDigest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
  if(stateDigest!==record.sha256)throw Error('Entry cache checksum changed');
  const state=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  if(state.cpu?.mem?.[0x30]!==target||state.cpu.mem[0x18]!==5||state.cpu.mem[0x2c]!==4)throw Error('Invalid entry state');
  // The practice boot hook is one-shot and is not part of a serialized core.
  // Restore into an ordinary core so later stages cannot reapply that hook.
  createCore();ContraJP.restoreState(nes,state);frame=record.nativeFrames;clock=frame/60;updateLevel();releaseKeys();
  if(!nativeControlReady048())throw Error('Entry state is not ready');
  window.entryStats048={stage:target+1,nativeFrames:record.nativeFrames,ms:performance.now()-start,cached:true,nativeInitializationComplete:true};return true;
 }catch(error){window.entryCacheError048=String(error);entryManifest048=null;createCore(target);frame=0;clock=0;lastLevel=-1;return false;}
 finally{clearTimeout(timer);}
}
function transitionActive048(){
 const m=nes?.cpu.mem;if(!m||m[0x18]!==5)return false;
 const b=nes.mmap.toJSON().jpChrBanks[0];
 return m[0x2c]<=3||m[0x2c]===10&&[49,50].includes(b);
}
// Use the first 84 existing non-play frames for the next mission card.
let cardCore109,cardFrames109=0;
function showCard109(){
 const m=nes.cpu.mem;
 if(cardCore109!==nes){cardCore109=nes;cardFrames109=0;}
 if(!started||booting||m[0x18]!==5||gameplayPresentationActive()){
  cardFrames109=0;return false;
 }
 const next=m[0x30]+(m[0x2c]===10?1:0);
 if(next<1||next>7||!(m[0x2c]===10||m[0x2c]<=3))return false;
 return ++cardFrames109<=84;
}
// Bound catch-up work per call. Consume only native non-interactive frames.
let skipCore111,skipHeld111=false,skipOutro111=false,preload111=-1;
// Decode and assemble individual strips while settlement is playing. Never bind
// an unfinished atlas or change live scene state. The normal loader wins races.
// Ask Chromium to decode the same two waterfall images while the previous
// room is still visible. The scratch canvas is never composited into the game.
async function warmFall115(next){
 if(next!==3||!effects||!window.fxClaude?.enabled)return;
 const c=document.createElement('canvas');c.width=1024;c.height=960;
 const x=c.getContext('2d');
 for(const file of ['stage3-water-tex.webp','stage3-water-mask-hd.png']){
  const img=new Image();img.src='../art/fx-claude/'+file;await img.decode();
  await new Promise(requestAnimationFrame);
  if(level!==1)return;
  x.drawImage(img,0,img.naturalHeight-960,1024,960,0,0,1024,960);
  await new Promise(requestAnimationFrame);
  x.getImageData(0,0,1,1);
 }
}
async function prepareAtlas114(trial,next){
 const stage=renderer.worldStages[next-1];
 if(next===8){
  for(const image of new Set([stage.image,stage.originalImage].filter(Boolean)))await upload115(trial,next,image);
  return;
 }
 const a=await trial.load(next);
 if(!window.CONTRA_PC_FULL_ATLAS||a.full||!a.chunks)return;
 const limit=renderer.gl.getParameter(renderer.gl.MAX_TEXTURE_SIZE);
 if(Math.max(a.width,a.height)>limit||a.width*a.height>64000000)return;
 const surface=document.createElement('canvas');surface.width=a.width;surface.height=a.height;
 const ctx=surface.getContext('2d');
 for(const c of a.chunks){
  await new Promise(requestAnimationFrame);
  if(!trial.enabled||trial.loading.has(next)||trial.originals.has(next)||a.full)return;
  ctx.drawImage(c.image,c.box[0],c.box[1]);
 }
 const idle=()=>new Promise(requestAnimationFrame);
 const valid=()=>trial.enabled&&!trial.loading.has(next)&&!trial.originals.has(next)&&!a.full;
 const guardian=[];
 if(next===3){
  await registerFalls117(surface);if(!valid())return;
  for(const old of renderer.guardianStates066){
   await idle();if(!valid())return;
   const c=document.createElement('canvas');c.width=a.width;c.height=a.height;
   const x=c.getContext('2d');x.drawImage(surface,0,0);
   x.drawImage(old,0,0,old.width/3,old.height*320/896,0,0,c.width/3,c.height*320/896);
   guardian.push(c);
  }
 }
 // Measure overlap at native resolution. Only read the full atlas when
 // there is a measurable lighting discrepancy. Keep the same gain threshold.
 if(stage.packing&&stage.packing.kind!=='views'){
  const sample=document.createElement('canvas'),pack=stage.packing;
  sample.width=pack.kind==='columns'?256*pack.columns:pack.core+2*pack.overlap;
  sample.height=pack.kind==='columns'?pack.core+2*pack.overlap:240*pack.rows;
  if(sample.width&&sample.height){
   const g=sample.getContext('2d',{willReadFrequently:true});
   for(const img of guardian.length?guardian:[surface]){
    await idle();if(!valid())return;
    g.drawImage(img,0,0,sample.width,sample.height);
    matchBands111(sample,pack,next);
    if(window.bandAudit111?.[next]?.some(row=>row.some(x=>Math.abs(x)>=.5)))matchBands111(img,pack,next);
   }
  }
 }
 if(next===7)paintGate123(surface,stage.packing);
 if(guardian.length)a.guardian115=guardian;
 a.bands115=true;a.canvas=surface;a.full=true;
 await upload115(trial,next,guardian[0]||surface);
 // The original plate and the two room variants are also sampled by
 // the shader. Prepare each unique texture before entering the stage.
 const plates=new Set([stage.originalImage,stage.boss?.image,stage.boss?.originalImage]);
 for(const image of plates)if(image)await upload115(trial,next,image);
 // Prepare alternate poses during settlement, before a full atlas switch in combat.
 for(const pose of guardian.slice(1))await upload115(trial,next,pose);
}
async function upload115(trial,next,image){
 const gl=renderer.gl,map=renderer.preloadedPaintings106;
 if(!map||!renderer.paintingUploadTexture106)return;
 if(map.has(image)||!image.width||!image.height)return;
 const idle=()=>new Promise(requestAnimationFrame);
 await idle();if(level+2!==next||map!==renderer.preloadedPaintings106||!trial.enabled)return;
 const tex=gl.createTexture(),binding=()=>gl.getParameter(gl.TEXTURE_BINDING_2D);
 let prior=binding(),ok=false;
 try{
  gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,image.width,image.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  if(gl.getError()!==gl.NO_ERROR)return;
  const strip=document.createElement('canvas');strip.width=image.width;
  const h=360;strip.height=h;
  const x=strip.getContext('2d');
  for(let y=0;y<image.height;y+=h){
   gl.bindTexture(gl.TEXTURE_2D,prior);
   await idle();prior=binding();
   if(level+2!==next||map!==renderer.preloadedPaintings106||!trial.enabled)return;
   if(y+h>image.height)strip.height=image.height-y;
   x.globalCompositeOperation='copy';
   x.drawImage(image,0,y,image.width,strip.height,0,0,image.width,strip.height);
   gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.texSubImage2D(gl.TEXTURE_2D,0,0,y,gl.RGBA,gl.UNSIGNED_BYTE,strip);
   if(gl.getError()!==gl.NO_ERROR)return;
  }
  map.set(image,tex);ok=true;
  (renderer.warmed115??=[]).push({stage:next,image,tex,map});
  (window.uploaded115??=[]).push(next);
 }finally{gl.bindTexture(gl.TEXTURE_2D,prior);if(!ok)gl.deleteTexture(tex)}
}
function outro111(){
 if(!started||booting||!nes)return false;
 const m=nes.cpu.mem;
 // Never evict the visible stage or a pending upload. The boot loader owns
 // textures from any previous map, including on a restart.
 const cache=renderer.warmed115;
 if(cache?.length&&m[0x2c]===4&&cache[0].stage!==level+1){
  renderer.warmed115=cache.filter(({stage,map,image,tex})=>{
   if(map!==renderer.preloadedPaintings106)return false;
   if(stage===level+1)return true;
   if(map.get(image)===tex){map.delete(image);renderer.gl.deleteTexture(tex)}
   return false;
  });
 }
 if(nes!==skipCore111){skipCore111=nes;skipHeld111=skipOutro111=false;preload111=-1;}
 const pressed=[pad.BUTTON_START,pad.BUTTON_A].some(b=>gamepadButtons.has(b)||[...keys].some(code=>bindings[code]===b));
 const edge=pressed&&!skipHeld111;skipHeld111=pressed;
 if(m[0x18]!==5||level>=7||m[0x2c]===4){skipOutro111=false;return false;}
 if(m[0x2c]===8&&preload111!==level){
  preload111=level;
  const trial=renderer.trialScenes;
  if(trial?.enabled){
   const next=level+2,start=performance.now();
   Promise.all([prepareAtlas114(trial,next),warmFall115(next),...(window.stageResourcePreparers106||[]).map(fn=>fn(next))])
    .then(()=>{(window.earlyLoad111??={})[next]=performance.now()-start})
    .catch(e=>{window.preloadError111=String(e)});
  }
 }
 if(m[0x2c]===9&&edge)skipOutro111=true;
 return skipOutro111&&m[0x2c]===9;
}
const originalTick048=tick;
tick=function(){
 const deferred=deferFramePaint,wasTransition=transitionActive048(),skipWalk=outro111();deferFramePaint=true;
 try{
  originalTick048();
  const card=showCard109();window.fastBatch111=false;

  if(started&&!booting&&window.transitionFastForwardEnabled&&(skipWalk||wasTransition||transitionActive048())){
   const heldKeys=[...keys].filter(code=>![pad.BUTTON_START,pad.BUTTON_SELECT].includes(bindings[code])),heldPad=[...gamepadButtons].filter(b=>![pad.BUTTON_START,pad.BUTTON_SELECT].includes(b));
   releaseKeys();skipPresentation048=true;let steps=0;
   const began111=performance.now();
   try{while(((skipWalk&&nes.cpu.mem[0x2c]===9)||transitionActive048()||nes.cpu.mem[0x18]===5&&nes.cpu.mem[0x2c]===4&&!nativeControlReady048())&&steps<23){
    originalTick048();steps++;
    if(performance.now()-began111>=13&&nes.cpu.mem[0x2c]!==4)break;
   }}
   finally{skipPresentation048=false;if(lastFrameBuffer)onFrame(lastFrameBuffer);audio.clear();for(const code of heldKeys)setKey(code,true);for(const b of heldPad){nes.buttonDown(1,b);gamepadButtons.add(b);}}
   window.fastBatch111=steps>0;transitionStats048.sequences++;transitionStats048.nativeFrames+=steps;
   transitionStats048.maxBatch=Math.max(transitionStats048.maxBatch||0,steps);
   if(card)transitionStats048.cardBatches=(transitionStats048.cardBatches||0)+1;
  }
 }finally{deferFramePaint=deferred;}
 if(!booting&&!deferred)paint();
};
const music048=new ArrangedMusic048(),originalPaint048=paint;let lastGameplayCore048;
paint=function(){
 const gameplay=gameplayPresentationActive();
 if(!gameplay&&lastGameplayCore048===nes){const c=ending048.previousFrame??=document.createElement('canvas');c.width=1024;c.height=960;c.getContext('2d').drawImage(screen,0,0);ending048.previousFrameCore=nes;}
 const result=originalPaint048();lastGameplayCore048=gameplay?nes:null;music048.update();return result;
};
const originalMenu048=menu;
menu=function(open){const result=originalMenu048(open);music048.update();return result;};
const musicLabel=document.createElement('label');musicLabel.textContent='背景音乐 ';
const musicSelect=document.createElement('select');musicSelect.id='music-arrangement';musicSelect.innerHTML='<option value="rock">新版摇滚（架子鼓）</option><option value="original">原版音乐</option>';musicLabel.append(musicSelect);document.querySelector('.settings').append(musicLabel);
// Desktop settings use a stable profile file: the local HTTP port changes at
// every launch. Browser previews fall back to origin-local storage.
let musicPreferenceRevision055=0;
window.musicPreferenceReady055=(async()=>{
 const revision=musicPreferenceRevision055;let mode='rock';
 try{mode=window.desktop?.musicModeRead?await desktop.musicModeRead():localStorage.getItem('contra-hd-music-mode')||'rock';}catch{}
 if(revision!==musicPreferenceRevision055)return;
 music048.mode=mode==='original'?'original':'rock';musicSelect.value=music048.mode;music048.stop();music048.update();
})();
musicSelect.onchange=()=>{
 musicPreferenceRevision055++;music048.mode=musicSelect.value==='original'?'original':'rock';music048.stop();music048.update();
 const mode=music048.mode;
 window.musicPreferenceWrite055=(async()=>{
  try{if(window.desktop?.musicModeWrite)await desktop.musicModeWrite(mode);else localStorage.setItem('contra-hd-music-mode',mode);return true;}catch(e){console.warn('Music preference could not be saved',e);return false;}
 })();
};

// Observe music changes after actual native frames. No CPU/APU/RAM mutation.
const originalCreateCore058=createCore;
createCore=function(...args){const result=originalCreateCore058(...args);music048.bindCore(nes);return result;};
const originalBegin058=begin;
begin=function(...args){music048.stop();return originalBegin058(...args);};
const unlockMusic058=()=>{audio.init().then(()=>{audio.unlock();music048.update();}).catch(()=>{});};
document.addEventListener('pointerdown',unlockMusic058,{passive:true});
document.addEventListener('keydown',unlockMusic058);
document.addEventListener('visibilitychange',()=>music048.update());
window.pcReady.then(()=>{if(!document.hidden)unlockMusic058();}).catch(()=>{});
