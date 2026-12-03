window.auditCombat=async()=>{
 await pcReady;if(!await hdReady)throw Error(JSON.stringify(gameBootState));verifying=true;paused=true;booting=false;await audio.init();
 const report={cases:[],mutation:0,glErrors:0,frames:0},post=(name,data)=>fetch('/audit-data/'+name,{method:'POST',body:JSON.stringify(data)}),png=(name,data)=>fetch('/audit-image/'+name,{method:'POST',body:data});
 const seeds=['turret7routine3phase0'];
 const patterns=[[]];
 let best=null;
 for(const seed of seeds){const state=await fetch('/tools/fixtures-v007/'+seed+'.json').then(r=>r.json());
  for(let move=0;move<patterns.length;move++){
   createCore();ContraJP.restoreState(nes,structuredClone(state));started=true;actors.reset();releaseKeys();lastLevel=-1;showHD=materials=effects=true;
   const seen=new Set();let gotRepair=false;
   for(let f=0;f<210;f++){
    const buttons=[...(f%8<4?[1]:[]),...patterns[move],...(f%50<2?[0]:[])];for(let b=0;b<8;b++)buttons.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
    nes.frame();frame++;clock=f/60;updateLevel();report.frames++;
    if(f%4)continue;
    const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))report.mutation++;if(renderer.gl.getError())report.glErrors++;
    const repairs=renderer.gunSurfaceStats,key=repairs?.repairs.map(b=>b.id).join('-');
    if(key&&!seen.has(key)){seen.add(key);gotRepair=true;const name=seed+'-'+move+'-'+f,row={name,seed,move,buttons,f,repairs};report.cases.push(row);await post(name,{...row,state:nes.toJSON()});await png(name,screen.toDataURL());await png(name+'-native',raw.toDataURL());}
    if(f%40===0)await sleep(0);
   }
   if(gotRepair){best={seed,move};break;}
  }
 }
 report.best=best;report.passed=report.cases.length>0&&report.mutation===0&&report.glErrors===0;return report;
};
