window.runDepthPreviewAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const out=document.createElement('canvas');out.width=1920;out.height=1080;const x=out.getContext('2d',{willReadFrequently:true});
 const report={passed:false,kind:'24-second same-input native gameplay excerpts, no voiceover',nativeFrames:0,pairedCheckpoints:0,nativeMismatch:0,paintMutations:0,glErrors:0,videoFrames:0,stages:[],fullCampaignClear:false,physicalAndroidTested:false};
 const jobs=[
  {stage:1,name:'第一关 · 丛林',detail:'树冠微风 / 河面流动 / 远山纵深',seed:'tools/stage-1.json',route:'verification-v013/source/final-replay.json'},
  {stage:3,name:'第三关 · 瀑布',detail:'水幕流动 / 泡沫反光 / 岩壁固定',seed:'verification-v034/source/entry-99.json',route:'verification-v034/source/route.json'},
  {stage:5,name:'第五关 · 雪原',detail:'雪松微风 / 飘雪 / 远山纵深',seed:'verification-v035/source/entry-5-99.json',route:'verification-v035/source/stage-5-route.json'}
 ];
 for(const job of jobs){
  const [seed,route]=await Promise.all([fetch('/'+job.seed).then(r=>r.json()),fetch('/'+job.route).then(r=>r.json())]);
  createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();
  const native=new jsnes.NES({emulateSound:true,sampleRate:48000});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
  for(let f=0;f<480;f++){
   for(const core of [nes,native])for(let b=0;b<8;b++)route.inputs[f].includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
   nes.frame();native.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
   if(f%60===0||f===479){report.pairedCheckpoints++;if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i])||!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===native.cpu[k]))report.nativeMismatch++;}
   if(f%2)continue;
   const before=JSON.stringify(nes.toJSON());x.fillStyle='#0b141b';x.fillRect(0,0,1920,1080);
   x.fillStyle='#e7d2b0';x.font='36px Microsoft YaHei';x.fillText(job.name+' · 游戏内环境对照',40,53);
   x.fillStyle='#aebbc6';x.font='24px Microsoft YaHei';x.fillText(job.detail,40,95);
   x.fillStyle='#aebbc6';x.font='28px Microsoft YaHei';x.fillText('v040',40,1030);x.fillStyle='#e7c185';x.fillText('v041 动态与远景',1000,1030);
   x.fillStyle='#778d9c';x.font='20px Microsoft YaHei';x.fillText('实际游戏输入回放 · 相同状态对照',40,1067);
   x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
   renderer.atmosphereEnabled=false;paint();x.drawImage(screen,32,132,896,840);
   renderer.atmosphereEnabled=true;paint();x.drawImage(screen,992,132,896,840);
   if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError())report.glErrors++;
   await fetch('/frame',{method:'POST',body:x.getImageData(0,0,1920,1080).data});report.videoFrames++;
   if([0,180,360].includes(f))await fetch('/capture-preview-'+job.stage+'-'+f,{method:'POST',body:out.toDataURL()});
   if(f%60===0)await fetch('/progress',{method:'POST',body:JSON.stringify({stage:job.stage,f,videoFrames:report.videoFrames})});
  }
  report.stages.push({stage:job.stage,frames:480,route:job.route,seed:job.seed});
 }
 report.passed=report.nativeMismatch===0&&report.paintMutations===0&&report.glErrors===0&&report.videoFrames===720;
 return report;
};
