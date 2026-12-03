window.runRockRenderAudit=async()=>{
 verifying=true;paused=true;booting=false;
 const report={passed:false,nativeInputsOnly:true,cases:[],mismatches:0,paintMutations:0,glErrors:0};
 for(const file of['verification-v046/rock-isolated-contact-route.json','verification-v034/source/rock-hit-route.json']){
  const route=await fetch('/'+file).then(r=>r.json()),seed=await fetch('/'+route.seed).then(r=>r.json());
  createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;updateLevel();releaseKeys();
  const raw=new jsnes.NES({emulateSound:false});ContraJP.loadJapan(raw,rom);ContraJP.restoreState(raw,structuredClone(seed));const row={route:file,hpChanges:[],death:false};let hp=nes.cpu.mem[0x578+13];
  for(let f=0;f<route.inputs.length;f++){
   for(const n of[nes,raw]){for(let b=0;b<8;b++)route.inputs[f].includes(b)?n.buttonDown(1,b):n.buttonUp(1,b);n.frame();}
   frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);
   if(!nes.cpu.mem.every((v,i)=>v===raw.cpu.mem[i])||!nes.ppu.spriteMem.every((v,i)=>v===raw.ppu.spriteMem[i])||!nes.ppu.vramMem.every((v,i)=>v===raw.ppu.vramMem[i]))report.mismatches++;
   const m=nes.cpu.mem;if(m[0x528+13]===19&&m[0x578+13]<hp)row.hpChanges.push({f,from:hp,to:m[0x578+13]});hp=m[0x578+13];
   if(file.includes('isolated')&&m[0x90]===2)row.death=true;
   if(f===route.inputs.length-1||f===40||row.hpChanges.at(-1)?.f===f){surface.update(nes);surface.lastKey=frame;const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError())report.glErrors++;await fetch('/capture-rock-'+(file.includes('isolated')?'contact':'hit')+'-'+f,{method:'POST',body:screen.toDataURL()});}
  }
  report.cases.push(row);
 }
 report.passed=!report.mismatches&&!report.paintMutations&&!report.glErrors&&report.cases[0].death&&report.cases[1].hpChanges.some(r=>r.to<r.from);return report;
};
