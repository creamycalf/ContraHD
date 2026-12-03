from pathlib import Path
from PIL import Image
import json
ref=Path(__file__).resolve().parents[1]/'art/v011-campaign/reference';pages=json.loads((ref/'sprite-pages.json').read_text(encoding='utf-8'))
for name,names in [('campaign-details',['soldiers-1','base1-boss-1','hangar-hazards-0','jp-projectiles-0']),('cold-heat-hazards',['snow-hazards-0','energy-hazards-0'])]:
    rows=[dict(r)for n in names for p in pages if p['name']==n for r in p['records']];im=Image.new('RGBA',(1024,1024))
    for cell,r in enumerate(rows):
        r['cell']=cell;t=Image.open(ref/r['file']);scale=min(6,208/t.width,208/t.height);t=t.resize((max(1,round(t.width*scale)),max(1,round(t.height*scale))),Image.Resampling.NEAREST);im.alpha_composite(t,((cell%4)*256+(256-t.width)//2,(cell//4)*256+(256-t.height)//2))
    assert len(rows)<=16;im.save(ref/(name+'-original.png'));pages=[p for p in pages if p['name']not in names];pages.append(dict(name=name,group=name,columns=4,rows=4,records=rows))
(ref/'production-sprite-pages.json').write_text(json.dumps(pages,indent=2),encoding='utf-8');print([(p['name'],len(p['records']))for p in pages])
