window.runDepthPreviewAudit=async()=>{
 verifying=true;paused=true;booting=false;const report={passed:true,cases:[],nativeFrames:0,barriers:[]};
 const jobs=[{stage:1,last:7200,at:[4500,4800,4872,5100,5460,6034,6600,7100]}, {stage:2,last:6820,at:[3114,3600,4200,5400]}, {stage:3,last:12000,at:[96,1800,5200,9000,11999]}, {stage:4,last:6000,at:[3000,5700]}, {stage:5,last:3600,at:[96,780,1800,3000]}, {stage:8,last:900,at:[780]}];
 for(const job of jobs){
  const stage=job.stage,seedPath=stage===1?'tools/stage-1.json':stage===2?'video/day02/source/stage2-practice-entry.json':stage===3?'verification-v034/source/entry-99.json':'verification-v035/source/entry-'+stage+'-99.json',routePath=stage===1?'verification-v013/source/final-replay.json':stage===2?'video/day02/source/replay.json':stage===3?'verification-v034/source/route.json':'verification-v035/source/stage-'+stage+'-route.json';
  const [seed,route]=await Promise.all([fetch('/'+seedPath).then(r=>r.json()),fetch('/'+routePath).then(r=>r.json())]);
  createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();let bossFrame=-1,previousBarrier=nes.cpu.mem[0xb0];
  for(let f=0;f<job.last;f++){
   const held=route.inputs[f]||[];for(let b=0;b<8;b++)held.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
   const m=nes.cpu.mem,barrier=m[0xb0]>previousBarrier;previousBarrier=m[0xb0];
   if(barrier)report.barriers.push({stage,f,timer:m[0xb0]});
   if(m[0x40]&128&&bossFrame<0)bossFrame=f;
   const want=job.at.includes(f)||barrier||bossFrame>=0&&[bossFrame,bossFrame+120,bossFrame+360].includes(f);
   if(want){
    const name=stage+'-'+f;surface.update(nes);surface.lastKey=frame;paint();
    await fetch('/capture-before-'+name,{method:'POST',body:screen.toDataURL()});
    await fetch('/state-'+name,{method:'POST',body:JSON.stringify(nes.toJSON())});
    const bg=document.createElement('canvas');bg.width=1024;bg.height=960;const bx=bg.getContext('2d');bx.imageSmoothingEnabled=false;bx.drawImage(raw,0,0,1024,960);await fetch('/capture-native-'+name,{method:'POST',body:bg.toDataURL()});
    const p=ContraJP.getPlayer(nes.ppu),sprite=p?actors.resolve(nes,p):null;
    const row={name,stage:level+1,f,routine:m[0x2c],game:m[0x18],location:m[0x40],chr:nes.mmap.toJSON().jpChrBanks,origin:renderer.wholeStats?.origin,player:p?{x:p.x,y:p.y,w:p.w,h:p.h,bottom:p.bottom}:null,sprite:sprite?{code:sprite.code,index:sprite.index,source:sprite.source,x:sprite.x,y:sprite.y,w:sprite.w,h:sprite.h}:null,ram:[...m.slice(0x90,0xd0)],enemies:actors.enemiesDrawn};
    report.cases.push(row);await fetch('/progress',{method:'POST',body:JSON.stringify({stage,f,cases:report.cases.length,barriers:report.barriers})});
   }
  }
 }
 return report;
};
