"""Sync the current, unreleased v048 candidate; never touches prior packages."""
from pathlib import Path
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];P=R/'dist/ContraHD-PC-v048';Q=R/'verification-v048'
assert json.loads((P/'resources/app/package.json').read_text())['version']=='0.48.0'
data=json.loads((Q/'package.json').read_text(encoding='utf-8-sig'));pc=P/'resources/app/game/pc-app'
for name in data['sourceHashes']:
 source=R/'pc-app'/('preview-v048.html' if name=='index.html' else name);shutil.copy2(source,pc/name);data['sourceHashes'][name]=hashlib.sha256(source.read_bytes()).hexdigest()
for name in ['v048-entries','v048-ending','v048-music']:
 for source in (R/'art'/name).iterdir():
  if source.is_file():shutil.copy2(source,P/'resources/app/game/art'/name/source.name)
(Q/'package.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8');print('Synced final v048 candidate sources, visible entry states and music phase metadata.')
