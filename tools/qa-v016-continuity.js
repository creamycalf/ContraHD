window.runContinuityVerification=async()=>{
 await pcReady;verifying=true;paused=true;booting=false;await audio.init();const report={version:'0.16.0',checks:[],frames:0,fixtures:[],fixedIds:[],nativeMismatch:0},observed=new Set();const check=(name,passed,details)=>report.checks.push({name,passed:!!passed,details});let native,source;
 async function restore(file){createCore();const s=await fetch('/'+file).then(r=>r.json());ContraJP.restoreState(nes,s);native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:b=>source=b.slice()});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(s));started=true;actors.reset();releaseKeys();for(let b=0;b<8;b++)native.buttonUp(1,b);lastLevel=-1;camera={x:0,y:0};updateLevel();frame=0;clock=0;showHD=materials=effects=true;}
 const manifest=await fetch('/tools/fixtures-v007/manifest.json').then(r=>r.json()),names=manifest.records.filter(r=>r.name.startsWith('turret')).map(r=>r.name);
 for(const name of names){await restore('tools/fixtures-v007/'+name+'.json');const row={name,frames:0,protectedMechanismPixels:0,invalidMechanismPixels:0,ids:[]};
  for(let f=0;f<60;f++){
   native.frame();clock=f/60;tick();row.frames++;report.frames++;if(!nes.cpu.mem.slice(0,2048).every((v,i)=>v===native.cpu.mem[i])||!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===native.cpu[k])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))report.nativeMismatch++;
   for(const b of renderer.blocksDrawn){if(!renderer.fixedGunIds.has(b.id)||[0x4f,0x50,0x51,0x52].includes(b.id))continue;observed.add(b.id);if(!row.ids.includes(b.id))row.ids.push(b.id);for(let y=b.y;y<Math.min(240,b.y+32);y++)for(let x=Math.max(0,b.x);x<Math.min(256,b.x+32);x++){const i=(y*256+x)*4;if(renderer.meta[i]!==b.slot+1||renderer.meta[i+3]>=8)continue;row.protectedMechanismPixels++;if(renderer.semantic[i]&&renderer.semantic[i]!==5)row.invalidMechanismPixels++;}}
   if(f===0)await v015Capture(name,screen.toDataURL());if(f%30===0)await sleep(0);
  }
  report.fixtures.push(row);check(name+'-mechanism-not-terrain',row.protectedMechanismPixels>0&&!row.invalidMechanismPixels,row);
 }
 check('fixed-fixtures-native-cpu-ram-oam-parity',!report.nativeMismatch,report.nativeMismatch);
 await restore('verification-v013/source/replay-4800.json');native.frame();tick();report.frames++;await v015Capture('boss-fixed-guns',screen.toDataURL());
 await restore('tools/fixtures-v006/run.json');native.frame();tick();report.frames++;effects=false;paint();const c=document.createElement('canvas');c.width=1024;c.height=960;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(renderer.captureBase(),0,0);const base=cx.getImageData(0,0,1024,960).data,rendered=ctx.getImageData(0,0,1024,960).data;let outside=0,mechanism=0;
 // Compare the renderer output, before HD actors/HUD, against the unchanged base.
 cx.drawImage(renderer.continuousCanvas,0,0);const final=cx.getImageData(0,0,1024,960).data;for(let y=8;y<232;y++)for(let x=8;x<248;x++){if(renderer.semantic[(y*256+x)*4])continue;for(let v=0;v<4;v++)for(let u=0;u<4;u++){const i=((y*4+v)*1024+x*4+u)*4;if(base[i]!==final[i]||base[i+1]!==final[i+1]||base[i+2]!==final[i+2])outside++;}}
 check('unmodified-pixels-outside-native-material-regions',!outside,outside);
 const gl=renderer.continuousGL,old=cx.getImageData(0,0,1024,960).data.slice(),red=document.createElement('canvas');red.width=1024;red.height=960;const rc=red.getContext('2d');rc.fillStyle='#ff0000';rc.fillRect(0,0,1024,960);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,renderer.continuousTextures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,red);gl.drawArrays(gl.TRIANGLES,0,6);cx.drawImage(renderer.continuousCanvas,0,0);const changed=cx.getImageData(0,0,1024,960).data;let samples=0,leak=0;for(let y=8;y<232;y++)for(let x=8;x<248;x++){const s=(y*256+x)*4;if(renderer.semantic[s]!==1||renderer.semantic[s+2])continue;const i=((y*4+2)*1024+x*4+2)*4;samples++;if(old[i]!==changed[i]||old[i+1]!==changed[i+1]||old[i+2]!==changed[i+2])leak++;}
 check('legacy-block-colour-cannot-leak-into-rock-interior',samples>100&&!leak,{samples,leak});paint();await v015Capture('opening-continuous',screen.toDataURL());
 const before=[...nes.cpu.mem.slice(0,2048)],start=performance.now();for(let f=0;f<60;f++)paint();report.paintMs=(performance.now()-start)/60;check('new-renderer-read-only',before.every((v,i)=>v===nes.cpu.mem[i]));check('new-renderer-webgl-clean',renderer.gl.getError()===0&&renderer.continuousGL.getError()===0);check('new-fixed-gun-recipes-installed',renderer.fixedGunSlots.size>=23,renderer.fixedGunSlots.size);
 // Standalone tick timing is separate from the paired-core acceptance frame count.
 const timings=[];for(let f=0;f<180;f++){nes.buttonDown(1,pad.BUTTON_RIGHT);f%8<3?nes.buttonDown(1,pad.BUTTON_B):nes.buttonUp(1,pad.BUTTON_B);const t=performance.now();clock=f/60;tick();timings.push(performance.now()-t);if(f%30===0)await sleep(0);}releaseKeys();report.standaloneTick={frames:timings.length,meanMs:timings.reduce((a,b)=>a+b,0)/timings.length,p95Ms:[...timings].sort((a,b)=>a-b)[Math.floor(timings.length*.95)],includesCPUAndRendering:true,includesNativeOracle:false};
 // Compare the material finish at identical native states, including the
 // complete fortress, a river/wall-gun scene and the original closing gate.
 report.finish=[];
 for(const [name,file,advance=0,expected=true]of [['boss','verification-v013/source/replay-4800.json'],['river-wall','tools/fixtures-v006/turret.json'],['boss-advanced','verification-v013/source/replay-4800.json',230],['cinematic-bypass','verification-v013/source/replay-5331.json',0,false]]){
  await restore(file);
  if(advance){const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json());for(let f=0;f<advance;f++){const buttons=new Set(route.inputs[4801+f]);for(let b=0;b<8;b++)for(const n of [nes,native])buttons.has(b)?n.buttonDown(1,b):n.buttonUp(1,b);native.frame();tick();report.frames++;if(!nes.cpu.mem.slice(0,2048).every((v,i)=>v===native.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))report.nativeMismatch++;if(f%60===0)await sleep(0);}}
  native.frame();tick();report.frames++;effects=false;renderer.metalFinish=false;paint();
  const plain=ctx.getImageData(0,0,1024,960).data.slice();
  renderer.metalFinish=true;paint();const glossy=ctx.getImageData(0,0,1024,960).data,active=gameplayPresentationActive();let changed=0,spill=0,metal=0;
  for(let y=0;y<960;y++)for(let x=0;x<1024;x++){const i=(y*1024+x)*4,s=(Math.floor(y/4)*256+Math.floor(x/4))*4,mechanical=active&&renderer.semantic[s]===5;if(mechanical)metal++;if(plain[i]!==glossy[i]||plain[i+1]!==glossy[i+1]||plain[i+2]!==glossy[i+2]){changed++;if(!mechanical)spill++;}}
  const row={name,metalPixels:metal,changedPixels:changed,spillPixels:spill,nativeRoutine:nes.cpu.mem[0x2c]};report.finish.push(row);check(name+'-finish-scope',expected?metal>0&&changed>100&&!spill:!changed&&!spill,row);
  const before=screen.toDataURL();clock+=123;paint();check(name+'-metal-no-independent-animation-clock',screen.toDataURL()===before);
  await v015Capture('finish-'+name,screen.toDataURL());
 }
 check('finish-snapshots-native-parity',!report.nativeMismatch&&nes.cpu.mem.slice(0,2048).every((v,i)=>v===native.cpu.mem[i])&&nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]));
 report.fixedIds=[...observed].sort((a,b)=>a-b);report.passed=report.checks.every(c=>c.passed);return report;
};
