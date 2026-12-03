window.runPresentationVerification=async()=>{
 await pcReady;verifying=true;paused=true;booting=false;await audio.init();
 const report={version:'0.14.0',checks:[],frames:0,unknownPortraits:[],phases:[],glyphCounts:[],hud:[],nativeMismatch:0},phases=new Set(),glyphs=new Set();
 const check=(name,passed,details)=>report.checks.push({name,passed:!!passed,details});let native,source;
 async function restore(file){createCore();const state=await fetch('/'+file).then(r=>r.json());ContraJP.restoreState(nes,state);native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:b=>source=b.slice()});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(state));started=true;actors.reset();releaseKeys();for(let b=0;b<8;b++)native.buttonUp(1,b);lastLevel=-1;camera={x:0,y:0};updateLevel();showHD=materials=effects=true;frame=0;clock=0;}
 function advance(){native.frame();tick();report.frames++;if(!nes.cpu.mem.slice(0,2048).every((v,i)=>v===native.cpu.mem[i])||!['REG_PC','REG_ACC','REG_X','REG_Y','REG_SP'].every(k=>nes.cpu[k]===native.cpu[k])||!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))report.nativeMismatch++;}
 await restore('verification-v013/source/replay-5331.json');
 const captures=new Set([5400,5460,5493,5501,5505,5539,5651,5731,5827,5938,5946,5954,6000,6034]);
 for(let f=5332;f<=6034;f++){
  clock=f/60;advance();const last=presentation.last;
  if(presentation.cinematicActive(nes)){
   if(last.unknownPortrait)report.unknownPortraits.push(f);
   if(last.portrait)phases.add(last.portrait.phase);glyphs.add(last.textGlyphs);
   if(captures.has(f)){await v014Capture('clear-'+f,screen.toDataURL());const before=[...nes.cpu.mem.slice(0,2048)];const image=ctx.getImageData(0,0,1024,960).data.slice();clock+=7;paint();const after=ctx.getImageData(0,0,1024,960).data;check('cinematic-no-independent-clock-'+f,image.every((v,i)=>v===after[i]));check('cinematic-paint-read-only-'+f,before.every((v,i)=>v===nes.cpu.mem[i]));}
  }
  if(f%90===0)await sleep(0);
 }
 check('cinematic-native-cpu-ram-oam-parity',report.nativeMismatch===0,report.nativeMismatch);check('all-native-portrait-states-covered',report.unknownPortraits.length===0,report.unknownPortraits);check('all-five-native-radio-states-observed',phases.size===5,[...phases]);check('all-source-glyphs-observed',glyphs.has(presentation.glyphs.length),{expected:presentation.glyphs.length,observed:[...glyphs]});check('source-stage2-transition-retained',nes.cpu.mem[0x30]===1,nes.cpu.mem[0x30]);
 for(const file of ['tools/fixtures-v006/run.json','tools/fixtures-v006/water.json','verification-v013/source/replay-4800.json']){
  await restore(file);advance();const indices=presentation.hiddenIndices(nes),count=indices.size,mem=nes.cpu.mem.slice(0,2048);report.hud.push({file,count,parts:presentation.hudParts(nes)});check('hud-original-count-'+file,presentation.last.hud===count,{native:count,hd:presentation.last.hud});check('hud-paint-read-only-'+file,mem.every((v,i)=>v===nes.cpu.mem[i]));if(file.includes('/run.'))await v014Capture('opening-hud',screen.toDataURL());
  // A restored genuine pause input must affect both cores identically.
  for(let f=0;f<15;f++){for(const n of [nes,native])f<2?n.buttonDown(1,pad.BUTTON_START):n.buttonUp(1,pad.BUTTON_START);advance();}
 }
 check('hud-and-pause-native-parity',report.nativeMismatch===0,report.nativeMismatch);check('hud-icons-present-in-opening',report.hud[0].count>0,report.hud[0].count);check('webgl-clean',renderer.gl.getError()===0);
 const saved=nes.toJSON(),ram=nes.cpu.mem.slice(0,2048);tick();ContraJP.restoreState(nes,saved);check('presentation-save-restore-ram',ram.every((v,i)=>v===nes.cpu.mem[i]));
 report.phases=[...phases];report.glyphCounts=[...glyphs].sort((a,b)=>a-b);report.passed=report.checks.every(c=>c.passed);return report;
};
