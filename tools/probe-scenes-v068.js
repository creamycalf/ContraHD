window.auditScenes068=async()=>{
 const report={passed:true,layouts:[],nativeMismatch:0,probes:[]};verifying=true;paused=true;await audio.init();
 for(const name of ['waterfall-0','waterfall-326','waterfall-590','waterfall-1010','waterfall-1434']){
  createCore();ContraJP.restoreState(nes,await fetch('/verification-v018/source/'+name+'.json').then(r=>r.json()));started=true;booting=false;lastLevel=-1;actors.reset();nes.frame();updateLevel();surface.lastKey=null;paint();
  const s=renderer.worldStages[2],o=renderer.wholeStats.origin,values=[];for(let shift=-32;shift<=32;shift+=8){let hit=0,total=0;for(let y=32;y<216;y+=8)for(let x=8;x<248;x+=8){const src=renderer.sourceAt(s,x,o.y+y+shift,false);if(!src)continue;const expected=src.map.ids[src.index],actual=nes.ppu.bgTileContext[y*320+x+32];total++;if(expected===actual)hit++;}values.push({shift,hit,total});}
  report.probes.push({name,origin:o,registers:{screen:nes.cpu.mem[100],offset:nes.cpu.mem[101],scrollY:nes.cpu.mem[252],playerY:nes.cpu.mem[794]},best:values.sort((a,b)=>b.hit-a.hit),nativeTops:[0,32,64,112,160,208,240].map(x=>({x,top:surface.tops[x]}))});await fetch('/capture-probe-'+name,{method:'POST',body:screen.toDataURL()});
 }
 return report;
};
