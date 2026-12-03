window.runDepthFeatureAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const reference=new FlowingWaterRenderer();await reference.init();const offParticles=new GentleEnvironmentParticles();
 const read=c=>{const a=document.createElement('canvas');a.width=1024;a.height=960;const x=a.getContext('2d');x.drawImage(c,0,0);return x.getImageData(0,0,1024,960).data;};
 const diff=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2]||a[i+3]!==b[i+3])n++;return n;};
 const report={passed:false,build:'v043',stages:[],nativeFrames:0,nativeMismatch:0,paintMutations:0,glErrors:0,fullCampaignClear:false,physicalAndroidTested:false};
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
  renderer.cinematicEnabled=false;const old=draw(reference),off=draw(renderer);renderer.cinematicEnabled=true;const on=draw(renderer),stats=structuredClone(renderer.depthStats);
  renderer.cinematicEnabled=false;const restored=draw(renderer);renderer.cinematicEnabled=true;
  const fixedA=draw(renderer,1,false),fixedB=draw(renderer,2,false);
  const particleCanvas=document.createElement('canvas');particleCanvas.width=1024;particleCanvas.height=960;const pc=particleCanvas.getContext('2d',{willReadFrequently:true});
  const weatherAt=t=>{pc.clearRect(0,0,1024,960);particles.paint(pc,stage,t,camera,nes,surface,renderer);return read(particleCanvas);};
  const a=weatherAt(2.5),weather=structuredClone(particles.lastWeather),b=weatherAt(4),repeat=weatherAt(2.5);let repeatMaxChannel=0;for(let i=0;i<a.length;i++)repeatMaxChannel=Math.max(repeatMaxChannel,Math.abs(a[i]-repeat[i]));
  let unsafePixels=0;for(let y=0;y<960;y++)for(let x=0;x<1024;x++)if(a[(y*1024+x)*4+3]){const i=Math.floor(y/4)*256+Math.floor(x/4);if(y<96||surface.codes[i]===1||surface.codes[i]===3||renderer.worldMeta[i*4+2]>=3||renderer.worldMeta[i*4]!==255)unsafePixels++;}
  renderer.cinematicEnabled=false;pc.clearRect(0,0,1024,960);particles.paint(pc,stage,clock,camera,nes,surface,renderer);const fallback=read(particleCanvas);pc.clearRect(0,0,1024,960);offParticles.paint(pc,stage,clock,camera,nes,surface,renderer);const prior=read(particleCanvas);renderer.cinematicEnabled=true;
  for(const [name,enabled] of [['off',false],['on',true]]){renderer.cinematicEnabled=enabled;clock=2.5;paint();await fetch('/capture-features-'+(stage+1)+'-'+name,{method:'POST',body:screen.toDataURL()});}renderer.cinematicEnabled=true;
  const row={stage:stage+1,predecessor:diff(old,off),restored:diff(off,restored),staticDepthPixels:diff(off,on),disabledMotionPixels:diff(fixedA,fixedB),weatherPixels:diff(a,b),repeatPixels:diff(a,repeat),repeatMaxChannel,weatherFallbackPixels:diff(fallback,prior),unsafePixels,weather,stats};
  if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError()||reference.gl.getError())report.glErrors++;
  report.stages.push(row);await fetch('/progress',{method:'POST',body:JSON.stringify({stage:stage+1,row})});
 }
 report.passed=!report.nativeMismatch&&!report.paintMutations&&!report.glErrors&&report.stages.every(s=>!s.predecessor&&!s.restored&&s.staticDepthPixels>1000&&!s.disabledMotionPixels&&s.weatherPixels>20&&s.repeatMaxChannel<=1&&!s.weatherFallbackPixels&&!s.unsafePixels);return report;
};
