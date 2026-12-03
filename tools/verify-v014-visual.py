"""Check rendered output, preserving source-frame timing and body anchoring."""
from pathlib import Path
from PIL import Image,ImageChops
import json,hashlib
R=Path(__file__).resolve().parents[1];out=R/'verification-v014';checks=[]
def check(name,passed,details=None):checks.append(dict(name=name,passed=bool(passed),details=details))
images=[Image.open(out/f'clear-{f}.png').convert('RGB')for f in [5460,5493,5501,5505,5539]]
for i,im in enumerate(images[1:],1):
 check(f'body-identical-through-hand-state-{i}',ImageChops.difference(images[0].crop((176,416,448,752)),im.crop((176,416,448,752))).getbbox()is None)
 check(f'head-identical-outside-source-hand-region-{i}',ImageChops.difference(images[0].crop((176,256,392,416)),im.crop((176,256,392,416))).getbbox()is None)
early=Image.open(out/'clear-5400.png').convert('RGB');check('native-progressive-reveal-height-64',early.crop((176,512,448,752)).getbbox()is None)
full=Image.open(out/'clear-5827.png').convert('RGB');fade=Image.open(out/'clear-5954.png').convert('RGB');mean=lambda im:sum(sum(p)for p in im.crop((176,256,448,752)).getdata());check('native-fade-darkens-portrait',mean(fade)<mean(full)*.4,mean(fade)/mean(full))
manifest=json.loads((R/'art/v014-presentation/production-manifest.json').read_text(encoding='utf-8'));selected=R/'art/v014-presentation'/manifest['selected'];check('generated-original-bytes-preserved',hashlib.sha256(selected.read_bytes()).hexdigest()==manifest['sha256'] and selected.read_bytes()==Path(manifest['original']).read_bytes());check('actual-png-dimensions',Image.open(selected).size==tuple(manifest['dimensions']),manifest['dimensions'])
report=dict(passed=all(c['passed']for c in checks),checks=checks,generated_png_sha256=manifest['sha256']);(out/'visual-report.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps(report))
