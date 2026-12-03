window.runDepthFeatureAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const reference=new UnifiedPreviewRenderer();await reference.init();
 const read=c=>{const a=document.createElement('canvas');a.width=1024;a.height=960;const x=a.getContext('2d');x.drawImage(c,0,0);return x.getImageData(0,0,1024,960).data;};
 const diff=(a,b)=>{let n=0,sum=0,max=0;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(d)n++;sum+=d;max=Math.max(max,d);}return{pixels:n,meanMaxChannel:sum/(a.length/4),max};};
 const report={passed:false,build:'v040',stages:[],nativeFrames:0,nativeMismatch:0,paintMutations:0,glErrors:0,fullCampaignClear:false,physicalAndroidTested:false};
 for(let stage=0;stage<8;stage++){
  const seed=await fetch('/tools/stage-'+(stage+1)+'.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();
  const native=new jsnes.NES({emulateSound:true,sampleRate:48000});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
  for(let f=0;f<96;f++){
   const held=[7,...(f%8<3?[1]:[]),...(f%48<2?[0]:[])];
   for(const core of [nes,native])for(let b=0;b<8;b++)held.includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
   nes.frame();native.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
   if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))report.nativeMismatch++;
  }
  surface.update(nes);const before=JSON.stringify(nes.toJSON());renderer.depthEnabled=true;renderer.reliefEnabled=false;
  const old=read(reference.draw(raw,nes.ppu,stage,clock,camera,effects,surface,true,true));
  const off=read(renderer.draw(raw,nes.ppu,stage,clock,camera,effects,surface,true,true));
  renderer.reliefEnabled=true;const on=read(renderer.draw(raw,nes.ppu,stage,clock,camera,effects,surface,true,true));
  const stats=structuredClone(renderer.depthStats);
  renderer.reliefEnabled=false;const restored=read(renderer.draw(raw,nes.ppu,stage,clock,camera,effects,surface,true,true));
  // Native/HUD pixels excluded from the scene must remain byte-identical.
  let protectedChanges=0;for(let i=0;i<256*240;i++)if(renderer.worldMeta[i*4]<128){const x=i%256,y=Math.floor(i/256);for(let yy=0;yy<4;yy++)for(let xx=0;xx<4;xx++){const o=((y*4+yy)*1024+x*4+xx)*4;for(let c=0;c<4;c++)if(on[o+c]!==off[o+c])protectedChanges++;}}
  const row={stage:stage+1,stats,predecessor:diff(old,off),restored:diff(off,restored),materialChange:diff(off,on),protectedChanges};
  if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;
  if(renderer.gl.getError()||reference.gl.getError())report.glErrors++;
  renderer.reliefEnabled=true;paint();await fetch('/capture-features-'+(stage+1),{method:'POST',body:screen.toDataURL()});
  // GPU-completion-inclusive median-ish average, diagnostics only, not a
  // promise about any physical Android device's frame rate.
  const t=performance.now();for(let j=0;j<8;j++){renderer.draw(raw,nes.ppu,stage,clock,camera,effects,surface,true,true);renderer.gl.finish();}row.drawMs=(performance.now()-t)/8;
  report.stages.push(row);await fetch('/progress',{method:'POST',body:JSON.stringify({stage:stage+1,row})});
 }
 report.passed=report.nativeMismatch===0&&report.paintMutations===0&&report.glErrors===0&&report.stages.every(s=>s.stats.enabled&&s.predecessor.pixels===0&&s.restored.pixels===0&&s.protectedChanges===0&&s.materialChange.pixels>1000);
 return report;
};
