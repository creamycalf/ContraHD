window.exportMusic048=async()=>{
 verifying=true;paused=true;window.transitionFastForwardEnabled=false;music048.mode='original';music048.original();const tracks=[];
 for(let stage=0;stage<8;stage++){
  await begin(stage,true);paused=true;const m=nes.cpu.mem;
  const low=Array.from(m.slice(0x20,0x100)),high=Array.from(m.slice(0x300,0x800));
  nes.opts.onAudioSample=()=>{};skipPresentation048=true;
  const events=[],codes=[];let last='';
  for(let f=0;f<4800;f++){
   // Music-generation fixture only: freeze game logic RAM, retaining the
   // original sound engine's own buffers at $0100-$017f and APU progression.
   for(let i=0;i<low.length;i++)m[0x20+i]=low[i];for(let i=0;i<high.length;i++)m[0x300+i]=high[i];
   // Isolate the original score from transient effects during transcription.
   // These edits exist only in this offline generation fixture, never in play.
   m[0x10a]=m[0x10b]=m[0x104]=m[0x105]=0;
   nes.frame();
   const a=nes.papu,notes=[a.square1,a.square2].map(s=>s.isEnabled&&s.lengthCounter&&s.masterVolume&&s.progTimerMax>7?[s.progTimerMax,s.masterVolume]:[0,0]);
   notes.push(a.triangle.sampleCondition?[a.triangle.progTimerMax,15]:[0,0]);
   notes.push([a.noise.progTimerMax,a.noise.isEnabled&&a.noise.lengthCounter?a.noise.masterVolume:0]);
   const key=JSON.stringify(notes);if(key!==last){events.push([f,...notes.flat()]);last=key;}
   if(f%300===0)codes.push({f,slots:Array.from(m.slice(0x100,0x17f))});
  }
  skipPresentation048=false;
  const track={stage:stage+1,sourceEntryNativeFrame:entryStats048.nativeFrames,frames:4800,hz:60,events,diagnostic:codes,source:'original Japan ROM APU pitch/gate/envelope, isolated music-generation fixture; not gameplay replay'};
  tracks.push({stage:stage+1,events:events.length});await fetch('/state-music-'+(stage+1),{method:'POST',body:JSON.stringify(track)});
 }
 return {passed:true,tracks};
};
