/* Native controller records drive room changes; source snapshots are genuine. */
window.runWholeTransitionVerification=async()=>{
 await pcReady;verifying=true;paused=true;booting=false;await audio.init();const report={frames:0,cases:[],fullCampaignClear:false};
 for(const stage of [2,4]){
  const route=await fetch('/verification-v018/source/base-'+stage+'-probe.json').then(r=>r.json()),limit=route.checkpoints.length>1?Math.min(route.frames,route.checkpoints[route.checkpoints.length-1].frame+10):360;
  createCore();const state=await fetch('/tools/stage-'+stage+'.json').then(r=>r.json());ContraJP.restoreState(nes,state);const native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:()=>{}});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(state));started=true;lastLevel=-1;updateLevel();actors.reset();releaseKeys();const row={stage,frames:0,mismatch:0,glErrors:0,views:[],mixedViewFrames:0,coreOpened:false,samples:[],dynamicMissing:[]};
  for(let f=0;f<limit;f++){
   const held=new Set(route.inputs[f]);for(let b=0;b<8;b++)for(const core of [nes,native])held.has(b)?core.buttonDown(1,b):core.buttonUp(1,b);native.frame();clock=f/60;tick();row.frames++;report.frames++;
   if(!nes.cpu.mem.slice(0,2048).every((v,i)=>v===native.cpu.mem[i])||!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===native.cpu[k])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))row.mismatch++;
   if(renderer.gl.getError())row.glErrors++;const st=renderer.wholeStats;if(st.views.length>1)row.mixedViewFrames++;for(const v of st.views)if(!row.views.includes(v))row.views.push(v);if(nes.cpu.mem[0x65]||nes.cpu.mem[0x64])row.coreOpened=true;
   if(f%12===0){const missing=new Set();for(let y=24;y<232;y+=8)for(let x=8;x<248;x+=8){const i=(y*256+x)*4,j=y*320+x+32;if(renderer.worldMeta[i]||renderer.meta[i]||renderer.meta[i+3]===255)continue;const id=nes.ppu.bgTileContext[j];if(nes.ppu.ptTile[(nes.ppu.f_bgPatternTable?256:0)+id].pix.some(Boolean))missing.add(id);}for(const id of missing)if(!row.dynamicMissing.includes(id))row.dynamicMissing.push(id);}
   if([60,120,160,180,190,200,210,220,240,300].includes(f)){await v013Capture('base-'+stage+'-transition-'+f,screen.toDataURL());row.samples.push({f,...st});}
   if(f%60===0)await sleep(0);
  }row.passed=!row.mismatch&&!row.glErrors&&row.coreOpened&&!row.dynamicMissing.length;report.cases.push(row);
 }
 const route=await fetch('/verification-v018/source/waterfall-probe.json').then(r=>r.json());
 createCore();const state=await fetch('/tools/stage-3.json').then(r=>r.json());ContraJP.restoreState(nes,state);const native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:()=>{}});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(state));started=true;lastLevel=-1;updateLevel();actors.reset();releaseKeys();
 const water={stage:3,frames:0,mismatch:0,glErrors:0,minimumSourceRatio:1,pageResets:[],samples:[]};let last=0;
 for(let f=0;f<route.inputs.length;f++){
  const held=new Set(route.inputs[f]);for(let b=0;b<8;b++)for(const core of [nes,native])held.has(b)?core.buttonDown(1,b):core.buttonUp(1,b);native.frame();clock=f/60;tick();water.frames++;report.frames++;
  if(!nes.cpu.mem.slice(0,2048).every((v,i)=>v===native.cpu.mem[i])||!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===native.cpu[k])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))water.mismatch++;
  if(renderer.gl.getError())water.glErrors++;const st=renderer.wholeStats;if(st?.stage===3&&gameplayPresentationActive())water.minimumSourceRatio=Math.min(water.minimumSourceRatio,st.sourceMatches/Math.max(1,st.sourceSamples));
  if(nes.cpu.mem[0x64]!==last){water.pageResets.push({f,screen:nes.cpu.mem[0x64],offset:nes.cpu.mem[0x65],origin:st.origin});last=nes.cpu.mem[0x64];}
  if([240,590,648,649,650,783,924,925,926,1385].includes(f)){await v013Capture('waterfall-scroll-'+f,screen.toDataURL());water.samples.push({f,...st});}if(f%60===0)await sleep(0);
 }
 water.passed=!water.mismatch&&!water.glErrors&&water.pageResets.length>=2&&water.minimumSourceRatio>.9;report.cases.push(water);
 report.passed=report.cases.every(r=>r.passed);return report;
};
