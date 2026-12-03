from pathlib import Path
from PIL import Image
import hashlib,json
root=Path(__file__).resolve().parents[1];out=root/'art/v010-complete';ref=out/'reference'
sheets=json.loads((ref/'actor-sheets.json').read_text(encoding='utf-8'));pages=json.loads((ref/'block-pages.json').read_text(encoding='utf-8'))
selected={s['image']for s in sheets}|{f'v010-complete/{p["name"]}.png'for p in pages}|{'v010-complete/water.png'}
art=[]
for name in sorted(selected):
    p=root/'art'/name;im=Image.open(p);alpha=im.getextrema()[-1]if im.mode=='RGBA'else None
    if any(s['image']==name for s in sheets):assert im.mode=='RGBA'and alpha[0]==0 and alpha[1]==255
    art.append(dict(file=name,width=im.width,height=im.height,mode=im.mode,alpha=alpha,sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
report=dict(generator='built-in image_gen; fallback authorization recorded in conversation',images=art,playerPoses=sum(len(s['records'])for s in sheets if s['kind']=='player'),enemyPoses=sum(len(s['records'])for s in sheets if s['kind']=='enemy'),blockCells=sum(len(p['records'])for p in pages),uniqueBlockIds=len({r['id']for p in pages for r in p['records']}),promptFiles=[str(p.relative_to(root))for p in out.glob('*prompt.txt')])
assert report['uniqueBlockIds']==108 and report['blockCells']<=128
(out/'asset-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print({k:v for k,v in report.items()if k not in ['images','promptFiles']})
principle='游戏内容、难度、规则'
handoffs=list(root.rglob('*HANDOFF*.md'));assert all(principle in p.read_text(encoding='utf-8-sig')for p in handoffs)
print('principles present in',len(handoffs),'handoffs')
