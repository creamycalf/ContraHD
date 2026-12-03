"""Backup only this port and decode native art references, never edit generated PNGs."""
from pathlib import Path
import shutil,json
from PIL import Image
R=Path(__file__).resolve().parents[1];backup=R/'build-cache/before-v015'
if not backup.exists():
 backup.mkdir(parents=True)
 for name in ['pc-app','pc-shell','tools/build_pc.py','HANDOFF.md','README.md','PC-README.txt','AGENTS.md','launch-playtest.cmd','playtest/jp-core.js']:
  p=R/name;t=backup/name;t.parent.mkdir(parents=True,exist_ok=True)
  if p.is_dir():shutil.copytree(p,t)
  else:shutil.copy2(p,t)
out=R/'art/v015-continuity/reference';out.mkdir(parents=True,exist_ok=True)
pages=json.loads((R/'art/v010-complete/reference/block-pages.json').read_text(encoding='utf-8'))
for page in pages:
 if page['name']not in ['wall-guns','fixed-guns']:continue
 canvas=Image.new('RGB',(1024,1024),'black')
 for r in page['records']:
  im=Image.frombytes('RGBA',(32,32),(R/'art/v010-complete/reference'/r['file']).read_bytes()).convert('RGB').resize((240,240),Image.Resampling.NEAREST)
  canvas.paste(im,(r['cell']%4*256+8,r['cell']//4*256+8))
 canvas.save(out/(page['name']+'-native.png'))
print('v015 backup and native gun references ready')
