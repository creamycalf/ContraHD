from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).resolve().parents[1];Q=R/'verification-current/a100-fixed';report=json.loads((R/'docs/FIXED_A100_CHECK.json').read_text(encoding='utf8'))
for kind in ['type7','type4']:
 im=Image.new('RGB',(1600,330),'#101820');d=ImageDraw.Draw(im)
 for i,c in enumerate(x for x in report['captures'] if x['label'].startswith(kind)):
  shot=Image.open(Q/c['file']).convert('RGB').resize((320,300));im.paste(shot,(i*320,30));d.text((i*320+5,5),f"{c['label']} F{c['frame']} HP{c['hp']}",fill='white')
 im.save(Q/f'{kind}-contact.jpg',quality=96)
