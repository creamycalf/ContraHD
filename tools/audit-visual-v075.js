window.auditVisual075=async()=>{
 const report={rows:[],paintWrites:0,glErrors:0};
 for(const stage of [5,6,7]){
  const route=await fetch('/video/eight-speedrun-v074/source/clear'+stage+'.json').then(r=>r.json()),seed=await fetch('/video/eight-speedrun-v074/source/clear'+stage+'-seed.json').then(r=>r.json());
  createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;booting=false;paused=true;compatibleSession=false;campaign059.active=false;camera={x:0,y:0};lastLevel=-1;frame=0;clock=0;updateLevel();let lastPose='';
  const selected=stage===5?[6100,6200,6350,6500,6700,6860]:stage===6?[4300,4350,4400,4450,4500]:[1400,1800,2200,2800,3200,3800,4200,4700];
  for(let f=0;f<route.inputs.length;f++){
   const h=route.inputs[f];for(let b=0;b<8;b++)h.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);
   if((stage===5&&f>=6000&&f<=6900&&f%16===0)||(stage===6&&f>=4240&&f<=4510&&f%8===0)||(stage===7&&f>=1000&&f<4800&&f%60===0)||selected.includes(f)){
    surface.lastKey=null;const before=JSON.stringify(nes.toJSON());paused=false;paint();paused=true;if(before!==JSON.stringify(nes.toJSON()))report.paintWrites++;if(renderer.gl.getError())report.glErrors++;
    const m=nes.cpu.mem,slots=Array.from({length:16},(_,i)=>({i,t:m[0x528+i],r:m[0x4b8+i],hp:m[0x578+i],x:m[0x33e+i],y:m[0x324+i]})).filter(e=>e.r);
    const row={stage,f,screen:m[0x64],origin:renderer.getOrigin(renderer.worldStages[stage-1],nes.ppu),camera:{...camera},stats:structuredClone(renderer.stateStats066),slots,actor:actors.lastDraw,mechanical:actors.mechanicalMaterial071};
    report.rows.push(row);
    if(selected.includes(f)){await fetch('/capture-s'+stage+'-f'+f,{method:'POST',body:screen.toDataURL()});const c=document.createElement('canvas');c.width=256;c.height=240;const x=c.getContext('2d'),im=x.createImageData(256,240),words=new Uint32Array(im.data.buffer);for(let i=0;i<words.length;i++)words[i]=nes.ppu.buffer[i]|0xff000000;x.putImageData(im,0,0);await fetch('/capture-native-s'+stage+'-f'+f,{method:'POST',body:c.toDataURL()});}
   }
   if(f%1200===0)await fetch('/progress',{method:'POST',body:JSON.stringify({stage,f})});
  }
  report['cpuMatched'+stage]=nes.cpu.mem.every((v,i)=>v===route.state.cpu.mem[i]);
 }
 return report;
};
