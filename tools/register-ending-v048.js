window.registerEnding048=async()=>{
 verifying=true;paused=true;const report={anchors:[],states:[]};
 for(const n of [360,720,1080,1260,1440,2160]){
  createCore();ContraJP.restoreState(nes,await fetch('/verification-v048/state-ending-native-'+n+'.json').then(r=>r.json()));nes.frame();
  const p=nes.ppu,entities=[];
  for(let i=0;i<30;i++){const e=ContraJP.getEntity(p,i);if(e)entities.push({id:i,x:e.x,y:e.y,w:e.w,h:e.h,parts:e.parts.length});}
  const state={n,entities,bank:p.f_bgPatternTable,chr:nes.mmap.toJSON().jpChrBanks,tiles:[]};
  for(let y=0;y<240;y+=8)for(let x=0;x<256;x+=8){const j=y*320+x+32,id=p.bgTileContext[j],pal=p.bgAttrContext[j],hash=renderer.hash(p.ptTile[(p.f_bgPatternTable?256:0)+id].pix);state.tiles.push({x,y,id,pal,hash});}
  report.states.push(state);
  if(n===360){
   for(const t of state.tiles){
    if(t.x<32||t.x>216||t.y<104||t.y>144)continue;
    if(state.tiles.filter(q=>q.id===t.id&&q.pal===t.pal&&q.hash===t.hash).length!==1)continue;
    report.anchors.push({...t,offsetX:t.x-20,offsetY:t.y-96});
   }
  }
 }
 report.passed=report.anchors.length>=3;return report;
};
