window.runRenderBenchmark048=async(mode)=>{
 verifying=true;paused=true;if(typeof music048!=='undefined'){music048.mode='original';music048.original();}
 const rows=[];const sorted=a=>[...a].sort((a,b)=>a-b);
 for(const stage of [1,3,5,6,7,8]){
  createCore();ContraJP.restoreState(nes,await fetch('/tools/stage-'+stage+'.json').then(r=>r.json()));started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;actors.reset();updateLevel();releaseKeys();
  const times=[];
  for(let f=0;f<42;f++){
   for(let b=0;b<8;b++)[7,...(f%8<3?[1]:[])].includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
   const start=performance.now();nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);paint();renderer.gl.finish();if(f>=12)times.push(performance.now()-start);
  }
  const a=sorted(times);rows.push({stage,samples:times.length,median:a[Math.floor(a.length/2)],mean:times.reduce((x,y)=>x+y,0)/times.length,p90:a[Math.floor(a.length*.9)],times});
  await fetch('/capture-performance-'+stage+'-'+(mode==='render-baseline'?'before':'after'),{method:'POST',body:screen.toDataURL()});
 }
 return {passed:true,method:'Same native stage seeds and 42 input frames, last 30 timed, native emulation + HD paint + gl.finish. No timer instrumentation in inner loops.',rows};
};
