window.runDepthFeatureAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const reference=new CinematicCampaignRenderer();await reference.init();
 const read=c=>{const a=document.createElement('canvas');a.width=1024;a.height=960;const x=a.getContext('2d',{willReadFrequently:true});x.drawImage(c,0,0);return x.getImageData(0,0,1024,960).data;};
 const diff=(a,b)=>{let n=0,max=0;for(let i=0;i<a.length;i+=4){let changed=false;for(let j=0;j<4;j++){const d=Math.abs(a[i+j]-b[i+j]);if(d)changed=true;max=Math.max(max,d);}if(changed)n++;}return {pixels:n,max};};
 const report={passed:false,build:'v046',stages:[],nativeFrames:0,nativeMismatch:0,paintMutations:0,glErrors:0,fullCampaignClear:false,physicalAndroidTested:false};
 if(!renderer.detailReady)throw Error(renderer.detailError||'Material image missing');
 for(let stage=0;stage<8;stage++){
  const seed=await fetch('/tools/stage-'+(stage+1)+'.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();
  const native=new jsnes.NES({emulateSound:true,sampleRate:48000});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
  for(let f=0;f<96;f++){
   const held=[7,...(f%8<3?[1]:[]),...(f%48<2?[0]:[])];for(const core of [nes,native])for(let b=0;b<8;b++)held.includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
   nes.frame();native.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
   if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))report.nativeMismatch++;
  }
  surface.update(nes);const before=JSON.stringify(nes.toJSON());renderer.depthEnabled=true;
  const draw=(target,t=clock,fx=false)=>read(target.draw(raw,nes.ppu,stage,t,camera,fx,surface,true,true));
  renderer.detailEnabled=false;const old=draw(reference),off=draw(renderer);renderer.detailEnabled=true;const on=draw(renderer),stats=structuredClone(renderer.depthStats);
  const repeat=draw(renderer);renderer.detailEnabled=false;const restored=draw(renderer);renderer.detailEnabled=true;
  const fixedA=draw(renderer,1,false),fixedB=draw(renderer,2,false);
  let protectedPixels=0,protectedMax=0;for(let i=0;i<256*240;i++){
   const cat=renderer.worldMeta[i*4+2],guard=Math.floor(i/256)<24||renderer.worldMeta[i*4]!==255||[3,4,6].includes(cat);
   if(!guard)continue;const x=i%256*4,y=Math.floor(i/256)*4;
   for(let yy=y;yy<y+4;yy++)for(let xx=x;xx<x+4;xx++){const j=(yy*1024+xx)*4;let d=0;for(let k=0;k<3;k++)d=Math.max(d,Math.abs(on[j+k]-off[j+k]));if(d)protectedPixels++;protectedMax=Math.max(protectedMax,d);}
  }
  for(const [name,enabled] of [['off',false],['on',true]]){renderer.detailEnabled=enabled;clock=2.5;paint();await fetch('/capture-features-'+(stage+1)+'-'+name,{method:'POST',body:screen.toDataURL()});}renderer.detailEnabled=true;
  const row={stage:stage+1,predecessor:diff(old,off),restored:diff(off,restored),detail:diff(off,on),repeat:diff(on,repeat),disabledMotion:diff(fixedA,fixedB),protectedPixels,protectedMax,stats};
  if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError()||reference.gl.getError())report.glErrors++;
  report.stages.push(row);await fetch('/progress',{method:'POST',body:JSON.stringify({stage:stage+1,row})});
 }
 report.passed=!report.nativeMismatch&&!report.paintMutations&&!report.glErrors&&report.stages.every(s=>!s.restored.pixels&&s.detail.pixels>1000&&!s.repeat.pixels&&!s.disabledMotion.pixels&&!s.protectedPixels&&s.stats.surfaces.enabled);report.predecessorDifferenceExpected="Blend source samples before a single lighting/water evaluation; protected native regions remain unchanged";return report;
};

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
