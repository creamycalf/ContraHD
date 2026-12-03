window.exportEntries048=async()=>{
 verifying=true;paused=true;window.exportEntryTemplates048=true;const entries=[];
 for(let stage=0;stage<8;stage++){
  await begin(stage,true);paused=true;music048.original();
  const template=window.entryTemplate048;if(template.cpu.mem[0x32]>5)throw Error('Entry cache includes a life override: stage '+(stage+1)+' reserves '+template.cpu.mem[0x32]);
  await fetch('/state-entry-'+(stage+1),{method:'POST',body:JSON.stringify(template)});
  entries.push({...entryStats048,nativeReserves:template.cpu.mem[0x32],file:'entry-'+(stage+1)+'.json.gz'});
 }
 window.exportEntryTemplates048=false;return {passed:true,sampleRate:audio.context.sampleRate,entries};
};
