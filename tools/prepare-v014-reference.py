"""Decode original ROM captures only; no generated-art edits."""
from pathlib import Path
from PIL import Image,ImageDraw
import json
root=Path(__file__).resolve().parents[1];out=root/'art/v014-presentation/reference'
data=json.loads((out/'cinematic-native.json').read_text())
sheet=Image.new('RGB',(5*512,2*512),'#171d27');draw=ImageDraw.Draw(sheet)
for k,i in enumerate([58,118,119,120,121,137,150,157,177,180]):
 r=data['records'][i];x,y,w,h=r['bounds'];im=Image.frombytes('RGBA',(w,h),(out/f'pose-{i}.rgba').read_bytes());canvas=Image.new('RGBA',(256,240),(0,0,0,255));canvas.alpha_composite(im,(x,y));canvas=canvas.convert('RGB');canvas.save(out/f'frame-{r["f"]}.png');sheet.paste(canvas.resize((512,480),Image.Resampling.NEAREST),(k%5*512,k//5*512+24));draw.text((k%5*512+8,k//5*512+5),f'{i} / frame {r["f"]}',fill='white')
sheet.save(out/'cinematic-contact.png')
poses=Image.new('RGBA',(5*272,496),(0,0,0,255))
for k,i in enumerate(range(118,123)):
 im=Image.frombytes('RGBA',(68,124),(out/f'pose-{i}.rgba').read_bytes())
 poses.alpha_composite(im.resize((272,496),Image.Resampling.NEAREST),(k*272,0))
poses.save(out/'portrait-states-reference.png')
hud=Image.frombytes('RGBA',(8,16),(out/'hud-0.rgba').read_bytes());hud.resize((256,512),Image.Resampling.NEAREST).save(out/'hud-life-reference.png')
print('native references ready')
