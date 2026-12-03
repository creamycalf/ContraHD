/* Decoded-ROM presentation fixtures, NOT gameplay or forced boss clears.
 * The original running NES is kept intact; isolated metadata objects are
 * assembled from the unmodified ROM's recorded tiles/palettes/layouts. */
window.runLayoutPresentationAudit=async()=>{
 await pcReady;if(!await hdReady)throw Error('HD unavailable');verifying=true;paused=true;createCore();
 const originalState=JSON.stringify(nes.toJSON()),records=await fetch('/art/v011-campaign/reference/background-records.json').then(r=>r.json()),lookup=new Map(records.map(r=>[r.config+'/'+r.id,r]));
 const report={kind:'decoded-ROM presentation fixtures; not a native playthrough',cases:[],eraserCases:[],alphaCases:[],lineCases:[],missing:[],glErrors:0,coreUnchanged:false},hash=renderer.hash.bind(renderer),seen=new Set();
 const baseFrames=await fetch('/art/v035-audit/frames.json').then(r=>r.json());
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=240;const cx=canvas.getContext('2d'),im=cx.createImageData(256,240),words=new Uint32Array(im.data.buffer);
 for(const s of renderer.worldStages.filter(s=>s.stage===7)){
  if(window.v035AlphaOnly&&s.stage!==2)continue;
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
   if(true){
    await fetch('/audit-image/'+name,{method:'POST',body:renderer.canvas.toDataURL()});
    const initialTiles=p.bgTileContext.slice(),ids=new Set(p.bgTileContext),blank=Array.from({length:256},(_,i)=>i).find(i=>!ids.has(i));if(blank===undefined)throw Error('No isolated blank fixture tile');p.ptTile[blank].pix.fill(0);const cleared=[];
    for(let y=16;y<240;y++)for(let x=0;x<256;x++){const src=renderer.sourceAt(s,origin.x+x,origin.y+y,boss,view);if(!src)continue;const rec=renderer.sourceRecords[src.map.recs[src.index]],config=renderer.liveLayerConfigs.get(rec?.config),j=y*320+x+32,key=hash(p.ptTile[p.bgTileContext[j]].pix)+'/'+p.bgAttrContext[j];if(config&&(config.ids.has(rec.id)||config.partKeys.has(key))){p.bgTileContext[j]=blank;cleared.push(y*256+x);}}
    renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false);let stale=0;for(const i of cleared)if([3,4,5,6].includes(renderer.worldMeta[i*4+2]))stale++;
    report.eraserCases.push({name,pixels:cleared.length,staleOverlayPixels:stale});if(renderer.gl.getError())report.glErrors++;
    if(cleared.length)await fetch('/audit-image/'+name+'-erased',{method:'POST',body:renderer.canvas.toDataURL()});
    // Keep adjacent native parts alive while erasing alternating 8px cells.
    // Coherent surfaces must not paint those destroyed cells back in.
    p.bgTileContext.set(initialTiles);const partial=[];for(const i of cleared){const x=i%256,y=Math.floor(i/256);if(((x>>3)+(y>>3))%2===0){p.bgTileContext[y*320+x+32]=blank;partial.push(i);}}
    renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false);let partialStale=0;for(const i of partial)if([3,4,5,6].includes(renderer.worldMeta[i*4+2]))partialStale++;
    report.eraserCases.push({name:name+'-partial',pixels:partial.length,staleOverlayPixels:partialStale});if(renderer.gl.getError())report.glErrors++;
    if(s.stage===2&&report.alphaCases.length===0){
     // Isolated drawing fixtures only: each new native mechanism state is
     // composited against the same clean wall. Transparent PNG corners must
     // preserve that wall, including the irregular destroyed-crater state.
     p.bgTileContext.set(initialTiles);const used=new Set(initialTiles),free=Array.from({length:256},(_,i)=>i).filter(i=>!used.has(i)).slice(0,4);if(free.length!==4)throw Error('No four isolated mechanism fixture patterns');
     const out=document.createElement('canvas');out.width=1024;out.height=960;const ox=out.getContext('2d',{willReadFrequently:true}),snap=()=>{ox.drawImage(renderer.canvas,0,0);return ox.getImageData(0,0,1024,960).data;};
     for(const frame of baseFrames.frames){
      for(const id of free)p.ptTile[id].pix.fill(0);p.imgPalette=frame.colors.slice();
      for(let y=96;y<112;y++)for(let x=112;x<128;x++){const k=((y-96)>>3)*2+((x-112)>>3),j=y*320+x+32;p.bgTileContext[j]=free[k];p.bgAttrContext[j]=frame.pal;p.bgUVContext[j]=(y&7)*8+(x&7);}
      // Explicit clean-paint reference: unknown blank native patterns would
      // otherwise select raw-raster fallback, not the wall beneath cat 6.
      const build=renderer.buildWholeState;renderer.buildWholeState=function(...args){const result=build.apply(this,args);for(let y=96;y<112;y++)for(let x=112;x<128;x++){const o=(y*256+x)*4;this.worldMeta[o]=255;this.worldMeta[o+2]=0;}return result;};
      p.presentationRevision++;try{renderer.draw(canvas,p,1,0,origin,false,surface,true,false);}finally{renderer.buildWholeState=build;}const clean=snap(),cleanMeta=renderer.worldMeta.slice();
      for(let k=0;k<4;k++)p.ptTile[free[k]].pix.set(frame.patterns[k]);p.presentationRevision++;renderer.draw(canvas,p,1,0,origin,false,surface,true,false);const actual=snap();let transparent=0,wrong=0,opaque=0;
      const atlas=renderer.stageAtlases[1],ac=atlas.tileArt.getContext('2d');
      const gl=renderer.gl,program=renderer.wholeProgram,uniform=n=>gl.getUniform(program,gl.getUniformLocation(program,n)),tint=Array.from(uniform('layerTint3'),v=>1+(Math.max(.6,Math.min(1.6,v))-1)*.35),fade=Math.min(uniform('globalFade'),uniform('paletteFade')[3]);
      const patches=frame.keys.map(key=>{const slot=atlas.tiles.get(key);if(slot===undefined)throw Error('Missing alpha fixture slot '+key);return ac.getImageData(slot%32*32,Math.floor(slot/32)*32,32,32).data;});
      const diagnostics=[];let minAlpha=255,maxAlpha=0,maxError=0;for(let y=0;y<64;y++)for(let x=0;x<64;x++){const k=(y>>5)*2+(x>>5),patch=patches[k],j=((y&31)*32+(x&31))*4,a=patch[j+3];minAlpha=Math.min(minAlpha,a);maxAlpha=Math.max(maxAlpha,a);if(a>=240)opaque++;if(a>=240)continue;transparent++;const o=((96*4+y)*1024+112*4+x)*4,error=Math.max(...[0,1,2].map(c=>Math.abs(actual[o+c]-(clean[o+c]*(1-a/255)+patch[j+c]*tint[c]*fade*a/255))));maxError=Math.max(maxError,error);if(error>4){wrong++;if(diagnostics.length<3){const m=((96+(y>>2))*256+112+(x>>2))*4;diagnostics.push({x,y,clean:Array.from(clean.slice(o,o+4)),actual:Array.from(actual.slice(o,o+4)),atlas:Array.from(patch.slice(j,j+4)),cleanMeta:Array.from(cleanMeta.slice(m,m+4)),meta:Array.from(renderer.worldMeta.slice(m,m+4)),tint,fade});}}}
      report.alphaCases.push({name:frame.name,minAlpha,maxAlpha,semiTransparentPixels:transparent,opaquePixels:opaque,maxError,wrongBackgroundPixels:wrong,diagnostics});
      await fetch('/audit-image/base-alpha-'+frame.cell,{method:'POST',body:renderer.canvas.toDataURL()});
     }
     if(window.v035AlphaOnly){report.coreUnchanged=originalState===JSON.stringify(nes.toJSON());report.passed=report.coreUnchanged&&report.alphaCases.length===10&&report.alphaCases.every(r=>r.wrongBackgroundPixels===0&&r.opaquePixels>0);return report;}
    }
   }
   report.lineCases.push(await window.checkV036Lines(p,s,boss,origin,canvas,surface,name));
   if(report.cases.length%12===0)await sleep(0);
  }
 }
 report.coreUnchanged=originalState===JSON.stringify(nes.toJSON());report.passed=report.lineCases.length===96&&report.lineCases.every(r=>r.passed)&&report.coreUnchanged&&!report.glErrors&&!report.missing.length&&new Set(report.cases.map(r=>r.stage)).size===8&&report.eraserCases.every(r=>r.staleOverlayPixels===0)&&report.alphaCases.length===10&&report.alphaCases.every(r=>r.wrongBackgroundPixels===0&&r.opaquePixels>0);return report;
};
