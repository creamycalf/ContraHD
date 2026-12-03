window.runDepthPreviewAudit=async(mode)=>{
 verifying=true;paused=true;booting=false;
 const report={passed:false,build:'v043 eight-stage atmosphere / fixed geometry',nativeFrames:0,pairedCheckpoints:0,nativeMismatch:0,paintMutations:0,glErrors:0,cases:[],stages:[],missingBlastShapes:[],fullCampaignClear:false,physicalAndroidTested:false};
 const post=async name=>fetch('/capture-'+name,{method:'POST',body:screen.toDataURL()});
 const jobs=[];
 if(mode==='effects'){
  const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json());jobs.push({name:'effects',seed:'tools/stage-1.json',inputs:route.inputs,captures:[4890,4902,4908,4914,4980]});
 }else if(mode==='focused'){
  const data=await fetch('/verification-v035/focused-cases.json').then(r=>r.json());for(const x of data)jobs.push({...x,captures:[0,16,31]});
 }else{
  for(let stage=1;stage<=8;stage++){
   const routePath=stage===1?'verification-v013/source/final-replay.json':stage===2?'video/day02/source/replay.json':stage===3?'verification-v034/source/route.json':'verification-v035/source/stage-'+stage+'-route.json';
   const route=await fetch('/'+routePath).then(r=>r.json());
   const seed=stage===1?'tools/stage-1.json':stage===2?'video/day02/source/stage2-practice-entry.json':stage===3?'verification-v034/source/entry-99.json':'verification-v035/source/entry-'+stage+'-99.json';
   const limits={1:6035,2:480,3:5200,4:980,5:1800,6:1800,7:2700,8:1800};
   jobs.push({name:'stage-'+stage,seed,inputs:route.inputs.slice(0,mode==='targets'?limits[stage]:stage===7?12000:stage===1?6035:stage===2?6820:6000),captures:stage===1?[123,132,142,152,1330,1345,1360,1380,1772,1790,2190,2230,2300,2350,2400,2450,2500,2550,2600,4500,4980]:[180,780,1800,3000,4500,5700]});
  }
 }
 for(const job of jobs){
  const seed=await fetch('/'+job.seed).then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();
  const native=new jsnes.NES({emulateSound:true,sampleRate:48000});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
  const row={name:job.name,frames:0,blastCodes:[],blastSamples:0,mechanismStates:[],finalStage:null},seen=new Set();
  for(let f=0;f<job.inputs.length;f++){
   for(const core of [nes,native])for(let b=0;b<8;b++)job.inputs[f].includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
   nes.frame();native.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);row.frames++;report.nativeFrames++;
   let blast=[],novel=false;
   if(f%12===0&&gameplayPresentationActive())for(let e=2;e<26;e++){
    const p=ContraJP.getEntity(nes.ppu,e);if(!p)continue;const s=actors.resolveEnemy(nes,p,e-10);if(!actors.isBlast(s))continue;
    blast.push({e,code:s.code,bounds:[p.x,p.y,p.w,p.h],source:s.source});if(!row.blastCodes.includes(s.code)){row.blastCodes.push(s.code);novel=true;}
   }
   if(level===6&&f%12===0){const m=nes.cpu.mem;for(let i=0;i<16;i++)if([16,17,18].includes(m[0x528+i])&&m[0x4b8+i]){const key=m[0x528+i]+'/'+m[0x4b8+i];if(!row.mechanismStates.includes(key))row.mechanismStates.push(key);}}
   const want=job.captures.includes(f)||novel||f===job.inputs.length-1;
   if(f%120===0||want){
    report.pairedCheckpoints++;
    if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i])||!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===native.cpu[k]))report.nativeMismatch++;
   }
   if(want){
    const before=JSON.stringify(nes.toJSON());clock=f/60;
    if(mode==='effects'&&actors.shapeAwareEnabled!==undefined&&f>=4890&&job.captures.includes(f)){
     actors.shapeAwareEnabled=false;paint();await post('previous-effects-'+f);actors.shapeAwareEnabled=true;clock=f/60;
    }
    if(mode==='targets'||mode==='routes'){renderer.cinematicEnabled=false;paint();await post('previous-'+job.name+'-'+f);renderer.cinematicEnabled=true;}
    paint();if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError())report.glErrors++;
    const name=job.name+'-'+f;await post(name);
    report.cases.push({name,f,stage:level+1,blast,depth:structuredClone(renderer.depthStats),origin:structuredClone(renderer.wholeStats?.origin),claws:structuredClone(renderer.clawStats),softCombat:structuredClone(actors.softCombatStats)});if(blast.length)row.blastSamples++;
    if(mode==='effects'&&f>=4890&&job.captures.includes(f)){
     const e=19,p=ContraJP.getEntity(nes.ppu,e),s=actors.resolveEnemy(nes,p,e-10);
     if(p&&actors.isBlast(s)){
      const c=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d',{willReadFrequently:true});
      const stats={f,code:s.code,bounds:[p.x,p.y,p.w,p.h]};
      for(const soft of [false,true]){
       actors.softCombatEnabled=true;actors.shapeAwareEnabled=soft;x.clearRect(0,0,1024,960);actors.drawCampaignFrame(x,nes,p,s);const data=x.getImageData(0,0,1024,960).data;let alpha=0,visible=0,leaks=0;
       for(let i=3;i<data.length;i+=4){alpha+=data[i];if(data[i]>32)visible++;}
       for(let yy=0;yy<960;yy++)for(let xx=0;xx<1024;xx++)if(data[(yy*1024+xx)*4+3]>2&&(xx<p.x*4||xx>=(p.x+p.w)*4||yy<p.y*4||yy>=p.bottom*4))leaks++;
       stats[soft?'soft':'old']={alpha,visible,leaks};await fetch('/capture-effect-'+f+'-'+(soft?'soft':'old'),{method:'POST',body:c.toDataURL()});
      }
      report.effectShapes??=[];report.effectShapes.push(stats);actors.softCombatEnabled=true;actors.shapeAwareEnabled=true;
     }
    }
   }
   if(f%600===0)await fetch('/progress',{method:'POST',body:JSON.stringify({job:job.name,f,nativeFrames:report.nativeFrames,captures:report.cases.length})});
  }
  row.finalStage=level+1;report.stages.push(row);
 }
 report.passed=report.nativeMismatch===0&&report.paintMutations===0&&report.glErrors===0;
 return report;
};
