from pathlib import Path
import hashlib,json
from PIL import Image,ImageChops
R=Path(__file__).resolve().parents[1];A=R/'art/v016-scene';manifest=json.loads((A/'production-manifest.json').read_text(encoding='utf-8'))
target=A/manifest['asset'];origin=Path(manifest['source']);im=Image.open(target)
assert im.size==tuple(manifest['dimensions'])==(2172,724)
assert target.read_bytes()==origin.read_bytes()
assert hashlib.sha256(target.read_bytes()).hexdigest()==manifest['sha256']
assert (A/'grass-rock-prompt.txt').stat().st_size>500
names=['map-final-original.png','fixture-turret4routine3phase0-0-original.png','whole-stage1-4800-original.png']
for name in names:
 a=Image.open(R/'verification-v015'/name).convert('RGB');b=Image.open(R/'verification-v016'/name).convert('RGB');assert ImageChops.difference(a,b).getbbox() is None,name
report=dict(passed=True,original_byte_identical=True,actual_dimensions=list(im.size),sha256=manifest['sha256'],prompt_saved=True,native_frames_identical_to_v015=names,mode='built-in image_gen')
(R/'verification-v016/art-report.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps(report))
