window.runDepthPreviewAudit=async(mode)=>{
 verifying=true;paused=true;booting=false;
 const previous=new DepthPreviewRenderer();await previous.init();
 const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json()),seed=await fetch('/tools/stage-1.json').then(r=>r.json());
 createCore();ContraJP.restoreState(nes,seed);actors.reset();started=true;compatibleSession=false;frame=0;clock=0;lastLevel=-1;camera={x:0,y:0};updateLevel();releaseKeys();
 const report={mode,build:'v038 unified first-stage preview',passed:false,nativeFrames:0,paintSamples:0,nativeMutations:0,glErrors:0,outputFrames:0,firstStageRouteCompleted:false,fullCampaignClear:false,physicalAndroidTested:false,userArtAccepted:false,cases:[],blastEvents:[],effectRaster:{tested:0,frameBoundsLeaks:0,invisibleRowLeaks:0,restoredCapacityPixels:0}};
 const capture=name=>fetch('/capture-'+mode+'-'+name,{method:'POST',body:screen.toDataURL()});
 const compare=document.createElement('canvas');compare.width=1920;compare.height=1080;const cx=compare.getContext('2d');
 const beforeImage=document.createElement('canvas');beforeImage.width=1024;beforeImage.height=960;const bx=beforeImage.getContext('2d');
 const paintVersion=(old,f)=>{
  clock=f/60;const r=old?previous:renderer;actors.softCombatEnabled=!old;ctx.imageSmoothingEnabled=false;
  if(!gameplayPresentationActive()){paint();return;}
  if(surface.lastKey!==frame){surface.update(nes);surface.lastKey=frame;}
  ctx.drawImage(r.draw(raw,nes.ppu,level,clock,camera,effects,surface,true,true),0,0,1024,960);
  if(effects)particles.paint(ctx,level,clock,camera,nes,surface,r);
  actors.surface=surface;actors.turrets(ctx,nes);actors.enemies(ctx,nes,frame);actors.player(ctx,nes);presentation.drawHUD(ctx,nes,actors);
 };
 const checks=new Set(mode==='blast'?[4980]:[0,180,540,1100,2600,2800,3000,4000,4380,4500,4740,4860,4884,4980,5100,5220,5340,5460,5580,5700,5820,5940,6034]);
 const ranges=[[2500,2860],[4380,4740],[4820,5300]];const seen=new Set();
 for(let f=0;f<route.inputs.length;f++){
  for(let b=0;b<8;b++)route.inputs[f].includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);
  nes.frame();frame++;clock=f/60;updateLevel();actors.advance(nes,camera);report.nativeFrames++;
  let blast=[];
  if(f>=4300&&f%6===0){for(let entity=2;entity<26;entity++){const p=ContraJP.getEntity(nes.ppu,entity);if(!p)continue;const s=actors.resolveEnemy(nes,p,entity-10);if(actors.isBlast(s))blast.push({code:s.code,entity,x:p.x,y:p.y,w:p.w,h:p.h});}}
  const signature=blast.map(s=>s.code).sort().join(','),novel=mode!=='blast'&&blast.length&&signature&&!seen.has(signature)&&seen.size<10;if(novel)seen.add(signature);
  const record=mode==='record'&&f%2===0&&ranges.some(([a,b])=>f>=a&&f<b),want=checks.has(f)||novel;
  if(blast.length)report.blastEvents.push({f,blast});
  if(!want&&!record)continue;
  const native=JSON.stringify(nes.toJSON());paintVersion(true,f);bx.drawImage(screen,0,0);if(want)await capture(f+'-before');
  paintVersion(false,f);report.paintSamples++;if(native!==JSON.stringify(nes.toJSON()))report.nativeMutations++;
  if(renderer.gl.getError()||previous.gl.getError())report.glErrors++;
  if(want){await capture(f+'-after');report.cases.push({f,stage:level+1,origin:renderer.wholeStats.origin,depth:structuredClone(renderer.depthStats),softCombat:structuredClone(actors.softCombatStats),blast,bodyPixels:renderer.worldMeta.filter((v,i)=>i%4===2&&v===5).length});}
  if(mode==='blast'&&f===4980){
   report.isolated=[];
   for(const entity of [19,25]){
    const p=ContraJP.getEntity(nes.ppu,entity),s=actors.resolveEnemy(nes,p,entity-10),layer=document.createElement('canvas');layer.width=1024;layer.height=960;const x=layer.getContext('2d');
    actors.drawCampaignFrame(x,nes,p,s);await fetch('/capture-blast-isolated-'+entity,{method:'POST',body:layer.toDataURL()});
    x.clearRect(0,0,1024,960);x.save();actors.clipRaster(x,nes.ppu,p,s);x.fillStyle='#fff';x.fillRect(0,0,1024,960);x.restore();await fetch('/capture-blast-mask-'+entity,{method:'POST',body:layer.toDataURL()});
    report.isolated.push({entity,p,s:{source:s.source,code:s.code,x:s.x,y:s.y,w:s.w,h:s.h,parts:s.parts},soft:actors.softCombatEnabled});
    const box={l:p.x-4,t:p.y-4,w:p.w+8,h:p.h+8},c=document.createElement('canvas');c.width=box.w*4;c.height=box.h*4;const a=c.getContext('2d',{willReadFrequently:true});a.translate(-box.l*4,-box.t*4);
    actors.softCombatEnabled=false;actors.drawCampaignFrame(a,nes,p,s);const old=a.getImageData(0,0,c.width,c.height).data;a.clearRect(box.l*4,box.t*4,c.width,c.height);
    actors.softCombatEnabled=true;actors.drawCampaignFrame(a,nes,p,s);const now=a.getImageData(0,0,c.width,c.height).data;
    const own=new Set(p.parts.map(q=>[q.y-1,q.tile,q.attr,q.x].join('/'))),ram=nes.ppu.scanlineSecondaryOAM;
    for(let y=0;y<c.height;y++){
     const nativeY=Math.floor(y/4+box.t);let selected=false;
     if(nativeY>=0&&nativeY<240)for(let k=0;k<nes.ppu.scanlineSpriteCount[nativeY];k++){const o=nativeY*32+k*4;if(own.has([ram[o],ram[o+1],ram[o+2],ram[o+3]].join('/')))selected=true;}
     for(let xx=0;xx<c.width;xx++){const i=(y*c.width+xx)*4+3;if(now[i]<=2)continue;const nativeX=xx/4+box.l;
      if(nativeX<p.x||nativeX>=p.x+p.w||nativeY<p.y||nativeY>=p.bottom)report.effectRaster.frameBoundsLeaks++;
      if(!selected)report.effectRaster.invisibleRowLeaks++;
      if(old[i]<=2&&now[i]>32)report.effectRaster.restoredCapacityPixels++;
     }
    }report.effectRaster.tested++;
   }
  }
  if(record){
   cx.fillStyle='#0b1317';cx.fillRect(0,0,1920,1080);cx.imageSmoothingEnabled=true;cx.imageSmoothingQuality='high';cx.drawImage(beforeImage,20,90,930,872);cx.drawImage(screen,970,90,930,872);
   cx.fillStyle='#c9d4d0';cx.font='27px Microsoft YaHei';cx.fillText('修改前 v037',35,52);cx.fillStyle='#e5bc81';cx.fillText('修改后 v038 · 连续场景 / Boss / 爆炸',985,52);
   cx.fillStyle='#adbfbe';cx.font='23px Microsoft YaHei';cx.fillText('同一真实存档 / 输入 / 帧 · PC 开发版 · 剪辑节选 / 非全关通关',35,1035);
   await fetch('/frame',{method:'POST',body:new Blob([cx.getImageData(0,0,1920,1080).data])});report.outputFrames++;
  }
  if(f%120===0)await fetch('/progress',{method:'POST',body:JSON.stringify({f,frames:report.nativeFrames,outputFrames:report.outputFrames})});
 }
 actors.softCombatEnabled=true;report.firstStageRouteCompleted=nes.cpu.mem[0x30]===1;
 report.passed=report.nativeMutations===0&&report.glErrors===0&&report.firstStageRouteCompleted;
 if(mode==='record')report.passed=report.passed&&report.outputFrames===600;
 if(mode==='blast')report.passed=report.passed&&report.effectRaster.tested===2&&report.effectRaster.frameBoundsLeaks===0&&report.effectRaster.invisibleRowLeaks===0&&report.effectRaster.restoredCapacityPixels>0;
 if(mode==='fallback'){
  report.fallback={baseHDReady:gameBootState.hdReady,optionalReady:renderer.depthReady,startEnabled:!document.getElementById('new-game').disabled,checkboxDisabled:document.getElementById('depth-preview').disabled};
  report.passed=report.passed&&report.fallback.baseHDReady&&!report.fallback.optionalReady&&report.fallback.startEnabled&&report.fallback.checkboxDisabled;
 }
 return report;
};
