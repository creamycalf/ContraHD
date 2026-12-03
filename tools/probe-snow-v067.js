window.runSnowProbe067=async()=>{
 verifying=true;await pcReady;await campaignReady059;if(!await hdReady)throw Error('HD');await campaign059.start(4,'campaign','blue');campaign059.active=false;paused=true;ContraJP.restoreState(nes,await fetch('/verification-v035/source/stage-5-frame-3415.json').then(r=>r.json()));started=true;lastLevel=4;level=4;camera={x:nes.cpu.mem[100]*256+nes.cpu.mem[101],y:0};lastX=nes.cpu.mem[0xfd];lastY=nes.cpu.mem[0xfc];
 const report={passed:true,layouts:[],snapshots:[],fullCampaignClear:false},send=(path,data)=>fetch(path,{method:'POST',body:JSON.stringify(data)}),capture=(name,c)=>fetch('/capture-'+name,{method:'POST',body:c.toDataURL()});
 let max=0,last=-999,tankFrames=0;
 for(let f=0;f<9000;f++){
  nes.buttonDown(1,pad.BUTTON_RIGHT);nes.buttonDown(1,pad.BUTTON_B);const mm=nes.cpu.mem,px=mm[0x334],fy=mm[0x31a]+16,grounded=!(mm[0xa0]&1)&&!(mm[0xa4]&1),ahead=surface.codeAt(mm,Math.min(255,px+14),fy+1),high=surface.codeAt(mm,Math.min(255,px+14),fy-12);if(grounded&&(ahead!==1&&ahead!==3||high===1||high===3))nes.buttonDown(1,pad.BUTTON_A);else nes.buttonUp(1,pad.BUTTON_A);nes.frame();frame++;clock=frame/60;updateLevel();max=Math.max(max,camera.x);
  const m=nes.cpu.mem,tanks=Array.from({length:16},(_,slot)=>slot).filter(i=>m[0x528+i]===18&&m[0x4b8+i]>0),pipes=Array.from({length:16},(_,slot)=>slot).filter(i=>m[0x528+i]===19&&m[0x4b8+i]>0);
  if(camera.x>=1800&&(camera.x-last>128||tanks.length&&tankFrames++%16===0)){
   surface.lastKey=null;paint();last=camera.x;const row={f,camera:{...camera},ramPage:m[0x64],scroll:m[0x65],tank:renderer.liveTruck066,tanks:tanks.map(i=>({slot:i,x:m[0x33e+i],wrap:m[0x4d8+i],y:m[0x324+i],routine:m[0x4b8+i],aim:m[0x5b8+i]})),pipes:pipes.map(i=>({slot:i,x:m[0x33e+i],y:m[0x324+i],code:m[0x30a+i]})),actors:actors.lastDraw};report.snapshots.push(row);await capture('play-'+f,screen);await capture('raw-'+f,raw);await send('/state-play-'+f,nes.toJSON());await send('/progress',{f,max,tanks,row});
   if(report.snapshots.length>40)break;
  }
  if(f%600===0)await send('/progress',{f,max,x:camera.x,lives:m[0x32]+1,routine:m[0x2c]});
 }
 report.maxCamera=max;return report;
};
