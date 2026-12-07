from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).resolve().parents[1];Q=R/'verification-current/a100-boss';report=json.loads((R/'docs/A100_BOSS_STATES_CHECK.json').read_text(encoding='utf8'))
for s in report['stages']:
 for start in range(0,len(s['captures']),4):
  group=s['captures'][start:start+4];im=Image.new('RGB',(1280,330),'#101820');d=ImageDraw.Draw(im)
  for i,c in enumerate(group):
   shot=Image.open(Q/c['file']).convert('RGB').resize((320,300));im.paste(shot,(i*320,30));d.text((i*320+5,5),f"S{s['stage']} F{c['frame']} routine{c['routine']}",fill='white')
  im.save(Q/f"stage-{s['stage']}-contact-{start//4}.jpg",quality=95)
