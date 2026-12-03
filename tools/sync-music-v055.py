from pathlib import Path
import hashlib,json,shutil
R=Path(__file__).resolve().parents[1];Q=R/'verification-v055';P=R/'dist/ContraHD-PC-v055'
assert json.loads((Q/'audio-measurements.json').read_text())['passed']
dest=P/'resources/app/game/art/v055-music';assert not dest.exists()
shutil.copytree(R/'art/v055-music',dest)
manifest=json.loads((dest/'manifest.json').read_text(encoding='utf8'))
for tr in manifest['tracks']:assert hashlib.sha256((dest/tr['file']).read_bytes()).hexdigest()==tr['sha256']
print('Synced and verified all eight release Ogg files.',flush=True)
