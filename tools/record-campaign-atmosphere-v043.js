window.runDepthPreviewAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const out=document.createElement('canvas');out.width=1920;out.height=1080;const x=out.getContext('2d',{willReadFrequently:true});
 const reference=new FlowingWaterRenderer();await reference.init();const previousParticles=new GentleEnvironmentParticles();
 const report={passed:false,kind:'32s same-state native-input excerpts, eight stages, no voiceover',nativeFrames:0,pairedCheckpoints:0,nativeMismatch:0,paintMutations:0,glErrors:0,videoFrames:0,stages:[],fullCampaignClear:false,physicalAndroidTested:false};
 const names=['丛林','基地一','瀑布','基地二','雪原','能源区','机库','异形巢穴'];
 const details=['落叶翻转 · 河流 · 树冠与岩壁厚度','纵深墙面 · 浮尘 · 电子微光','下落水丝 · 水雾 · 远处闪电','走廊材质 · 接触阴影 · 间歇电弧','分层飘雪 · 夜空流星 · 冰岩厚度','原生火焰 · 管道反光 · 上升火星','机械阴影 · 浮尘 · 背景电弧','有机腔壁 · 浮游孢子 · 冷色闪电'];
 const eventReport=await fetch('/verification-v043/direction-report.json').then(r=>r.ok?r.json():null);
 const heatStart=Math.max(0,(eventReport?.fireFirstFrame??120)-90);
 for(let stage=1;stage<=8;stage++){
  const seedPath=stage===1?'tools/stage-1.json':stage===2?'video/day02/source/stage2-practice-entry.json':stage===3?'verification-v034/source/entry-99.json':'verification-v035/source/entry-'+stage+'-99.json';
  const routePath=stage===1?'verification-v013/source/final-replay.json':stage===2?'video/day02/source/replay.json':stage===3?'verification-v034/source/route.json':'verification-v035/source/stage-'+stage+'-route.json';
  const [seed,route]=await Promise.all([fetch('/'+seedPath).then(r=>r.json()),fetch('/'+routePath).then(r=>r.json())]);
  createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();
  const native=new jsnes.NES({emulateSound:true,sampleRate:48000});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
  const offset=stage===3?1800:stage===6?heatStart:stage===8?720:0;
  const advance=f=>{
   for(const core of [nes,native])for(let b=0;b<8;b++)route.inputs[f].includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
   nes.frame();native.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
   if(f%60===0){report.pairedCheckpoints++;if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))report.nativeMismatch++;}
  };
  for(let f=0;f<offset;f++)advance(f);
  const panel=document.createElement('canvas');panel.width=1024;panel.height=960;const c=panel.getContext('2d');
  const oldPaint=()=>{c.drawImage(reference.draw(raw,nes.ppu,level,clock,camera,true,surface,true,true),0,0);previousParticles.paint(c,level,clock,camera,nes,surface,reference);actors.surface=surface;actors.turrets(c,nes);actors.enemies(c,nes,frame);actors.player(c,nes);presentation.drawHUD(c,nes,actors);return panel;};
  for(let f=0;f<240;f++){
   advance(offset+f);if(f%2)continue;surface.update(nes);surface.lastKey=frame;
   const before=JSON.stringify(nes.toJSON());x.fillStyle='#0b141b';x.fillRect(0,0,1920,1080);x.fillStyle='#e7d2b0';x.font='34px Microsoft YaHei';x.fillText('第 '+stage+' 关 · '+names[stage-1],40,49);x.fillStyle='#aebdc8';x.font='24px Microsoft YaHei';x.fillText(details[stage-1],40,95);
   x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(oldPaint(),32,132,896,840);paint();x.drawImage(screen,992,132,896,840);
   x.font='28px Microsoft YaHei';x.fillStyle='#aebdc8';x.fillText('v042',40,1027);x.fillStyle='#e7c185';x.fillText('v043 · 环境动态与场景纵深',1000,1027);x.font='20px Microsoft YaHei';x.fillStyle='#7e96a3';x.fillText('实际游戏输入回放 · 同状态对照 · 电脑开发预览 · 分关节选，非八关连续通关',40,1065);
   if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError()||reference.gl.getError())report.glErrors++;
   await fetch('/frame',{method:'POST',body:x.getImageData(0,0,1920,1080).data});report.videoFrames++;
   if([0,120,210].includes(f))await fetch('/capture-preview-'+stage+'-'+f,{method:'POST',body:out.toDataURL()});
   if(f%60===0)await fetch('/progress',{method:'POST',body:JSON.stringify({stage,f,videoFrames:report.videoFrames})});
  }
  report.stages.push({stage,offset,frames:240,seed:seedPath,route:routePath});
 }
 report.passed=!report.nativeMismatch&&!report.paintMutations&&!report.glErrors&&report.videoFrames===960;return report;
};
