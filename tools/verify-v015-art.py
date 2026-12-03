from pathlib import Path
from PIL import Image,ImageChops
import hashlib,json
R=Path(__file__).resolve().parents[1];manifest=json.loads((R/'art/v015-continuity/production-manifest.json').read_text(encoding='utf-8'));checks=[]
for row in manifest['files']:
 p=R/'art/v015-continuity'/row['file'];im=Image.open(p);assert im.size==(row['width'],row['height']);assert p.read_bytes()==Path(row['original']).read_bytes();assert hashlib.sha256(p.read_bytes()).hexdigest()==row['sha256'];assert (p.parent/row['prompt']).read_text(encoding='utf-8').strip();checks.append(dict(file=row['file'],dimensions=list(im.size),original_byte_identical=True))
screens=[]
for name in ['map-final-original.png','fixture-turret4routine3phase0-0-original.png','whole-stage1-4800-original.png']:
 old=Image.open(R/'verification-v014'/name).convert('RGB');new=Image.open(R/'verification-v015'/name).convert('RGB');assert old.size==new.size and ImageChops.difference(old,new).getbbox()is None,name;screens.append(name)
report=dict(passed=True,art=checks,comparison_uses_identical_native_frames=screens);(R/'verification-v015/art-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
