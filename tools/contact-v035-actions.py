from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).resolve().parents[1];A=R/'verification-v035/release/actions';report=A/'actions-report.json'
if not report.exists():report=A/'partial-actions.json'
d=json.loads(report.read_text(encoding='utf-8'));out=R/'verification-v035/action-review';out.mkdir(exist_ok=True)
for stage in range(1,9):
 source=d;folder=A
 supplement=R/'verification-v035/final-alpha/base4-actions/base4-actions-report.json'
 if not supplement.exists():supplement=R/'verification-v035/release/base4-actions/base4-actions-report.json'
 if stage==4 and supplement.exists():source=json.loads(supplement.read_text(encoding='utf-8'));folder=supplement.parent
 alpha_actions=R/'verification-v035/final-alpha/actions/actions-report.json'
 if stage==2 and alpha_actions.exists():source=json.loads(alpha_actions.read_text(encoding='utf-8'));folder=alpha_actions.parent
 cases=[r for r in source['cases'] if r['name'].startswith('action-'+str(stage)+'-') and r.get('captures') and r.get('capturedActors')]
 if not cases:continue
 sheet=Image.new('RGB',(1120,880),'#151b24');draw=ImageDraw.Draw(sheet)
 for i,row in enumerate(cases):
  x=i%4*280;y=i//4*220;draw.text((x+8,y+5),row['name'],fill='white');draw.text((x+8,y+23),'Native                 HD',fill='#aec4df')
  p=row['capturedActors'][0]['player'];name=row['captures'][0]
  if not p.get('visible'):draw.text((x+8,y+60),'Native hidden frame',fill='orange');continue
  box=(max(0,p['x']-8),max(0,p['y']-8),min(256,p['x']+p['w']+8),min(240,p['y']+p['h']+8))
  for k,kind in enumerate(['original','hd']):
   image=Image.open(folder/(name+'-'+kind+'.png')).convert('RGB');scale=1 if kind=='original' else 4;crop=image.crop(tuple(int(v*scale) for v in box));factor=min(126/crop.width,168/crop.height);crop=crop.resize((max(1,int(crop.width*factor)),max(1,int(crop.height*factor))),Image.Resampling.NEAREST if kind=='original' else Image.Resampling.LANCZOS);sheet.paste(crop,(x+8+k*138+(126-crop.width)//2,y+45+(168-crop.height)//2))
 sheet.save(out/('stage-'+str(stage)+'.jpg'))
print('Prepared native/HD action review pairs for available stages.')
