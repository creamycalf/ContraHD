from pathlib import Path
R=Path(__file__).resolve().parents[1]
t=(R/'tools/preview-v029-depth.cjs').read_text(encoding='utf-8')
t=t.replace("[1,5,6,7,8,2,3,4,'1-boss','5-pines']","[1]")
t=t.replace("stage===1?'fixtures-v006/run'","stage===1?'stage-1'")
t=t.replace('nes.frame();frame++;updateLevel();','updateLevel();',1)
t=t.replace("   if(stage==='5-pines')", "   if(stage===1){const route=await fetch('/verification-v013/source/final-replay.json').then(r=>r.json());for(let n=0;n<=2720;n++){const buttons=route.inputs[n];for(let b=0;b<8;b++)buttons.includes(b)?nes.buttonDown(1,b):nes.buttonUp(1,b);nes.frame();frame++;clock=frame/60;updateLevel();actors.advance(nes,camera);}}\n   if(stage==='5-pines')")
t=t.replace("'/stage-'+stage+", "'/forest-'+stage+")
t=t.replace('preview-check.json','forest-check.json')
debug="""debug:[184,192,200,208,216].map(x=>({x,top:renderer.sourceSurface.tops[x],points:[152,168,184,200,216,228].map(y=>{const i=y*256+x,src=renderer.sourceAt(renderer.worldStages[0],renderer.wholeStats.origin.x+x,y,false,0),r=src?renderer.sourceRecords[src.map.recs[src.index]]:null;return{y,code:renderer.sourceSurface.codes[i],meta:Array.from(renderer.worldMeta.slice(i*4,i*4+4)),record:r?{id:r.id,config:r.config,pal:src.map.pals[src.index]}:null}})})),"""
t=t.replace('results.push({stage,','results.push({'+debug+'stage,')
(R/'tools/inspect-v029-forest.cjs').write_text(t,encoding='utf-8')
