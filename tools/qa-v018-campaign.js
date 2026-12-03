/* Paired native input probes. No changes to game RAM or native rules. */
window.runWholeCampaignVerification=async()=>{
 await pcReady;verifying=true;paused=true;booting=false;await audio.init();const report={kind:'whole-campaign-map-integration',frames:0,stages:[],missing:[],fullCampaignClear:false};
 for(let stage=1;stage<=8;stage++){
  const row={stage,frames:0,ramMismatch:0,cpuMismatch:0,oamMismatch:0,paintMutations:0,glErrors:0,masterFrames:0,playerFrames:0,playerMissing:0,actorFrames:0,actorMissing:0,minimumSourceRatio:1,scrolls:[],views:[],hud:[],meanTickMs:0};
  for(const mode of ['stand-shoot','move-jump']){
   createCore();const state=await fetch('/tools/stage-'+stage+'.json').then(r=>r.json());ContraJP.restoreState(nes,state);const native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:()=>{}});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(state));actors.reset();started=true;lastLevel=-1;updateLevel();releaseKeys();showHD=materials=effects=true;frame=0;
   for(let f=0;f<180;f++){
    const held=new Set([...(mode==='move-jump'?[pad.BUTTON_RIGHT]:[]),...(mode==='move-jump'&&f%60<2?[pad.BUTTON_A]:[]),...(f%8<3?[pad.BUTTON_B]:[])]);for(let b=0;b<8;b++)for(const core of [nes,native])held.has(b)?core.buttonDown(1,b):core.buttonUp(1,b);
    native.frame();clock=f/60;const start=performance.now();tick();row.meanTickMs+=performance.now()-start;row.frames++;report.frames++;
    if(!nes.cpu.mem.slice(0,2048).every((v,i)=>v===native.cpu.mem[i]))row.ramMismatch++;
    if(!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===native.cpu[k]))row.cpuMismatch++;
    if(!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))row.oamMismatch++;
    if(renderer.gl.getError())row.glErrors++;
    if(gameplayPresentationActive()){
     const st=renderer.wholeStats;if(st?.stage===stage&&st.masterPixels>20000)row.masterFrames++;
     if(st){row.minimumSourceRatio=Math.min(row.minimumSourceRatio,st.sourceMatches/Math.max(1,st.sourceSamples));const key=JSON.stringify(st.origin);if(!row.scrolls.includes(key))row.scrolls.push(key);for(const v of st.views)if(!row.views.includes(v))row.views.push(v);}
     const hud=presentation.hudParts(nes).length;if(!row.hud.includes(hud))row.hud.push(hud);
     for(let entity=0;entity<26;entity++){if(entity===1)continue;const p=ContraJP.getEntity(nes.ppu,entity);if(!p||p.y>=240||p.bottom<=8||p.x>=256||p.x+p.w<=0)continue;const s=entity===0?actors.resolve(nes,p):actors.resolveEnemy(nes,p,entity-10);if(entity===0){row.playerFrames++;if(!s)row.playerMissing++;}else{row.actorFrames++;if(!s)row.actorMissing++;}if(!s&&report.missing.length<40&&!report.missing.some(r=>r.stage===stage&&r.code===nes.cpu.mem[0x300+entity]))report.missing.push({stage,entity,mode,frame:f,code:nes.cpu.mem[0x300+entity],parts:p.parts});}
    }
    if(f===60&&mode==='stand-shoot')await v013Capture('campaign-'+stage,screen.toDataURL());
    if(f===90){const before=Array.from(nes.cpu.mem.slice(0,2048));paint();if(!before.every((v,i)=>v===nes.cpu.mem[i]))row.paintMutations++;}
    if(f%60===0)await sleep(0);
   }
  }
  row.meanTickMs/=row.frames;row.sourceScrollPositions=row.scrolls.length;delete row.scrolls;row.passed=!row.ramMismatch&&!row.cpuMismatch&&!row.oamMismatch&&!row.paintMutations&&!row.glErrors&&row.masterFrames>0&&!row.playerMissing&&!row.actorMissing;report.stages.push(row);
  await fetch('/v013-data/campaign-progress',{method:'POST',body:JSON.stringify({stage,frames:report.frames})});
 }
 report.passed=report.stages.every(s=>s.passed);report.geometryAcceptance=false;return report;
};
