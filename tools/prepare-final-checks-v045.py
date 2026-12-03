from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/audit-surface-detail-v044.js').read_text(encoding='utf8').replace('v044 material surfaces / fixed geometry','v045 source-state corrections and atmosphere')
(R/'tools/audit-corrections-v045.js').write_text(s,encoding='utf8')
s=(R/'tools/run-corrections-v045.cjs').read_text(encoding='utf8').replace("'audit-surface-detail-v044.js'","'audit-corrections-v045.js'").replace("'audit-surface-detail-features-v044.js'","'features-corrections-v045.js'")
(R/'tools/run-corrections-v045.cjs').write_text(s,encoding='utf8')
s=(R/'tools/audit-surface-detail-features-v044.js').read_text(encoding='utf8').replace("build:'v044'","build:'v045'")
s+='''
const baseCorrectionFeatureAudit=window.runDepthFeatureAudit;
window.runDepthFeatureAudit=async()=>{
 const r=await baseCorrectionFeatureAudit();r.intros=[];r.introFrames=0;
 for(let stage=0;stage<8;stage++){
  createCore(stage);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;releaseKeys();let captured=false;
  for(let n=0;n<950;n++){
   if(n%120===90&&n<635)nes.buttonDown(1,pad.BUTTON_START);if(n%120===94||n===635)nes.buttonUp(1,pad.BUTTON_START);
   nes.frame();frame++;clock=frame/60;updateLevel();r.introFrames++;
   const m=nes.cpu.mem;if(!captured&&m[0x18]===5&&m[0x30]===stage&&m[0x2c]<=3){
    const before=JSON.stringify(nes.toJSON());presentation.last={};paint();if(before!==JSON.stringify(nes.toJSON()))r.paintMutations++;
    if(presentation.last.missionMap){captured=true;r.intros.push({stage:stage+1,n,routine:m[0x2c],nativeScore:(m[0x7e3]*256+m[0x7e2])*100});await fetch('/capture-intro-'+(stage+1),{method:'POST',body:screen.toDataURL()});}
   }
  }
 }
 const seed=await fetch('/verification-v045/state-3-1800.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);started=true;lastLevel=-1;frame=1801;clock=frame/60;updateLevel();surface.update(nes);paint();
 nes.buttonDown(1,pad.BUTTON_START);nes.frame();frame++;clock=frame/60;paint();nes.buttonUp(1,pad.BUTTON_START);let nativePaused=nes.cpu.mem[0x25]===1,start=renderer.presentationTime;
 for(let n=0;n<30;n++){nes.frame();frame++;clock=frame/60;paint();}
 r.nativePause={entered:nativePaused,frozen:renderer.presentationTime===start,frames:30};
 r.passed=r.passed&&!r.paintMutations&&r.intros.length===8&&r.nativePause.entered&&r.nativePause.frozen;
 return r;
};
'''
(R/'tools/features-corrections-v045.js').write_text(s,encoding='utf8')
print('Prepared final v045 checks')
