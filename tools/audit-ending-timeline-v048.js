window.auditEndingTimeline048=async()=>{
 verifying=true;paused=true;await audio.init();music048.mode='original';music048.original();ending048.load();await ending048.pending;
 createCore();ContraJP.restoreState(nes,await fetch('/verification-v048/state-ending-native-0.json').then(r=>r.json()));nes.opts.onAudioSample=()=>{};started=true;lastLevel=-1;frame=0;clock=0;releaseKeys();
 const report={passed:false,fixture:true,fullCampaignClear:false,phases:[],mutations:0};let last='';
 skipPresentation048=true;
 try{for(let n=0;n<18000;n++){
  nes.frame();frame++;clock=frame/60;const m=nes.cpu.mem,key=m[0x18]+'/'+m[0x19];
  if(key!==last){
   skipPresentation048=false;if(lastFrameBuffer)onFrame(lastFrameBuffer);updateLevel();const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.mutations++;
   report.phases.push({n,routine:m[0x18],phase:m[0x19],stage:m[0x30],creditLine:m[0x42],presentation:ending048.last});await fetch('/capture-ending-timeline-'+n,{method:'POST',body:screen.toDataURL()});skipPresentation048=true;last=key;
  }
  if(m[0x18]!==6&&n>10){report.returnedNative=true;report.finalRoutine=m[0x18];break;}
 }}finally{skipPresentation048=false;}
 report.passed=ending048.ready&&report.phases.some(p=>p.phase===5)&&!report.mutations;return report;
};
