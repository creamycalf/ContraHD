window.runDepthFeatureAudit=async()=>{
 verifying=true;paused=true;booting=false;
 class StaticReference extends CampaignReliefRenderer {
  decorateWholeFragment(s){return super.decorateWholeFragment(s).replace('if(effects>.5&&cat==1.)motion=','if(false)motion=').replace('if(effects>.5&&cat==2.)motion=','if(false)motion=').replace('if(effects>.5&&cat==1.)art*=','if(false)art*=');}
 }
 const reference=new StaticReference();await reference.init();
 const read=c=>{const a=document.createElement('canvas');a.width=1024;a.height=960;const x=a.getContext('2d');x.drawImage(c,0,0);return x.getImageData(0,0,1024,960).data;};
 const diff=(a,b)=>{let n=0,sum=0;for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));if(d)n++;sum+=d;}return{pixels:n,meanMaxChannel:sum/(a.length/4)};};
 const report={passed:false,build:'v042',stages:[],nativeFrames:0,nativeMismatch:0,paintMutations:0,glErrors:0,fullCampaignClear:false,physicalAndroidTested:false};
 for(let stage=0;stage<8;stage++){
  const seed=await fetch('/tools/stage-'+(stage+1)+'.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();
  const native=new jsnes.NES({emulateSound:true,sampleRate:48000});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(seed));
  for(let f=0;f<96;f++){
   const held=[7,...(f%8<3?[1]:[]),...(f%48<2?[0]:[])];
   for(const core of [nes,native])for(let b=0;b<8;b++)held.includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
   nes.frame();native.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
   if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))report.nativeMismatch++;
  }
  surface.update(nes);const before=JSON.stringify(nes.toJSON());renderer.depthEnabled=true;renderer.atmosphereEnabled=false;
  const draw=(target,t=clock,fx=effects)=>read(target.draw(raw,nes.ppu,stage,t,camera,fx,surface,true,true));
  const old=draw(reference),off=draw(renderer);renderer.atmosphereEnabled=true;const on=draw(renderer),stats=structuredClone(renderer.depthStats);
  renderer.atmosphereEnabled=false;const restored=draw(renderer);renderer.atmosphereEnabled=true;
  const row={stage:stage+1,stats,predecessor:diff(old,off),restored:diff(off,restored),enhancement:diff(off,on)};
  if([0,2,4].includes(stage)){
   renderer.farEnabled=false;
   const a=draw(renderer,1,true),mask=renderer.environmentData.slice(),b=draw(renderer,2,true);let protectedChanges=0;
   for(let i=0;i<256*240;i++)if(!mask[i*4]){const x=i%256,y=Math.floor(i/256);for(let yy=0;yy<4;yy++)for(let xx=0;xx<4;xx++){const o=((y*4+yy)*1024+x*4+xx)*4;for(let c=0;c<4;c++)if(a[o+c]!==b[o+c])protectedChanges++;}}
   const frozenA=draw(renderer,1,false),frozenB=draw(renderer,2,false);
   row.motion={changed:diff(a,b),protectedChanges,disabled:diff(frozenA,frozenB)};
   renderer.farEnabled=true;
   const far=draw(renderer,1,false);row.farOnly=diff(frozenA,far);let solidChanges=0;
   for(let i=0;i<256*240;i++)if(surface.codes[i]===1||surface.codes[i]===3||renderer.worldMeta[i*4+2]>=3||renderer.worldMeta[i*4]<255){const x=i%256,y=Math.floor(i/256);for(let yy=0;yy<4;yy++)for(let xx=0;xx<4;xx++){const o=((y*4+yy)*1024+x*4+xx)*4;for(let c=0;c<4;c++)if(far[o+c]!==frozenA[o+c])solidChanges++;}}
   row.farSolidChanges=solidChanges;
   if([0,2,4].includes(stage)){
    for(const [name,enabled] of [['off',false],['on',true]]){renderer.atmosphereEnabled=enabled;paint();await fetch('/capture-features-'+(stage+1)+'-'+name,{method:'POST',body:screen.toDataURL()});}
   }
  }
  renderer.atmosphereEnabled=true;renderer.farEnabled=true;clock=96/60;paint();await fetch('/capture-features-'+(stage+1),{method:'POST',body:screen.toDataURL()});
  if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;
  if(renderer.gl.getError()||reference.gl.getError())report.glErrors++;
  report.stages.push(row);await fetch('/progress',{method:'POST',body:JSON.stringify({stage:stage+1,row})});
 }
 report.passed=report.nativeMismatch===0&&report.paintMutations===0&&report.glErrors===0&&report.stages.every(s=>s.predecessor.pixels===0&&s.restored.pixels===0&&([1,3,5].includes(s.stage)?s.enhancement.pixels>1000&&(s.stage===5?s.motion.changed.pixels===0:s.motion.changed.pixels>100)&&s.motion.protectedChanges===0&&s.motion.disabled.pixels===0&&s.farSolidChanges===0:!s.enhancement.pixels))&&report.stages.filter(s=>[1,5].includes(s.stage)).every(s=>s.stats.atmosphere.far&&s.farOnly.pixels>1000);
 return report;
};
