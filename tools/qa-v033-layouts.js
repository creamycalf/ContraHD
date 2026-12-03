/* Decoded-ROM presentation fixtures, NOT gameplay or forced boss clears.
 * The original running NES is kept intact; isolated metadata objects are
 * assembled from the unmodified ROM's recorded tiles/palettes/layouts. */
window.runLayoutPresentationAudit=async()=>{
 await pcReady;if(!await hdReady)throw Error('HD unavailable');verifying=true;paused=true;createCore();
 const originalState=JSON.stringify(nes.toJSON()),records=await fetch('/art/v011-campaign/reference/background-records.json').then(r=>r.json()),lookup=new Map(records.map(r=>[r.config+'/'+r.id,r]));
 const report={kind:'decoded-ROM presentation fixtures; not a native playthrough',cases:[],eraserCases:[],missing:[],glErrors:0,coreUnchanged:false},hash=renderer.hash.bind(renderer),seen=new Set();
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=240;const cx=canvas.getContext('2d'),im=cx.createImageData(256,240),words=new Uint32Array(im.data.buffer);
 for(const s of renderer.worldStages){
  const pages=s.kind==='rooms'?s.screens.filter((p,i,a)=>a.findIndex(q=>q.view===p.view)===i):s.screens;
  const cases=pages.map(page=>({page,boss:false}));if(s.boss)cases.push({page:s.boss,boss:true});
  for(const test of cases){const {page,boss}=test,view=page.view||0,origin=s.kind==='horizontal'?{x:page.index*256,y:0}:s.kind==='vertical'?{x:0,y:(s.screen_count-1-page.index)*240}:{x:0,y:0};
   const p=Object.create(nes.ppu);p.nes={cpu:{mem:nes.cpu.mem.slice()}};const m=p.nes.cpu.mem;m[0x30]=s.stage-1;m[0x40]=boss?129:s.kind==='rooms'?1:0;m[0x64]=s.kind==='vertical'?page.index:Math.floor(origin.x/256);m[0x65]=origin.x%256;
   p.f_bgPatternTable=0;p.f_bgVisibility=1;p.f_spVisibility=0;p.f_spriteSize=1;p.bgTileContext=new Uint8Array(320*240);p.bgAttrContext=new Uint8Array(320*240);p.bgUVContext=new Uint8Array(320*240);p.pixrendered=new Uint16Array(256*240);p.pixrendered.fill(255);p.buffer=new Uint32Array(256*240);p.ptTile=nes.ppu.ptTile.map(t=>({pix:Uint8Array.from(t.pix)}));p.hdEntitySet=()=>new Set();p.hdSpriteIndices=()=>new Set();p.presentationRevision=(p.presentationRevision||0)+100000+report.cases.length;
   const ref=lookup.get(page.config+'/'+page.supertiles[0]);p.imgPalette=ref.colors.slice();p.sprPalette=nes.ppu.sprPalette.slice();
   for(let y=0;y<240;y++)for(let x=-32;x<288;x++){
    const wx=Math.max(0,Math.min((s.dimensions?.[0]||256)-1,origin.x+x)),src=renderer.sourceAt(s,s.kind==='rooms'||boss?Math.max(0,Math.min(255,x)):wx,origin.y+y,boss,view);if(!src)continue;
    const r=lookup.get(renderer.sourceRecords[src.map.recs[src.index]]?.config+'/'+renderer.sourceRecords[src.map.recs[src.index]]?.id);if(!r)continue;
    const k=((src.yy-(src.map.height===240?16:0))%32>>3)*4+(src.xx%32>>3),id=src.map.ids[src.index],pal=src.map.pals[src.index],uv=(src.yy&7)*8+(src.xx&7),j=y*320+x+32;
    p.ptTile[id].pix.set(r.patterns[k]);p.bgTileContext[j]=id;p.bgAttrContext[j]=pal;p.bgUVContext[j]=uv;
    if(x>=0&&x<256)p.buffer[y*256+x]=r.colors[pal+r.patterns[k][uv]];
   }
   for(let i=0;i<256*240;i++)words[i]=0xff000000|p.buffer[i];cx.putImageData(im,0,0);
   const surface={codes:new Uint8Array(256*240),waterColumns:[]};renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false);
   const name='layout-stage-'+s.stage+(boss?'-boss':s.kind==='rooms'?'-view-'+view:'-page-'+page.index),row={name,stage:s.stage,config:page.config,boss,source:renderer.wholeStats,layers:renderer.layerStats};report.cases.push(row);if(renderer.gl.getError())report.glErrors++;
   const policy=renderer.liveLayerConfigs.get(page.config);for(const id of new Set(page.supertiles)){if(!policy?.ids.has(id))continue;const record=lookup.get(page.config+'/'+id);if(!record)throw Error('Missing native record');for(let k=0;k<16;k++){const pal=(record.palette>>(((k>>2)>=2?2:0)+(k%4>=2?1:0))*2)&3;const key=hash(record.patterns[k])+'/'+(pal*4);if(!renderer.stageAtlases[s.stage-1].tiles.has(key)){const missing=page.config+'/'+id+'/'+key;if(!seen.has(missing)){seen.add(missing);report.missing.push(missing);}}}}
   if(boss||page===pages[0]||page===pages[pages.length-1]||s.kind==='rooms'){
    await fetch('/audit-image/'+name,{method:'POST',body:renderer.canvas.toDataURL()});
    const ids=new Set(p.bgTileContext),blank=Array.from({length:256},(_,i)=>i).find(i=>!ids.has(i));if(blank===undefined)throw Error('No isolated blank fixture tile');p.ptTile[blank].pix.fill(0);const cleared=[];
    for(let y=16;y<240;y++)for(let x=0;x<256;x++){const src=renderer.sourceAt(s,origin.x+x,origin.y+y,boss,view);if(!src)continue;const rec=renderer.sourceRecords[src.map.recs[src.index]],config=renderer.liveLayerConfigs.get(rec?.config),j=y*320+x+32,key=hash(p.ptTile[p.bgTileContext[j]].pix)+'/'+p.bgAttrContext[j];if(config&&(config.ids.has(rec.id)||config.partKeys.has(key))){p.bgTileContext[j]=blank;cleared.push(y*256+x);}}
    renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false);let stale=0;for(const i of cleared)if([3,4,5].includes(renderer.worldMeta[i*4+2]))stale++;
    report.eraserCases.push({name,pixels:cleared.length,staleOverlayPixels:stale});if(renderer.gl.getError())report.glErrors++;
    if(cleared.length)await fetch('/audit-image/'+name+'-erased',{method:'POST',body:renderer.canvas.toDataURL()});
   }
   if(report.cases.length%12===0)await sleep(0);
  }
 }
 report.coreUnchanged=originalState===JSON.stringify(nes.toJSON());report.passed=report.coreUnchanged&&!report.glErrors&&!report.missing.length&&new Set(report.cases.map(r=>r.stage)).size===8&&report.eraserCases.every(r=>r.staleOverlayPixels===0);return report;
};
