from pathlib import Path
import json
from PIL import Image,ImageDraw
R=Path(__file__).resolve().parents[1];A=R/'art/v018-worlds';C=json.loads((A/'campaign.json').read_text(encoding='utf-8'))
O=R/'verification-v036';O.mkdir(exist_ok=True)
for s in C['stages']:
    name=f"stage-{s['stage']}";n=Image.open(A/'reference'/(name+'-layout.png')).convert('RGB');p=Image.open(R/'art/v033-campaign'/(name+'-clean.png')) if s['stage']!=1 else Image.open(R/'art/v032-combat/stage-1-clean.png')
    p=p.convert('RGB').resize(n.size,Image.Resampling.LANCZOS)
    if s['stage']==7:
        # QA comparison only. Original game PNGs are never modified.
        out=Image.new('RGB',(1088,480));out.paste(n.crop((0,0,1088,240)),(0,0));out.paste(p.crop((0,0,1088,240)),(0,240));out.save(O/'stage7-native-and-source.png')
