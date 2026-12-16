"""Show actual atlas/world adjacency, never concatenate A/B comparison panels."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np,json
R=Path(__file__).resolve().parents[1];A=R/'art/composition-upscale/stage-1/v100-row-crops';Q=R/'verification-current/a100-seams';Q.mkdir(parents=True,exist_ok=True)
atlas=Image.open(R/'art/structure-redraw/stage-1/screens/stage-1-aligned-preview.webp').convert('RGB');actual=atlas.crop((0,0,4320,1080))
actual.resize((1920,480),Image.Resampling.LANCZOS).save(Q/'stage1-row0-actual-retained.png')
marked=actual.copy();d=ImageDraw.Draw(marked)
for source_x in [301,352,601,653,902,953]:
 x=round(source_x*4320/1254);d.line((x,0,x,1079),fill='#c0b06c',width=2);d.text((x+3,12),str(source_x),fill='white')
marked.resize((1920,480),Image.Resampling.LANCZOS).save(Q/'stage1-row0-source-coordinates.png')
rows=json.loads((A/'review.json').read_text(encoding='utf8'))
for r in rows:r.update(status='否定',installed=False,outlineStatus='Island/mountain/landing contours visibly moved',seamStatus='Not installed; actual final row keeps original for this block',reason='One corrected-row attempt failed SSIM; do not disguise composition drift with blending')
(A/'review.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf8')
inventory=R/'art/composition-upscale/v100-blocks.json';data=json.loads(inventory.read_text(encoding='utf8'))
for row in data['rows']:
 if row['stage']==1 and row['tile'] in ['r0-c2','r0-c3']:
  check=next(r for r in rows if r['tile']==row['tile']);row.update(status='否定',reason=f"21:55 row-only redo SSIM{check['ssim']:.6f}<0.85; mountain/island outlines shifted. Retain original; no further round.",installed=False)
 if row['stage']==1 and row['tile']=='r1-c0':row.update(status='否定',reason='First crop crossed packed rows; raw candidate retained but not installed. Must use row-only input for any further independent task.')
data['phoneBuild']='Paused by21:30 user instruction; PC only'
inventory.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(rows,ensure_ascii=False))
