window.auditPresentation063=async()=>{
 verifying=true;await pcReady;await campaignReady059;const hd=await hdReady;
 if(!hd)throw Error('HD preparation failed');await audio.init();await musicPreferenceReady055;await music048.get('failure');
 const c=campaign059,report={passed:false,fixture:true,fullCampaignClear:false,rawFallbacks:0,paintMutations:0,nativeMismatches:0,glErrors:0,deaths:[],ending:[],routes:[]};
 const capture=async name=>fetch('/capture-'+name,{method:'POST',body:screen.toDataURL()});
 let rawDraws=0;const draw=ctx.drawImage.bind(ctx);ctx.drawImage=function(image,...args){if(image===raw)rawDraws++;return draw(image,...args);};
 function nativeDeath(){const cpu=nes.cpu,ret=cpu.REG_PC,sp=cpu.REG_SP,a=cpu.REG_ACC,x=cpu.REG_X,y=cpu.REG_Y,status=cpu.getStatus();cpu.mem[0x10]=0;cpu.push(ret>>8);cpu.push(ret&255);cpu.REG_PC=0xd930-1;
  for(let i=0;i<10000;i++){cpu.emulate();if(cpu.REG_PC===ret&&cpu.REG_SP===sp){cpu.REG_ACC=a;cpu.REG_X=x;cpu.REG_Y=y;cpu.setStatus(status);return;}}throw Error('Native death fixture did not return');}
 const readonlyPaint=()=>{const state=JSON.stringify(nes.toJSON()),rawBefore=rawDraws;paint();if(state!==JSON.stringify(nes.toJSON()))report.paintMutations++;report.rawFallbacks+=rawDraws-rawBefore;if(renderer.gl.getError())report.glErrors++;};
 for(const mode of ['campaign','challenge'])for(let stage=0;stage<8;stage++){
  await c.start(stage,mode,stage%2?'red':'blue');paused=true;readonlyPaint();
  for(let i=0;i<3;i++)nativeDeath();
  const seed=structuredClone(nes.toJSON()),native=new jsnes.NES({emulateSound:true,sampleRate:48000,onFrame(){},onAudioSample(){}});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,seed);
  const row={mode,stage:stage+1,frames:0,held:0,baselineRaw:0,phases:[]};let last='';
  for(let f=0;f<1200&&!c.failed;f++){
   nes.frame();native.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);row.frames++;
   const key=[nes.cpu.mem[0x18],nes.cpu.mem[0x2c],nes.mmap.toJSON().jpChrBanks[0],nes.cpu.mem[0x38]].join('/');if(key!==last){row.phases.push({f,key});last=key;}
   if(!gameplayPresentationActive()&&!row.baselineRaw){window.hdTransitionGuard063=false;const n=rawDraws;paint();row.baselineRaw=rawDraws-n;await capture(`death-${mode}-${stage+1}-before`);window.hdTransitionGuard063=true;readonlyPaint();await capture(`death-${mode}-${stage+1}-after`);}
   else readonlyPaint();
   if(presentationFlowStats063.branch==='intermission'&&presentationFlowStats063.held)row.held++;
   if(f%25===0&&!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i])||f%25===0&&!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))report.nativeMismatches++;
   await Promise.resolve();
  }
  row.failureShown=c.failed&&!$('failure-menu').hidden;row.failureMusic=music048.playingKey==='failure';
  if(stage===0&&mode==='campaign')await fetch('/window-capture',{method:'POST',body:'failure'});
  await c.resume();paused=true;readonlyPaint();row.restartTarget=nes.cpu.mem[0x30]+1;row.restartLives=nes.cpu.mem[0x32]+1;
  await c.persist(true);const saveFrame=frame;await c.resume();paused=true;readonlyPaint();row.resumePassed=frame===saveFrame+1;
  row.passed=row.failureShown&&row.failureMusic&&row.restartLives===3&&row.restartTarget===(mode==='challenge'?1:stage+1)&&row.resumePassed;
  report.deaths.push(row);await fetch('/progress',{method:'POST',body:JSON.stringify({mode,stage:stage+1,held:row.held,passed:row.passed})});
 }
 // Native recorded ending phases, including direct entry with no cached frame.
 c.active=false;ending048.previousFrameCore=null;
 for(const f of [0,180,720,1440,1800,3600,5760]){
  createCore();ContraJP.restoreState(nes,await fetch('/verification-v048/state-ending-native-'+f+'.json').then(r=>r.json()));started=true;booting=false;paused=true;lastLevel=-1;updateLevel();onFrame(lastFrameBuffer);readonlyPaint();await capture('ending-'+f);
  report.ending.push({f,ready:ending048.ready,branch:presentationFlowStats063.branch,phase:nes.cpu.mem[0x19],presentation:ending048.last});
 }
 // Preserve the explicit user-selected original display setting.
 showHD=false;materials=false;const before=rawDraws;paint();report.explicitOriginalWorks=rawDraws>before;showHD=true;materials=true;
 report.noCompatibilityEntry=!$('boot-compatible')&&!document.querySelector('[onclick*=compatible]');
 report.passed=report.noCompatibilityEntry&&report.explicitOriginalWorks&&!report.rawFallbacks&&!report.paintMutations&&!report.nativeMismatches&&!report.glErrors&&report.deaths.every(r=>r.passed)&&report.deaths.some(r=>r.baselineRaw>0&&r.held>0)&&report.ending.every(r=>r.branch==='ending');
 ctx.drawImage=draw;return report;
};
