from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).resolve().parents[1];Q=R/'verification-current/a100-other-boss';report=json.loads((R/'docs/OTHER_BOSS_V100_CHECK.json').read_text(encoding='utf8'))
for s in report['stages']:
 im=Image.new('RGB',(1600,330),'#101820');d=ImageDraw.Draw(im)
 for i,c in enumerate(s['shots']):
  shot=Image.open(Q/c['file']).convert('RGB').resize((320,300));im.paste(shot,(i*320,30));d.text((i*320+5,5),f"S{s['stage']} F{c['frame']} {c['label']}",fill='white')
 im.save(Q/f"stage-{s['stage']}-contact.jpg",quality=96)
