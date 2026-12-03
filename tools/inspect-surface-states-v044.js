window.runDepthPreviewAudit=async()=>{
 verifying=true;paused=true;booting=false;const result={passed:false,nativeFrames:0,paintMutations:0,cases:[],fullCampaignClear:false,physicalAndroidTested:false};
 for(const [stage,last,points] of [[7,4500,[[10,180],[25,180]]],[8,780,[[170,110],[200,110],[135,198],[170,180]]]]){
  const seed=await fetch('/verification-v035/source/entry-'+stage+'-99.json').then(r=>r.json());const route=await fetch('/verification-v035/source/stage-'+stage+'-route.json').then(r=>r.json());
  createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;lastLevel=-1;frame=0;clock=0;camera={x:0,y:0};updateLevel();releaseKeys();
  for(let f=0;f<=last;f++){for(let b=0;b<8;b++)route.inputs[f].includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);result.nativeFrames++;}
  surface.update(nes);const before=JSON.stringify(nes.toJSON());paint();if(before!==JSON.stringify(nes.toJSON()))result.paintMutations++;await fetch('/capture-inspect-'+stage,{method:'POST',body:screen.toDataURL()});
  const nativeCanvas=document.createElement('canvas');nativeCanvas.width=1024;nativeCanvas.height=960;const nx=nativeCanvas.getContext('2d');nx.imageSmoothingEnabled=false;nx.drawImage(raw,0,0,1024,960);await fetch('/capture-native-'+stage,{method:'POST',body:nativeCanvas.toDataURL()});
  const a=renderer,s=a.worldStages[stage-1],origin=a.wholeStats.origin,hashes=a.stageAtlases[stage-1].hashes;
  const info={stage,origin,points:[]};
  for(const [x,y] of points){const o=(y*256+x)*4,j=y*320+x+32,src=a.sourceAt(s,origin.x+x,origin.y+y,false);const r=src?a.sourceRecords[src.map.recs[src.index]]:null;
   const id=nes.ppu.bgTileContext[j],pal=nes.ppu.bgAttrContext[j],pattern=nes.ppu.ptTile[(nes.ppu.f_bgPatternTable?256:0)+id].pix;info.points.push({x,y,meta:[...a.worldMeta.slice(o,o+4)],id,pal,hash:a.hash(pattern),pattern:[...pattern],record:r?{config:r.config,id:r.id,tiles:r.tiles}:null,initial:src?{id:src.map.ids[src.index],pal:src.map.pals[src.index]}:null});}
  const cats={};for(let i=2;i<a.worldMeta.length;i+=4)cats[a.worldMeta[i]]=(cats[a.worldMeta[i]]||0)+1;info.cats=cats;result.cases.push(info);
 }
 result.passed=!result.paintMutations&&result.cases[0].points.every(p=>p.meta[0]===255&&p.meta[2]===0)&&result.cases[1].points.find(p=>p.x===135).meta[2]===0;
 return result;
};
