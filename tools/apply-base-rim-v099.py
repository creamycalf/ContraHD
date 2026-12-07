"""Replace only the base outer frame; retain corridor/native object pixels."""
from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).resolve().parents[1];A=R/'art/structure-redraw/stage-2/screens'
src=Image.open(A/'stage-2-draft.webp').convert('RGB');out=src.copy()
rim=Image.open(A/'metal-rim-v099-generated.png').convert('RGB').resize((1152,1080),Image.Resampling.LANCZOS)
mask=Image.new('L',(1152,1080),255);d=ImageDraw.Draw(mask)
d.rectangle((144,216,1007,935),fill=0);d.rectangle((0,0,1151,71),fill=0)
for view in range(6):
 x=view%3*1152;y=view//3*1080;cell=src.crop((x,y,x+1152,y+1080));out.paste(Image.composite(rim,cell,mask),(x,y))
out.save(A/'stage-2-metal-rim-v099.webp',quality=98)
(A/'metal-rim-v099-review.json').write_text(json.dumps(dict(status='候选',scope='Outer frame only, all six native views; original central corridor x32..224/y48..208 and native objects retained pixel-for-pixel before WebP encoding',source='stage-2-draft.webp',output='stage-2-metal-rim-v099.webp'),ensure_ascii=False,indent=2),encoding='utf8')
im=Image.open(R/'art/structure-redraw/stage-7/screens/stage-7-draft.webp')
im.crop((288,0,1440,1080)).save(R/'art/structure-redraw/stage-7/screens/entry-v099-inspect.png')
