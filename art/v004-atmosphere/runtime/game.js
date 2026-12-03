/* The local ROM supplies ALL gameplay. Only the presentation is replaced here. */
'use strict';
const $=id=>document.getElementById(id);
const canvas=$('screen'), ctx=canvas.getContext('2d');
const raw=document.createElement('canvas');raw.width=256;raw.height=240;
const rawCtx=raw.getContext('2d'), rawImage=rawCtx.createImageData(256,240);
const raw32=new Uint32Array(rawImage.data.buffer);
const spriteCanvas=document.createElement('canvas');spriteCanvas.width=256;spriteCanvas.height=240;
const spriteCtx=spriteCanvas.getContext('2d'),spriteImage=spriteCtx.createImageData(256,240),spritePixels=new Uint32Array(spriteImage.data.buffer);
const sheets={}, keys=new Set(), pad=jsnes.Controller;
const bindings={KeyX:pad.BUTTON_A,Space:pad.BUTTON_A,KeyZ:pad.BUTTON_B,Enter:pad.BUTTON_START,ShiftLeft:pad.BUTTON_SELECT,ArrowUp:pad.BUTTON_UP,ArrowDown:pad.BUTTON_DOWN,ArrowLeft:pad.BUTTON_LEFT,ArrowRight:pad.BUTTON_RIGHT};
let nes,rom,started=false,paused=true,hd=true,skin='bill',frame=0,lastTime=0,accumulator=0,checkpoint=null,player=null,poseLabel='',demoActive=false,stageEnabled=false,stageImages=[],scrollX=0,lastScroll=0;
const stats={frames:0,drawn:0,poses:{},missing:0};
let environmentEnabled=true,environmentTime=0,stageCache=null,environmentCheck=false;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reducedMotion){environmentEnabled=false;$('atmosphere').setAttribute('aria-pressed','false');$('atmosphere').textContent='光影与水面动效：关'}
function setStatus(t){$('status').textContent=t}
function telemetry(){return {frame,skin,hd,stageEnabled,scrollX,environment:{enabled:environmentEnabled,time:environmentTime,version:'v004'},player:player?{x:player.x,y:player.y,w:player.w,h:player.h}:null,pose:poseLabel,stats:structuredClone(stats)}}
function spriteRect(image,index,family){
  // Generated sheets have unequal row gutters. Equal thirds include neighboring
  // boots/heads, so use reviewed boundaries without modifying the source PNG.
  const cuts={ 'run-idle':[0,362,724,1086], 'aim-prone':[0,420,690,1086],
    jump:[0,345,655,1086], 'water-fall':[0,300,760,1086] }[family];
  const col=index%4,row=Math.floor(index/4),cw=image.width/4;
  const top=Math.round(cuts[row]/1086*image.height),bottom=Math.round(cuts[row+1]/1086*image.height),ch=bottom-top;
  const c=document.createElement('canvas');c.width=cw;c.height=ch;
  const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(image,col*cw,top,cw,ch,0,0,cw,ch);
  const a=x.getImageData(0,0,cw,ch).data;
  let minX=cw,minY=ch,maxX=0,maxY=0;
  for(let y=0;y<ch;y++)for(let i=0;i<cw;i++)if(a[(y*cw+i)*4+3]>=160){minX=Math.min(minX,i);minY=Math.min(minY,y);maxX=Math.max(maxX,i);maxY=Math.max(maxY,y);}
  return {image,sx:col*cw+minX,sy:top+minY,sw:maxX-minX+1,sh:maxY-minY+1};
}
async function loadSheet(character,family){
  const im=new Image();im.src=`../art/v002-actions/sheets/${character}-${family}-v002.png`;await im.decode();
  sheets[`${character}/${family}`]=Array.from({length:12},(_,i)=>spriteRect(im,i,family));
}
function createGame(){
  nes=new jsnes.NES({emulateSound:false,onFrame:renderFrame});
  ContraJP.loadJapan(nes,rom);
  ContraJP.installRenderFilter(nes,()=>started&&hd);
}
function setKey(code,down){
  if(down)keys.add(code);else keys.delete(code);
  if(nes&&bindings[code]!==undefined){
    const same=Object.keys(bindings).filter(k=>bindings[k]===bindings[code]);
    if(same.some(k=>keys.has(k)))nes.buttonDown(1,bindings[code]);else nes.buttonUp(1,bindings[code]);
  }
}
function releaseKeys(){for(const k of [...keys])setKey(k,false)}
function choosePose(p){
  const moving=keys.has('ArrowRight')||keys.has('ArrowLeft');
  const up=keys.has('ArrowUp'), down=keys.has('ArrowDown');
  const mem=nes.cpu.mem;
  // These JP addresses were checked against the original game's actual actions.
  if(mem[0x90]===2||(mem[0xb4]&1)){poseLabel='倒地';return ['water-fall',6+Math.min(5,Math.floor(mem[0xd2]/8))]}
  if(mem[0xb2]&4){poseLabel='水中';return ['water-fall',up?3:(keys.has('KeyZ')?1:0)]}
  if(mem[0xa0]&1){
    if(up){poseLabel='空中向上';return ['aim-prone',9]}
    if(down){poseLabel='空中向下';return ['aim-prone',11]}
    poseLabel='团身跳跃';return ['jump',Math.floor(frame/5)%8];
  }
  if(mem[0xbc]===2){poseLabel='卧倒';return ['aim-prone',4]}
  if(up){poseLabel=moving?'跑动斜上':'站立向上';return moving?['run-idle',10]:['aim-prone',2]}
  if(mem[0xbc]===3){poseLabel='跑步';return ['run-idle',[0,1,3,4,5,7][mem[0xa6]%6]]}
  poseLabel=keys.has('KeyZ')?'站立射击':'待机';return ['run-idle',8];
}
function drawHDPlayer(p,record=true){
  const [family,index]=choosePose(p), sprite=sheets[`${skin}/${family}`][index];
  const scale=34/320;
  const tucked=family==='jump'&&index<8;
  const targetH=tucked?22:sprite.sh*scale,targetW=sprite.sw*(tucked?22/sprite.sh:scale);
  const left=Boolean(nes.cpu.mem[0xd8]&64);
  // Align the generated silhouette with original feet; no physics/collision edits.
  const anchorX=p.centerX, anchorY=tucked?p.centerY:p.bottom;
  ctx.save();ctx.translate(anchorX*4,anchorY*4);if(left)ctx.scale(-1,1);
  ctx.imageSmoothingEnabled=true;
  ctx.drawImage(sprite.image,sprite.sx,sprite.sy,sprite.sw,sprite.sh,-targetW*2,tucked?-targetH*2:-targetH*4,targetW*4,targetH*4);
  ctx.restore();if(record){stats.drawn++;stats.poses[poseLabel]=(stats.poses[poseLabel]||0)+1;}
}
function drawOriginalSprites(){
  const ppu=nes.ppu, a=ppu.spriteMem,pixels=spritePixels;pixels.fill(0);
  for(let i=63;i>=0;i--){
    const o=i*4,y=a[o]+1,t=a[o+1],attr=a[o+2],x=a[o+3];
    if(y>=240||(hd&&ContraJP.isPlayerTile(t,attr,x,a[o],ppu)))continue;
    const height=ppu.f_spriteSize?16:8;
    for(let dy=0;dy<height;dy++)for(let dx=0;dx<8;dx++){
      const yy=attr&128?height-1-dy:dy,xx=attr&64?7-dx:dx;
      const tile=height===16?(((t&1)?256:0)+(t&254)+(yy>=8?1:0)):t+(ppu.f_spPatternTable?256:0);
      const v=ppu.ptTile[tile]?.pix[(yy%8)*8+xx]||0;
      if(v&&x+dx<256&&y+dy<240)pixels[(y+dy)*256+x+dx]=0xff000000|ppu.sprPalette[((attr&3)<<2)+v];
    }
  }
  spriteCtx.putImageData(spriteImage,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(spriteCanvas,0,0,1024,960);
}
function drawStage(){
  if(!stageCache||stageCache.camera!==scrollX){
    const surfaces=stageCache||{};
    for(const name of ['base','water','sky','foam']){
      if(!surfaces[name]){const c=document.createElement('canvas');c.width=1024;c.height=960;surfaces[name]=c;}
      else surfaces[name].getContext('2d').clearRect(0,0,1024,960);
    }
    const bc=surfaces.base.getContext('2d');bc.fillStyle='#060c15';bc.fillRect(0,0,1024,960);
    for(const s of stageImages){
      const start=Math.max(s.start,scrollX),end=Math.min(s.end,scrollX+256);if(end<=start)continue;
      for(const name of ['base','water','sky','foam']){
        const im=name==='base'?s.image:s.masks[name],c=surfaces[name].getContext('2d');c.imageSmoothingEnabled=true;
        c.drawImage(im,(start-s.start)/(s.end-s.start)*im.width,0,(end-start)/(s.end-s.start)*im.width,im.height,(start-scrollX)*4,0,(end-start)*4,960);
      }
    }
    stageCache={...surfaces,camera:scrollX};
  }
  ctx.drawImage(stageCache.base,0,0);
  if(environmentEnabled)StageAtmosphere.paint(ctx,stageCache.base,stageCache,environmentTime,scrollX);
  drawOriginalSprites();
}
function paintPresentation(record=false){
  ctx.imageSmoothingEnabled=false;ctx.drawImage(raw,0,0,1024,960);
  if(stageEnabled&&stageImages.length===4&&started)drawStage();
  if(started&&hd&&player)drawHDPlayer(player,record);
}
function renderFrame(buffer){
  for(let i=0;i<buffer.length;i++)raw32[i]=0xff000000|buffer[i];
  rawCtx.putImageData(rawImage,0,0);
  player=ContraJP.getPlayer(nes.ppu);
  paintPresentation(true);
  if(started&&hd&&!player)stats.missing++;
  stats.frames++;
}
function tick(){
  nes.frame();frame++;
  // The validated memory map for this JP build is established in test-report.json.
  if(started){const next=nes.cpu.mem[0xfd];let delta=(next-lastScroll+256)%256;if(delta<8)scrollX+=delta;lastScroll=next;}
  if(started||frame%30===0)$('telemetry').textContent=`${skin==='bill'?'蓝裤':'红裤'} · ${poseLabel||'原版画面'} · ${frame} 帧`;
}
function loop(time){
  requestAnimationFrame(loop);
  if(!lastTime)lastTime=time;
  const elapsed=Math.min(100,time-lastTime);accumulator+=elapsed;lastTime=time;
  if(!environmentCheck)environmentTime+=elapsed/1000;
  let advanced=false;
  if(!paused&&!demoActive){let steps=0;while(accumulator>=1000/60&&steps<5){tick();advanced=true;accumulator-=1000/60;steps++}}
  else accumulator=0;
  if(started&&stageEnabled&&environmentEnabled&&!environmentCheck&&!advanced)paintPresentation();
}
async function enterStage(){
  if(started)return;
  $('start').disabled=true;setStatus('正在进入日版第一关…');
  await new Promise(r=>setTimeout(r,30));
  for(let n=0;n<3000;n++){
    if(n%120===90)nes.buttonDown(1,pad.BUTTON_START);
    if(n%120===94)nes.buttonUp(1,pad.BUTTON_START);
    tick();
    if(n>500&&ContraJP.getPlayer(nes.ppu)){
      nes.buttonUp(1,pad.BUTTON_START);
      for(let j=0;j<150;j++)tick();break;
    }
  }
  nes.buttonUp(1,pad.BUTTON_START);started=true;paused=false;
  checkpoint=nes.toJSON();scrollX=0;lastScroll=nes.cpu.mem[0xfd];
  $('start').textContent='第一关已开始';setStatus('可操作。先看人物比例与动作。');canvas.focus();
}
function reset(){
  releaseKeys();if(!checkpoint)return;
  ContraJP.restoreState(nes,structuredClone(checkpoint));scrollX=0;lastScroll=nes.cpu.mem[0xfd];paused=false;
  $('pause').textContent='暂停';$('pause').setAttribute('aria-pressed','false');tick();
}
function selectSkin(s){skin=s;$('blue').setAttribute('aria-pressed',String(s==='bill'));$('red').setAttribute('aria-pressed',String(s==='lance'));if(paused&&started)tick()}
async function save(name){
  const response=await fetch('/save-evidence',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,image:canvas.toDataURL('image/png'),telemetry:telemetry()})});
  if(!response.ok)throw Error('截图保存失败');
}
async function previewEnvironment(){
  if(stageImages.length!==4){setStatus('高清场景仍在载入，请稍候。');return;}
  await enterStage();releaseKeys();paused=true;environmentCheck=true;environmentEnabled=true;stageEnabled=true;
  $('pause').textContent='继续';$('pause').setAttribute('aria-pressed','true');
  $('stage').textContent='第一关高清场景：开';$('stage').setAttribute('aria-pressed','true');
  $('atmosphere').textContent='光影与水面动效：开';$('atmosphere').setAttribute('aria-pressed','true');
  const beforeRAM=Array.from(nes.cpu.mem.slice(0,2048));
  try{
    environmentTime=0;paintPresentation();const a=ctx.getImageData(0,0,1024,960).data;
    await save('atmosphere-v004-a');
    environmentTime=1.7;paintPresentation();const b=ctx.getImageData(0,0,1024,960).data;
    await save('atmosphere-v004-b');
    const masks={};for(const key of ['water','sky','foam'])masks[key]=stageCache[key].getContext('2d').getImageData(0,0,1024,960).data;
    const changed={water:0,sky:0,foam:0,outside:0};
    for(let i=0;i<a.length;i+=4){
      if(a[i]===b[i]&&a[i+1]===b[i+1]&&a[i+2]===b[i+2])continue;
      const water=masks.water[i+3]>0,sky=masks.sky[i+3]>0,foam=masks.foam[i+3]>0;
      if(water)changed.water++;if(sky)changed.sky++;if(foam)changed.foam++;if(!water&&!sky&&!foam)changed.outside++;
    }
    const ramUnchanged=beforeRAM.every((value,index)=>value===nes.cpu.mem[index]);
    const report={...telemetry(),phases:[0,1.7],changed_pixels:changed,ram_unchanged:ramUnchanged,passed:changed.water>100&&changed.sky>100&&changed.outside===0&&ramUnchanged};
    await fetch('/save-evidence',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'atmosphere-v004-test',telemetry:report})});
    setStatus(report.passed?'光影与水面已开启。游戏暂停中，可观察云雾、波纹和岸边反光。':'环境预览已保存；还有效果区域需要检查。');
  }finally{environmentCheck=false;}
}
async function demo(){
  await enterStage();demoActive=true;$('demo').disabled=true;setStatus('正在实测两种人物外观的核心动作…');
  for(const s of ['bill','lance']){
    selectSkin(s);reset();
    const actions=[['idle',[],8],['run',['ArrowRight'],30],['fire',['KeyZ'],16],['aim-up',['ArrowUp','KeyZ'],14],['prone',['ArrowDown','KeyZ'],15],['jump',['KeyX'],18]];
    for(const [label,pressed,count]of actions){releaseKeys();for(const k of pressed)setKey(k,true);for(let j=0;j<count;j++)tick();await save(`v004-${s}-${label}`);await new Promise(r=>setTimeout(r,100));}
    releaseKeys();for(let j=0;j<50;j++)tick();await save(`v004-${s}-land`);
  }
  selectSkin('bill');reset();demoActive=false;paused=true;$('pause').textContent='继续';$('pause').setAttribute('aria-pressed','true');$('demo').disabled=false;setStatus('两种外观的核心动作截图已保存。已暂停，可点击继续操作。');
  await fetch('/save-evidence',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'action-test-summary',telemetry:telemetry()})});
}
window.addEventListener('keydown',e=>{if(bindings[e.code]!==undefined){e.preventDefault();if(!e.repeat)setKey(e.code,true)}});
window.addEventListener('keyup',e=>{if(bindings[e.code]!==undefined){e.preventDefault();setKey(e.code,false)}});
window.addEventListener('blur',releaseKeys);
for(const b of document.querySelectorAll('[data-key]')){b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);setKey(b.dataset.key,true)});b.addEventListener('pointerup',()=>setKey(b.dataset.key,false));b.addEventListener('pointercancel',()=>setKey(b.dataset.key,false))}
$('start').onclick=()=>enterStage().catch(e=>setStatus(e.message));
$('blue').onclick=()=>selectSkin('bill');$('red').onclick=()=>selectSkin('lance');
$('hd').onclick=()=>{hd=!hd;$('hd').setAttribute('aria-pressed',String(hd));$('hd').textContent=`人物高清：${hd?'开':'关'}`;if(paused&&started)tick()};
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'继续':'暂停';$('pause').setAttribute('aria-pressed',String(paused))};
$('reset').onclick=reset;$('demo').onclick=()=>demo().catch(e=>{setStatus(e.message);demoActive=false;$('demo').disabled=false});
$('capture').onclick=()=>save(`manual-${Date.now()}`).then(()=>setStatus('当前游戏截图已保存到 evidence 目录。'));
$('stage').onclick=()=>{stageEnabled=!stageEnabled;$('stage').setAttribute('aria-pressed',String(stageEnabled));$('stage').textContent=`第一关高清场景：${stageEnabled?'开':'预览'}`;if(paused)tick()};
$('atmosphere').onclick=()=>{environmentEnabled=!environmentEnabled;$('atmosphere').setAttribute('aria-pressed',String(environmentEnabled));$('atmosphere').textContent=`光影与水面动效：${environmentEnabled?'开':'关'}`;if(started)paintPresentation()};
$('environment-preview').onclick=()=>previewEnvironment().catch(e=>{environmentCheck=false;setStatus(e.message)});
async function refreshStage(){try{
  const response=await fetch('../art/v004-atmosphere/runtime-manifest.json',{cache:'no-store'});if(!response.ok)throw Error('高清场景配置未就绪');
  const data=await response.json();
  stageImages=await Promise.all(data.segments.map(async s=>{const image=new Image();image.src='../'+s.file;await image.decode();return {...s,image,masks:StageAtmosphere.prepare(image)}}));
  stageCache=null;stageEnabled=true;$('stage').textContent='第一关高清场景：开';$('stage').setAttribute('aria-pressed','true');
  for(const id of ['stage','atmosphere','environment-preview'])$(id).style.display='block';
}catch(e){console.warn(e);setStatus('人物已就绪，高清场景尚未载入。')}}
(async()=>{try{
  [rom]=await Promise.all([fetch('/local-game.nes').then(r=>r.arrayBuffer()),...['bill','lance'].flatMap(c=>['run-idle','aim-prone','jump','water-fall'].map(f=>loadSheet(c,f)))]);
  createGame();for(let i=0;i<60;i++)tick();$('start').disabled=false;$('demo').disabled=false;setStatus('人物素材已载入，点击进入第一关。');requestAnimationFrame(loop);refreshStage();
}catch(e){setStatus(e.message);console.error(e)}})();
