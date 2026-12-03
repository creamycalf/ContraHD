/* Decoded-ROM presentation fixtures, NOT gameplay or forced boss clears.
 * The original running NES is kept intact; isolated metadata objects are
 * assembled from the unmodified ROM's recorded tiles/palettes/layouts. */
window.runCorrectionLayoutFixtures=async(report)=>{
 await pcReady;if(!await hdReady)throw Error('HD unavailable');verifying=true;paused=true;createCore();
 const originalState=JSON.stringify(nes.toJSON()),records=await fetch('/art/v011-campaign/reference/background-records.json').then(r=>r.json()),lookup=new Map(records.map(r=>[r.config+'/'+r.id,r]));
 report.layouts=[];report.erasers=[];const hash=renderer.hash.bind(renderer),seen=new Set(); const baseFrames=await fetch('/art/v035-audit/frames.json').then(r=>r.json());
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=240;const cx=canvas.getContext('2d'),im=cx.createImageData(256,240),words=new Uint32Array(im.data.buffer);
 for(const s of renderer.worldStages){
  if(window.v068DetailsOnly&&![3,5].includes(s.stage))continue;
  if(![3,5,7,8].includes(s.stage))continue;
  if(window.v035AlphaOnly&&s.stage!==2)continue;
  const pages=s.kind==='rooms'?s.screens.filter((p,i,a)=>a.findIndex(q=>q.view===p.view)===i):s.screens;
  const cases=pages.filter(p=>!window.v068DetailsOnly||p.index===(s.stage===3?0:10)).map(page=>({page,boss:false}));if(s.stage===5&&!window.v068DetailsOnly)cases.push(...pages.slice(0,-1).map(page=>({page,boss:false,offset:128})));if(s.boss)cases.push({page:s.boss,boss:true});
  for(const test of cases){const {page,boss}=test,view=page.view||0,origin=s.kind==='horizontal'?{x:page.index*256+(test.offset||0),y:0}:s.kind==='vertical'?{x:0,y:(s.screen_count-1-page.index)*240}:{x:0,y:0};
   const p=Object.create(nes.ppu);p.nes={cpu:{mem:nes.cpu.mem.slice()}};const m=p.nes.cpu.mem;for(let slot=0;slot<16;slot++){m[0x528+slot]=0;m[0x4b8+slot]=0;}m[0x30]=s.stage-1;m[0x40]=boss?129:s.kind==='rooms'?1:0;m[0x64]=s.kind==='vertical'?page.index:Math.floor(origin.x/256);m[0x65]=origin.x%256;
   p.f_bgPatternTable=0;p.f_bgVisibility=1;p.f_spVisibility=0;p.f_spriteSize=1;p.bgTileContext=new Uint8Array(320*240);p.bgAttrContext=new Uint8Array(320*240);p.bgUVContext=new Uint8Array(320*240);p.pixrendered=new Uint16Array(256*240);p.pixrendered.fill(255);p.buffer=new Uint32Array(256*240);p.ptTile=nes.ppu.ptTile.map(t=>({pix:Uint8Array.from(t.pix)}));p.hdEntitySet=()=>new Set();p.hdSpriteIndices=()=>new Set();p.presentationRevision=(p.presentationRevision||0)+100000+report.layouts.length;
   const ref=lookup.get(page.config+'/'+page.supertiles[0]);p.imgPalette=ref.colors.slice();p.sprPalette=nes.ppu.sprPalette.slice();
   for(let y=0;y<240;y++)for(let x=-32;x<288;x++){
    const wx=Math.max(0,Math.min((s.dimensions?.[0]||256)-1,origin.x+x)),src=renderer.sourceAt(s,s.kind==='rooms'||boss?Math.max(0,Math.min(255,x)):wx,origin.y+y,boss,view);if(!src)continue;
    const r=lookup.get(renderer.sourceRecords[src.map.recs[src.index]]?.config+'/'+renderer.sourceRecords[src.map.recs[src.index]]?.id);if(!r)continue;
    const k=((src.yy-(src.map.height===240?16:0))%32>>3)*4+(src.xx%32>>3),id=src.map.ids[src.index],pal=src.map.pals[src.index],uv=(src.yy&7)*8+(src.xx&7),j=y*320+x+32;
    p.ptTile[id].pix.set(r.patterns[k]);p.bgTileContext[j]=id;p.bgAttrContext[j]=pal;p.bgUVContext[j]=uv;
    if(x>=0&&x<256)p.buffer[y*256+x]=r.colors[pal+r.patterns[k][uv]];
   }
   for(let i=0;i<256*240;i++)words[i]=0xff000000|p.buffer[i];cx.putImageData(im,0,0);
   const surface={codes:new Uint8Array(256*240),waterColumns:[]};var final=renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false);
   const name='layout-stage-'+s.stage+(boss?'-boss':s.kind==='rooms'?'-view-'+view:'-page-'+page.index+(test.offset?'-offset-'+test.offset:'')),row={name,stage:s.stage,config:page.config,boss,source:renderer.wholeStats,layers:renderer.layerStats,states:renderer.stateStats066,ground:renderer.groundStats,spikes:renderer.spikeErasure065};report.layouts.push(row);if(renderer.gl.getError())report.glErrors++;
   const policy=renderer.liveLayerConfigs.get(page.config);for(const id of new Set(page.supertiles)){if(!policy?.ids.has(id))continue;const record=lookup.get(page.config+'/'+id);if(!record)throw Error('Missing native record');for(let k=0;k<16;k++){const pal=(record.palette>>(((k>>2)>=2?2:0)+(k%4>=2?1:0))*2)&3;const key=hash(record.patterns[k])+'/'+(pal*4);if(!renderer.stageAtlases[s.stage-1].tiles.has(key)){const missing=page.config+'/'+id+'/'+key;if(!seen.has(missing)){seen.add(missing);report.missing.push(missing);}}}}

   await fetch('/capture-fixture-'+name,{method:'POST',body:final.toDataURL()});
   if(s.stage===5&&page.index===7&&!test.offset){
    // The copied reference object may come from a paused recorded checkpoint.
    // Explicitly run only this isolated visual-clock fixture, never live RAM.
    const referencePause=p.nes.cpu.mem[0x25];p.nes.cpu.mem[0x25]=0;
    const imageA=renderer.draw(canvas,p,4,10,origin,true,surface,true,false),cxA=document.createElement('canvas');cxA.width=1024;cxA.height=960;const ca=cxA.getContext('2d');ca.drawImage(imageA,0,0);const a=ca.getImageData(0,0,1024,960).data;
    const imageB=renderer.draw(canvas,p,4,11,origin,true,surface,true,false),cxB=document.createElement('canvas');cxB.width=1024;cxB.height=960;const cb=cxB.getContext('2d');cb.drawImage(imageB,0,0);const b=cb.getImageData(0,0,1024,960).data;let water=0,changed=0;
    for(let y=16;y<240;y++)for(let xx=0;xx<256;xx++){const i=y*256+xx;if(renderer.worldMeta[i*4+2]!==1)continue;water++;const o=((y*4+2)*1024+xx*4+2)*4;if(Math.max(...[0,1,2].map(k=>Math.abs(a[o+k]-b[o+k])))>2)changed++;}
    report.snowWaterMotion={fixture:true,pixels:water,changed,sourceCoordinatesFixed:true,nativeClock:renderer.presentationTime};p.nes.cpu.mem[0x25]=referencePause;await fetch('/capture-water-motion-a',{method:'POST',body:cxA.toDataURL()});await fetch('/capture-water-motion-b',{method:'POST',body:cxB.toDataURL()});
   }
   if(s.stage===3){
    const c=document.createElement('canvas');c.width=1024;c.height=960;const x=c.getContext('2d');x.drawImage(renderer.canvas,0,0);p.nes.ppu=p;p.nes.cpu.mem[0x2c]=4;const testSurface={...surface,tops:new Uint8Array(256).fill(240)};
    const before=JSON.stringify(nes.toJSON());particles.paint(x,2,0,origin,p.nes,testSurface,renderer);report.guardianEntrance={fixture:true,arcs:particles.lastWeather.dreadArcs||0,sourceReadonly:before===JSON.stringify(nes.toJSON())};await fetch('/capture-guardian-entrance',{method:'POST',body:c.toDataURL()});
   }
   if(s.stage===2&&boss){
    report.coreVariants=[];const f=baseFrames.frames[0],used=new Set(p.bgTileContext),free=Array.from({length:256},(_,i)=>i).filter(i=>!used.has(i)).slice(0,4);
    for(const pal of [0,4,8,12]){
     const cp=Object.create(p);cp.bgTileContext=p.bgTileContext.slice();cp.bgAttrContext=p.bgAttrContext.slice();cp.ptTile=p.ptTile.map(t=>({pix:Uint8Array.from(t.pix)}));cp.imgPalette=p.imgPalette.slice();cp.presentationRevision=p.presentationRevision+20000+pal;
     for(let k=0;k<4;k++)cp.ptTile[free[k]].pix.set(f.patterns[k].map(v=>v===1?3:v===3?1:v));
     for(let i=0;i<4;i++)cp.imgPalette[pal+i]=f.colors[12+(i===1?3:i===3?1:i)];
     for(let yy=96;yy<112;yy++)for(let xx=112;xx<128;xx++){const k=((yy-96)>>3)*2+((xx-112)>>3),j=yy*320+xx+32;cp.bgTileContext[j]=free[k];cp.bgAttrContext[j]=pal;}
     renderer.draw(canvas,cp,1,0,origin,false,surface,true,false);let hd=0;
     for(let yy=96;yy<112;yy++)for(let xx=112;xx<128;xx++)if(renderer.worldMeta[(yy*256+xx)*4+2]===6)hd++;
     report.coreVariants.push({palette:pal,sourcePaletteIndexPermutation:true,hdPixels:hd,expectedPixels:256});await fetch('/capture-core-variant-'+pal,{method:'POST',body:final.toDataURL()});
    }
   }
   if(!test.offset)await window.checkNativeStates066(p,s,page,origin,canvas,surface,lookup,report);
   const intactTiles=p.bgTileContext.slice();
   const used=new Set(p.bgTileContext),blank=Array.from({length:256},(_,i)=>i).find(i=>!used.has(i));p.ptTile[blank].pix.fill(0);const cleared=[];
   for(let y=24;y<224;y++)for(let x=0;x<256;x++){const src=renderer.sourceAt(s,origin.x+x,origin.y+y,boss,view);if(!src)continue;const r=renderer.sourceRecords[src.map.recs[src.index]],policy=renderer.liveLayerConfigs.get(r?.config);if(!policy?.continuousIds.has(r.id)||((x>>3)+(y>>3))%2)continue;const j=y*320+x+32;p.bgTileContext[j]=blank;cleared.push(y*256+x);}
   p.presentationRevision++;var final=renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false);let stale=0;for(const i of cleared)if([3,4,5,6].includes(renderer.worldMeta[i*4+2]))stale++;report.erasers.push({name,pixels:cleared.length,stale});
   if(cleared.length)await fetch('/capture-fixture-erased-'+name,{method:'POST',body:final.toDataURL()});
   if(s.stage===8){
    p.bgTileContext.set(intactTiles);const erasedBody=[];
    for(let y=24;y<224;y++)for(let x=0;x<256;x++){
     const src=renderer.sourceAt(s,origin.x+x,y,false);if(!src)continue;const r=renderer.sourceRecords[src.map.recs[src.index]],policy=renderer.liveLayerConfigs.get(r?.config);if(!policy?.continuousIds.has(r.id))continue;
     const j=y*320+x+32,id=p.bgTileContext[j];if(p.ptTile[id].pix.some(v=>v))p.bgTileContext[j]=blank;erasedBody.push(y*256+x);
    }
    p.presentationRevision++;var final=renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false);
    let stale=0;for(const i of erasedBody)if([3,4,5,6].includes(renderer.worldMeta[i*4+2]))stale++;
    const survivors={};for(let y=24;y<224;y++)for(let x=0;x<256;x++){const i=y*256+x;if(renderer.worldMeta[i*4+2]!==5)continue;const src=renderer.sourceAt(s,origin.x+x,y,false),r=src&&renderer.sourceRecords[src.map.recs[src.index]];if(!r)continue;const key=r.config+'/'+r.id;if(!survivors[key])survivors[key]={pixels:0,sample:[x,y]};survivors[key].pixels++;}
    report.fullErasure={fixture:true,pixels:erasedBody.length,stale,stats:renderer.erasureStats,survivors};
    await fetch('/capture-fixture-full-erased-alien',{method:'POST',body:final.toDataURL()});
   }

  }
 }
 report.layoutCoreReadonly=originalState===JSON.stringify(nes.toJSON());
};
