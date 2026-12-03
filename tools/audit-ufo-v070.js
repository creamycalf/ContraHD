window.auditUfo070=async()=>{
 verifying=true;await audio.init();
 const report={passed:false,boss:[],glErrors:0,paintMutations:0,coreMismatch:0,visibleFrames:0,missed:0,emptyFrames:0,ghostFrames:0,poses:[],nativeRoutines:[],pausedStable:true,fullCampaignClear:false};
 const state=await fetch('/verification-v070/native-ufo-routine-4.json').then(r=>r.json());
 createCore();ContraJP.restoreState(nes,structuredClone(state));
 const original=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(original,rom);ContraJP.restoreState(original,structuredClone(state));
 campaign059.active=false;started=true;booting=false;paused=true;actors.reset();lastLevel=4;level=4;lastX=nes.cpu.mem[0xfd];lastY=nes.cpu.mem[0xfc];camera={x:5120,y:0};
 const coreJSON=core=>{const j=core.toJSON();for(const k of ['buffer','bgbuffer','pixrendered'])delete j.ppu[k];return JSON.stringify(j);};
 const peak=cs=>Math.max(0,...cs.map(c=>Math.max(c&255,c>>8&255,c>>16&255)));
 const capture=async n=>fetch('/capture-'+n,{method:'POST',body:screen.toDataURL()});
 const measure=()=>{
  const list=renderer.liveOverlays066.filter(c=>c.nativeFade070),nativeVisible=list.some(c=>{const r=renderer.record066(15,c.id);return [0,1,2,3].some(q=>{const pal=r.palette>>(q*2)&3;return peak(nes.ppu.imgPalette.slice(pal*4+1,pal*4+4))>20;});});
  const a=ctx.getImageData(0,0,1024,960).data.slice(),before=JSON.stringify(nes.toJSON());
  // A/B the same paused frame with only the new UFO alpha frames disabled.
  const frames=renderer.ufoFrames070;renderer.ufoFrames070=new Map();paint();const b=ctx.getImageData(0,0,1024,960).data;renderer.ufoFrames070=frames;
  let changed=0;for(let i=0;i<a.length;i+=4)if(Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]))>4)changed++;
  if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;
  paint();const again=ctx.getImageData(0,0,1024,960).data;report.pausedStable&&=a.every((v,i)=>v===again[i]);
  if(nativeVisible){report.visibleFrames++;if(changed<100)report.missed++;}else{report.emptyFrames++;if(changed>0)report.ghostFrames++;}
  return {nativeVisible,changed,cells:list.map(({id,x,y})=>({id,x,y}))};
 };
 for(let f=0;f<900;f++){
  for(const core of [nes,original]){core.buttonDown(1,pad.BUTTON_B);core.frame();}
  frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);surface.lastKey=null;
  const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;
  if(coreJSON(nes)!==coreJSON(original))report.coreMismatch++;
  if(renderer.gl.getError())report.glErrors++;
  const m=nes.cpu.mem,slot=Array.from({length:16},(_,n)=>n).find(n=>m[0x528+n]===20&&m[0x4b8+n]),routine=slot===undefined?0:m[0x4b8+slot];
  if(!report.nativeRoutines.includes(routine))report.nativeRoutines.push(routine);
  const pose=(renderer.stateStats066.ufo?.cells||[]).map(c=>c.id).join('/');if(pose&&!report.poses.includes(pose)){report.poses.push(pose);await capture('native-pose-'+pose.replaceAll('/','-'));}
  if(f%4===0){const result=measure();if(f%96===0)report.boss.push({frame:f,routine,x:m[0x33e+slot],y:m[0x324+slot],...result});}
  if(f%120===0)await fetch('/progress',{method:'POST',body:JSON.stringify({frame:f,visibleSamples:report.visibleFrames,emptySamples:report.emptyFrames,missed:report.missed,ghosts:report.ghostFrames,coreMismatch:report.coreMismatch})});
 }
 // The native erase checkpoint was reached through controller input.
 createCore();ContraJP.restoreState(nes,await fetch('/verification-v070/native-ufo-routine-9.json').then(r=>r.json()));started=true;booting=false;paused=true;lastLevel=-1;nes.frame();updateLevel();surface.lastKey=null;paint();const gone=measure();report.erasedCheckpoint=gone;await capture('native-erased');
 report.passed=report.visibleFrames>60&&report.emptyFrames>10&&!report.missed&&!report.ghostFrames&&report.poses.length>=6&&report.nativeRoutines.includes(5)&&report.nativeRoutines.includes(8)&&!report.coreMismatch&&!report.paintMutations&&!report.glErrors&&report.pausedStable&&!gone.nativeVisible&&gone.changed===0;
 return report;
};
