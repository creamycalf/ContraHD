"""Optional: restore provided music sources to legacy renderer relative paths."""
from pathlib import Path
import shutil,hashlib
R=Path(__file__).resolve().parents[1]
for name in ['music-v050','music-v051']:
 source=R/'production-dependencies'/name
 assert source.is_dir(),f'Run this in the transferred project containing {source}'
 for p in source.rglob('*'):
  if p.is_file():
   d=R/'build-cache'/name/p.relative_to(source)
   if d.exists():assert hashlib.sha256(d.read_bytes()).digest()==hashlib.sha256(p.read_bytes()).digest(),f'Existing different file preserved: {d}'
   else:d.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,d)
 print('Restored',name)
