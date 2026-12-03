/* Authentic checkpoints and controller input only. No game RAM writes. */
window.runHangarVerification=async()=>{
 await pcReady;verifying=true;paused=true;booting=false;await audio.init();
 const route=await fetch('/verification-v019/source/route.json').then(r=>r.json()),report={kind:'hangar-native-claw-presentation',frames:0,ramMismatch:0,cpuMismatch:0,oamMismatch:0,nametableMismatch:0,paintMutations:0,glErrors:0,missingHDCells:0,maskMismatch:0,clawFrames:0,paintFrames:0,meanTickMs:0,cases:[],geometryAccepted:false,stageClear:false,uncovered:['proximity-trigger length code 3','rising and destructible spiked walls','full stage route']};
 for(const test of [{name:'authentic-route',file:'tools/stage-7.json',inputs:route.inputs},{name:'stationary-short-cycle',file:'verification-v019/source/run-300.json',inputs:Array.from({length:256},()=>[])},{name:'stationary-long-cycle',file:'verification-v019/source/run-990.json',inputs:Array.from({length:256},()=>[])},...Array.from({length:7},(_,i)=>i<6?i+1:8).map(stage=>({name:'regression-stage-'+stage,file:'tools/stage-'+stage+'.json',inputs:Array.from({length:12},()=>[])}))]){
  createCore();const state=await fetch('/'+test.file).then(r=>r.json());ContraJP.restoreState(nes,state);const native=new jsnes.NES({emulateSound:true,sampleRate:audio.context.sampleRate,onFrame:()=>{}});ContraJP.loadJapan(native,rom);ContraJP.restoreState(native,structuredClone(state));actors.reset();started=true;lastLevel=-1;updateLevel();releaseKeys();showHD=materials=effects=true;frame=0;
  const row={name:test.name,frames:0,attributes:[],routines:[],minY:255,maxY:0,screenPositions:[],clawFrames:0};
  for(let f=0;f<test.inputs.length;f++){
   for(let b=0;b<8;b++)for(const core of [nes,native])test.inputs[f].includes(b)?core.buttonDown(1,b):core.buttonUp(1,b);
   native.frame();clock=f/60;const start=performance.now();nes.frame();frame++;updateLevel();actors.advance(nes,camera);const painted=f%4===0||f===test.inputs.length-1;if(painted){paint();report.paintFrames++;}report.meanTickMs+=performance.now()-start;report.frames++;row.frames++;
   if(!nes.cpu.mem.every((v,i)=>v===native.cpu.mem[i]))report.ramMismatch++;
   if(!native.cpu.constructor.JSON_PROPERTIES.filter(k=>k!=='mem').every(k=>nes.cpu[k]===native.cpu[k]))report.cpuMismatch++;
   if(!nes.ppu.spriteMem.every((v,i)=>v===native.ppu.spriteMem[i]))report.oamMismatch++;
   if(!nes.ppu.vramMem.every((v,i)=>v===native.ppu.vramMem[i]))report.nametableMismatch++;
   if(renderer.gl.getError())report.glErrors++;
   if(painted&&nes.cpu.mem[0x30]===6&&gameplayPresentationActive()){
    report.missingHDCells+=renderer.hangarStats?.missingCells||0;
    if(renderer.hangarStats?.liveCells){report.clawFrames++;row.clawFrames++;}
    const p=nes.ppu,hidden=p.hdEntitySet(),hud=p.hdSpriteIndices();
    for(let y=16;y<240;y+=8)for(let x=0;x<256;x+=8){const j=y*320+x+32,id=p.bgTileContext[j],pal=p.bgAttrContext[j],i=y*256+x,owner=p.pixrendered[i]&255;if(pal!==0||![206,207,222,223,238,239].includes(id)||owner<65&&!hidden.has(p.entityOwners?.[owner])&&!hud.has(owner))continue;if(renderer.worldMeta[i*4]!==255||renderer.worldMeta[i*4+2]!==3)report.maskMismatch++;}
    for(let i=0;i<16;i++)if(nes.cpu.mem[0x528+i]===16&&nes.cpu.mem[0x4b8+i]>1){const attr=nes.cpu.mem[0x5a8+i],routine=nes.cpu.mem[0x4b8+i],y=nes.cpu.mem[0x324+i];if(!row.attributes.includes(attr))row.attributes.push(attr);if(!row.routines.includes(routine))row.routines.push(routine);row.minY=Math.min(row.minY,y);row.maxY=Math.max(row.maxY,y);}
    if(!row.screenPositions.includes(nes.cpu.mem[0x64]))row.screenPositions.push(nes.cpu.mem[0x64]);
   }
   if(f%120===0){console.log('HANGAR_PROGRESS '+JSON.stringify({test:test.name,frame:f,total:report.frames,paintFrames:report.paintFrames,errors:[report.ramMismatch,report.cpuMismatch,report.oamMismatch,report.maskMismatch,report.missingHDCells]}));const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;await sleep(0);}
  }
  report.cases.push(row);
 }
 report.meanTickMs/=report.frames;report.passed=['ramMismatch','cpuMismatch','oamMismatch','nametableMismatch','paintMutations','glErrors','missingHDCells','maskMismatch'].every(k=>report[k]===0)&&report.clawFrames>0;return report;
};
