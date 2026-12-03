window.runDepthPreviewAudit=async()=>{
 verifying=true;paused=true;booting=false;const report={passed:false,paintMutations:0,glErrors:0,cases:[],barrierFixture:false,fixtureNotGameplay:true,fullCampaignClear:false,physicalAndroidTested:false};
 const save=async name=>fetch('/capture-'+name,{method:'POST',body:screen.toDataURL()});
 for(const name of ['1-4500','1-4800','1-4872','1-5100','1-6600','2-3114','2-3473','2-4200','3-96','3-1800','3-5200','5-96','5-780','5-3000','8-780']){
  const state=await fetch('/verification-v045/state-'+name+'.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,state);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=Number(name.split('-')[1]);clock=frame/60;updateLevel();
  // One authentic native frame regenerates raster metadata after restore.
  nes.frame();frame++;clock=frame/60;surface.update(nes);surface.lastKey=frame;actors.advance(nes,camera);
  const before=JSON.stringify(nes.toJSON());paint();await save('after-'+name);
  const row={name,stage:level+1,corrections:structuredClone(renderer.correctionStats),ground:structuredClone(renderer.groundStats),transition:structuredClone(presentation.last),weather:structuredClone(particles.lastWeather)};
  if(level===7){row.jaw=[];for(let y=56;y<136;y+=8)for(let x=160;x<256;x+=8){const src=renderer.sourceAt(renderer.worldStages[7],renderer.wholeStats.origin.x+x,y,false);if(!src)continue;const r=renderer.sourceRecords[src.map.recs[src.index]],j=y*320+x+32,id=nes.ppu.bgTileContext[j],pal=nes.ppu.bgAttrContext[j];row.jaw.push({x,y,r:r?.id,id,pal,initial:src.map.ids[src.index],meta:[...renderer.worldMeta.slice((y*256+x)*4,(y*256+x)*4+4)],hash:renderer.hash(nes.ppu.ptTile[id].pix)});}}
  if(level===2){clock+=.25;paint();await save('water-moving-'+name);clock-=.25;paint();row.waterClockRestores=true;}
  if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;if(renderer.gl.getError())report.glErrors++;report.cases.push(row);
 }
 // Explicit timer UI fixture, NOT a claimed natural pickup/playthrough.
 // Only this isolated copy has B0 set; the running/game source never does.
 const saved=nes.toJSON(),seed=await fetch('/verification-v045/state-5-3000.json').then(r=>r.json());
 createCore();ContraJP.restoreState(nes,seed);started=true;lastLevel=-1;updateLevel();nes.frame();frame=3001;clock=frame/60;surface.update(nes);surface.lastKey=frame;
 const source=nes.toJSON();nes.cpu.mem[0xb0]=120;const before=JSON.stringify(nes.toJSON());paint();await save('barrier-timer-fixture');report.barrierFixture=actors.barrierStats.active&&actors.barrierStats.timer===120;report.barrierPaintReadonly=before===JSON.stringify(nes.toJSON());ContraJP.restoreState(nes,source);
 // Six/seven/eight atmosphere in actual entry snapshots, sampled at native
 // clock phases. These still images are clock fixtures, not recorded play.
 for(const stage of [6,7,8]){
  const entry=await fetch('/verification-v035/source/entry-'+stage+'-99.json').then(r=>r.json());createCore();ContraJP.restoreState(nes,entry);started=true;lastLevel=-1;updateLevel();nes.frame();frame=1;surface.update(nes);surface.lastKey=frame;clock=.17;
  const before=JSON.stringify(nes.toJSON());paint();await save('dread-stage-'+stage);report.cases.push({name:'dread-'+stage,weather:structuredClone(particles.lastWeather)});if(before!==JSON.stringify(nes.toJSON()))report.paintMutations++;
 }
 await window.runCorrectionLayoutFixtures(report);
 report.passed=!report.paintMutations&&!report.glErrors&&report.barrierFixture&&report.barrierPaintReadonly&&report.layouts?.length>0&&report.erasers.every(r=>r.stale===0)&&report.coreVariants.every(r=>r.hdPixels===r.expectedPixels);return report;
};
