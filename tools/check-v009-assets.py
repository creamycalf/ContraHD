"""Review selected original PNG files, rather than trusting the generator flag."""
from pathlib import Path
from PIL import Image
import hashlib,json
root=Path(__file__).resolve().parents[1]
folder=root/'art/v009-faithful'
assets=[]
for name in ['jungle-source-redraw-v009.png','player-source-poses-v009.png','enemy-source-poses-v009.png']:
    file=folder/name
    with Image.open(file) as image:
        alpha=image.getextrema()[-1] if image.mode=='RGBA' else None
        assets.append(dict(file=name,dimensions=list(image.size),mode=image.mode,alpha=alpha,sha256=hashlib.sha256(file.read_bytes()).hexdigest(),passed=min(image.size)>=1024 and ('poses' not in name or alpha==(0,255))))
handoffs=list(root.rglob('*HANDOFF*.md'))
missing=[str(p.relative_to(root)) for p in handoffs if '用户不可变原则' not in p.read_text(encoding='utf-8-sig')]
index=(root/'pc-app/index.html').read_text(encoding='utf-8-sig')
checks=dict(handoff_count=len(handoffs),missing_principle=missing,legacy_rig_loaded='src="rig.js"' in index or 'src="actors.js"' in index or 'src="materials.js"' in index)
report=dict(assets=assets,documents=checks,userVisualApproval=False,fullHDComplete=False,passed=all(a['passed'] for a in assets) and not missing and not checks['legacy_rig_loaded'])
target=root/'verification-v009-final/asset-review.json';target.parent.mkdir(exist_ok=True);target.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
if not report['passed']:raise SystemExit(1)
