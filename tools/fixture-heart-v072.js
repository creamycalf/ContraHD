/* Decoded-ROM presentation fixtures, NOT gameplay or forced boss clears.
 * The original running NES is kept intact; isolated metadata objects are
 * assembled from the unmodified ROM's recorded tiles/palettes/layouts. */
window.captureHeartBackground072=async(report)=>{
 await pcReady;if(!await hdReady)throw Error('HD unavailable');verifying=true;paused=true;createCore();
 const originalState=JSON.stringify(nes.toJSON()),records=await fetch('/art/v011-campaign/reference/background-records.json').then(r=>r.json()),lookup=new Map(records.map(r=>[r.config+'/'+r.id,r]));
 report.layouts=[];report.erasers=[];const hash=renderer.hash.bind(renderer),seen=new Set(); const baseFrames=await fetch('/art/v035-audit/frames.json').then(r=>r.json());
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=240;const cx=canvas.getContext('2d'),im=cx.createImageData(256,240),words=new Uint32Array(im.data.buffer);
 for(const s of renderer.worldStages){
  if(s.stage!==8)continue;
  
  if(window.v035AlphaOnly&&s.stage!==2)continue;
  const pages=s.kind==='rooms'?s.screens.filter((p,i,a)=>a.findIndex(q=>q.view===p.view)===i):s.screens;
  const cases=pages.filter(p=>p.index===s.screen_count-1).map(page=>({page,boss:false}));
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
   await fetch('/capture-fixture-'+name,{method:'POST',body:final.toDataURL()});

   window.heartFixture072={p,s,page,origin,canvas,surface,lookup};

  }
 }
 report.layoutCoreReadonly=originalState===JSON.stringify(nes.toJSON());
};
