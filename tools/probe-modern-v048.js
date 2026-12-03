window.runModernProbe=async()=>{
 verifying=true;paused=true;booting=false;const report={ending:[],timings:{}};
 const seed=await fetch('/tools/stage-8.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,seed);started=true;lastLevel=-1;frame=0;clock=0;updateLevel();releaseKeys();
 // Isolated ending-entry fixture, never a claim of a campaign clear.
 // Enter the ROM's own post-Boss cleanup, rather than jumping over it. This
 // keeps old enemy/OAM arrays from leaking into the ending fixture.
 nes.cpu.mem[0x18]=5;nes.cpu.mem[0x2c]=5;nes.cpu.mem[0x3b]=1;
 let last='';
 for(let n=0;n<6200;n++){
  nes.frame();frame++;clock=frame/60;updateLevel();
  const m=nes.cpu.mem,key=[m[0x18],m[0x19],m[0x30],m[0x2c],m[0x3d],m[0x41],m[0x42],...nes.mmap.toJSON().jpChrBanks].join('/');
  if(n%180===0||key!==last&&n%8===0){
   const row={n,routine:m[0x18],ending:m[0x19],stage:m[0x30],levelRoutine:m[0x2c],chr:nes.mmap.toJSON().jpChrBanks,codes:Array.from(m.slice(0x528,0x538)),positions:Array.from(m.slice(0x538,0x558)),scroll:[m[0xfc],m[0xfd]],memory:Array.from(m.slice(0x40,0x50))};report.ending.push(row);
   if(n%180===0){ctx.drawImage(raw,0,0,1024,960);await fetch('/capture-ending-native-'+n,{method:'POST',body:screen.toDataURL()});await fetch('/state-ending-native-'+n,{method:'POST',body:JSON.stringify(nes.toJSON())});}
  }
  last=key;
 }
 for(const stage of [1,3,7,8]){
  createCore();ContraJP.restoreState(nes,await fetch('/tools/stage-'+stage+'.json').then(r=>r.json()));started=true;frame=0;clock=0;lastLevel=-1;updateLevel();actors.reset();
  const stats={},targets=[[renderer,'buildWholeState'],[renderer,'sourceAt'],[renderer,'draw'],[renderer,'packDetail'],[actors,'hiddenEntities'],[actors,'player'],[particles,'paint']];
  const restore=[];for(const[o,k]of targets){const fn=o[k];o[k]=function(...a){const start=performance.now();try{return fn.apply(this,a)}finally{const s=stats[k]??={ms:0,calls:0};s.ms+=performance.now()-start;s.calls++;}};restore.push(()=>o[k]=fn);}
  const start=performance.now();for(let f=0;f<30;f++){nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);paint();}
  report.timings[stage]={total:performance.now()-start,stats};for(const fn of restore)fn();
 }
 report.passed=true;report.fixture=true;return report;
};
