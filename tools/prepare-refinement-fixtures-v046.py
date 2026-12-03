from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/fixtures-corrections-v045.js').read_text(encoding='utf8')
s=s.replace("   const used=new Set(p.bgTileContext)","   const intactTiles=p.bgTileContext.slice();\n   const used=new Set(p.bgTileContext)")
hook="   if(cleared.length)await fetch('/capture-fixture-erased-'+name,{method:'POST',body:renderer.canvas.toDataURL()});"
extra="""
   if(s.stage===8){
    p.bgTileContext.set(intactTiles);const erasedBody=[];
    for(let y=24;y<224;y++)for(let x=0;x<256;x++){
     const src=renderer.sourceAt(s,origin.x+x,y,false);if(!src)continue;const r=renderer.sourceRecords[src.map.recs[src.index]],policy=renderer.liveLayerConfigs.get(r?.config);if(!policy?.continuousIds.has(r.id))continue;
     const j=y*320+x+32,id=p.bgTileContext[j];if(p.ptTile[id].pix.some(v=>v))p.bgTileContext[j]=blank;erasedBody.push(y*256+x);
    }
    p.presentationRevision++;renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false);
    let stale=0;for(const i of erasedBody)if([3,4,5,6].includes(renderer.worldMeta[i*4+2]))stale++;
    const survivors={};for(let y=24;y<224;y++)for(let x=0;x<256;x++){const i=y*256+x;if(renderer.worldMeta[i*4+2]!==5)continue;const src=renderer.sourceAt(s,origin.x+x,y,false),r=src&&renderer.sourceRecords[src.map.recs[src.index]];if(!r)continue;const key=r.config+'/'+r.id;if(!survivors[key])survivors[key]={pixels:0,sample:[x,y]};survivors[key].pixels++;}
    report.fullErasure={fixture:true,pixels:erasedBody.length,stale,stats:renderer.erasureStats,survivors};
    await fetch('/capture-fixture-full-erased-alien',{method:'POST',body:renderer.canvas.toDataURL()});
   }
"""
assert hook in s;s=s.replace(hook,hook+extra)
(R/'tools/fixtures-refinements-v046.js').write_text(s,encoding='utf8')
s=(R/'tools/features-corrections-v045.js').read_text(encoding='utf8').replace("build:'v045'","build:'v046'")
s=s.replace('s=>!s.predecessor.pixels&&!s.restored.pixels','s=>!s.restored.pixels')
s=s.replace('return report;','report.predecessorDifferenceExpected="Blend source samples before a single lighting/water evaluation; protected native regions remain unchanged";return report;',1)
(R/'tools/features-refinements-v046.js').write_text(s,encoding='utf8')
s=(R/'tools/ui-corrections-v045.cjs').read_text(encoding='utf8').replace('v0.45','v0.46')
(R/'tools/ui-refinements-v046.cjs').write_text(s,encoding='utf8')
