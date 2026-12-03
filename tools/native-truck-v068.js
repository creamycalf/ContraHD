/* Native input replay from the unmodified, input-obtained v067 tank checkpoint.
 * No life/weapon/position/enemy writes; compares the complete original core. */
window.auditNativeTruck068=async report=>{
 const state=await fetch('/verification-v067/source-state-play-890.json').then(r=>r.json());
 createCore();ContraJP.restoreState(nes,structuredClone(state));const original=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(original,rom);ContraJP.restoreState(original,structuredClone(state));
 campaign059.active=false;started=true;booting=false;paused=true;lastLevel=4;level=4;lastX=nes.cpu.mem[0xfd];lastY=nes.cpu.mem[0xfc];camera={x:nes.cpu.mem[100]*256+nes.cpu.mem[101],y:0};actors.reset();
 const nativeState=core=>{const j=core.toJSON();for(const k of ['buffer','bgbuffer','pixrendered'])delete j.ppu[k];return JSON.stringify(j);};
 const stats=report.nativeTruck={frames:0,visibleFrames:0,missed:[],ramFallback:0,maximumPositionError:0,oldFragmentPixels:0,coreMismatch:0,paintMutations:0,pausedStable:true,captures:[],jointFrames:0,ghostDrawFrames:0,visibleCouplings:0,contactErrors:0,wheelPoses:[]};
 const capture=async n=>{stats.captures.push(n);await fetch('/capture-native-truck-'+n,{method:'POST',body:screen.toDataURL()});};
 for(let f=0;f<760;f++){
  const mm=nes.cpu.mem,px=mm[0x334],fy=mm[0x31a]+16,grounded=!(mm[0xa0]&1)&&!(mm[0xa4]&1),ahead=surface.codeAt(mm,Math.min(255,px+14),fy+1),high=surface.codeAt(mm,Math.min(255,px+14),fy-12),jump=grounded&&(ahead!==1&&ahead!==3||high===1||high===3);
  for(const core of [nes,original]){core.buttonDown(1,pad.BUTTON_RIGHT);core.buttonDown(1,pad.BUTTON_B);jump?core.buttonDown(1,pad.BUTTON_A):core.buttonUp(1,pad.BUTTON_A);core.frame();}
  frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);surface.lastKey=null;
  const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))stats.paintMutations++;
  if(nativeState(nes)!==nativeState(original)){stats.coreMismatch++;if(stats.coreMismatch===1){const a=nes.toJSON(),b=original.toJSON();stats.firstMismatch={sections:Object.keys(a).filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k])),ppu:Object.keys(a.ppu).filter(k=>!['buffer','bgbuffer','pixrendered'].includes(k)&&JSON.stringify(a.ppu[k])!==JSON.stringify(b.ppu[k]))};await fetch('/progress',{method:'POST',body:JSON.stringify(stats.firstMismatch)});}}
  if(renderer.gl.getError())report.glErrors++;
  const m=nes.cpu.mem,slots=Array.from({length:16},(_,i)=>i).filter(i=>m[0x528+i]===18&&m[0x4b8+i]>=2),visible=slots.filter(i=>{const wrap=m[0x4d8+i],x=m[0x33e+i]+(wrap===255?-256:wrap===1?256:0)-48;return x<256&&x+96>0;});
  const t=renderer.liveTruck066;
  if(t&&!visible.length)stats.ghostDrawFrames++;
  for(let slot=0;slot<16;slot++)if(m[0x528+slot]===19&&m[0x4b8+slot]>0&&!actors.hiddenEntities(nes,true).has(slot+10))stats.visibleCouplings++;
  if(t){if(t.y+t.h!==180)stats.contactErrors++;const pose=t.wheels.map(c=>c.id).join('/');if(t.moving&&!stats.wheelPoses.includes(pose))stats.wheelPoses.push(pose);}
  if(visible.length){stats.visibleFrames++;if(!t)stats.missed.push(f);else{if(t.source==='native-ram')stats.ramFallback++;const i=visible[0],wrap=m[0x4d8+i],expected=m[0x33e+i]+(wrap===255?-256:wrap===1?256:0)-48;stats.maximumPositionError=Math.max(stats.maximumPositionError,Math.abs(t.x-expected));}}
  // The road must never select a cached old vehicle atlas fragment.
  const meta=renderer.worldMeta;for(let y=176;y<224;y++)for(let x=0;x<256;x++){const o=(y*256+x)*4;if(meta[o]===255&&[3,4,5,6].includes(meta[o+2]))stats.oldFragmentPixels++;}
  stats.jointFrames+=Array.from({length:16},(_,i)=>i).filter(i=>m[0x528+i]===19&&m[0x4b8+i]>0).length>0?1:0;
  if(f%96===0||!t&&visible.length&&stats.missed.length<4)await capture(String(f));
  if(f===160){const a=ctx.getImageData(0,0,1024,960).data.slice();paint();const b=ctx.getImageData(0,0,1024,960).data;stats.pausedStable=a.every((v,i)=>v===b[i]);}
  stats.frames++;
 }
 stats.passed=stats.visibleFrames>400&&!stats.missed.length&&stats.maximumPositionError<=2&&!stats.oldFragmentPixels&&!stats.coreMismatch&&!stats.paintMutations&&stats.pausedStable&&stats.jointFrames>0&&!stats.ghostDrawFrames&&!stats.visibleCouplings&&!stats.contactErrors&&stats.wheelPoses.length>=2;
};
