window.runDepthPreviewAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const out=document.createElement('canvas');out.width=1920;out.height=1080;const x=out.getContext('2d',{willReadFrequently:true});
 const old=new LivingCampaignRenderer();await old.init();old.farEnabled=false;renderer.farEnabled=false;
 const report={passed:false,kind:'8s frozen native-state environment demonstration + 4s actual native-input replay',nativeFrames:0,pairedCheckpoints:0,nativeMismatch:0,paintMutations:0,glErrors:0,videoFrames:0,physicalAndroidTested:false,fullCampaignClear:false};
 const [seed,route]=await Promise.all([fetch('/verification-v034/source/entry-99.json').then(r=>r.json()),fetch('/verification-v034/source/route.json').then(r=>r.json())]);
 createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();
 const native=new jsnes.NES({emulateSound:true,sampleRate:48000});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
 const advance=f=>{
  for(const core of [nes,native])for(let b=0;b<8;b++)route.inputs[f].includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
  nes.frame();native.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
  if(f%60===0){report.pairedCheckpoints++;if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))report.nativeMismatch++;}
 };
 for(let f=0;f<1801;f++)advance(f);
 surface.update(nes);surface.lastKey=frame;
 const panel=document.createElement('canvas');panel.width=1024;panel.height=960;const c=panel.getContext('2d');
 const render=target=>{
  c.drawImage(target.draw(raw,nes.ppu,level,clock,camera,true,surface,true,true),0,0);
  actors.surface=surface;actors.turrets(c,nes);actors.enemies(c,nes,frame);actors.player(c,nes);presentation.drawHUD(c,nes,actors);return panel;
 };
 const freezeFrame=frame;
 for(let f=0;f<360;f++){
  const frozen=f<240;if(frozen)clock=freezeFrame/60+f/30;else{advance(1801+(f-240)*2);advance(1802+(f-240)*2);surface.update(nes);surface.lastKey=frame;}
  const before=JSON.stringify(nes.toJSON());
  x.fillStyle='#0b141b';x.fillRect(0,0,1920,1080);x.fillStyle='#e7d2b0';x.font='34px Microsoft YaHei';x.fillText('第三关 · 瀑布流动对照',40,49);
  x.fillStyle='#afbbc4';x.font='24px Microsoft YaHei';x.fillText(frozen?'固定镜头：冻结原生状态，仅演示环境动画':'实际游戏输入回放：人物、敌人、机关按原版运行',40,94);
  x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(render(old),32,132,896,840);x.drawImage(render(renderer),992,132,896,840);
  x.fillStyle='#adb9c2';x.font='28px Microsoft YaHei';x.fillText('旧版 v041 · 静态贴图形变',40,1025);x.fillStyle='#e7c185';x.fillText('新版 v042 · 水丝、碎水与泡沫',1000,1025);
  x.fillStyle='#7c929f';x.font='20px Microsoft YaHei';x.fillText('电脑版开发预览 · 等比例画面 · 无配音 · 非全关通关录像',40,1064);
  if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError()||old.gl.getError())report.glErrors++;
  await fetch('/frame',{method:'POST',body:x.getImageData(0,0,1920,1080).data});report.videoFrames++;
  if([0,60,120,210,270,330].includes(f))await fetch('/capture-waterfall-'+f,{method:'POST',body:out.toDataURL()});
  if(f%30===0)await fetch('/progress',{method:'POST',body:JSON.stringify({f,videoFrames:report.videoFrames,nativeFrames:report.nativeFrames})});
 }
 report.passed=report.nativeMismatch===0&&report.paintMutations===0&&report.glErrors===0&&report.videoFrames===360;return report;
};
