"""Read-only production art inventory and dimensions/alpha checks, no repaint."""
from pathlib import Path
from PIL import Image
import json,hashlib
root=Path(__file__).resolve().parents[1];art=root/'art/v011-campaign';ref=art/'reference'
actors=json.loads((ref/'actor-sheets.json').read_text(encoding='utf-8'));background=json.loads((ref/'background-pages.json').read_text(encoding='utf-8'));animated=json.loads((ref/'animated-tile-pages.json').read_text(encoding='utf-8'))
files=[(p['image'].split('/',1)[1],'sprite',len(p['records']))for p in actors]+[(p['name']+'.png','background',len(p['records']))for p in background]+[(p['name']+'.png','animated',len(p['records']))for p in animated]
generated=Path('C:/Users/Administrator/.codex/generated_images/01a1fc9e-b06d-7331-b559-518bb41b46d2');originals={}
for p in generated.glob('*.png'):originals.setdefault(p.stat().st_size,[]).append(p)
report={'kind':'production-resource-inventory','gameplayTests':'deferred at user request','files':[]}
for name,kind,count in files:
    p=art/name;raw=p.read_bytes();digest=hashlib.sha256(raw).hexdigest();im=Image.open(p);assert im.size==(1254,1254),(name,im.size)
    r=dict(file=name,kind=kind,cells=count,width=im.width,height=im.height,mode=im.mode,bytes=len(raw),sha256=digest)
    prompts={'soldiers-fixed-0.png':'soldiers-fix-prompt.txt','waterfall-hazards-fixed-0.png':'waterfall-hazards-fix-prompt.txt','weapons-effects-fixed-1.png':'weapons-effects-fix-prompt.txt','base-hall-clean-0.png':'base-hall-clean-prompt.txt'}
    prompt=prompts.get(name,Path(name).stem+'-prompt.txt');assert (art/prompt).is_file(),prompt;r['prompt']=prompt
    if kind=='sprite':
        assert im.mode=='RGBA';r['alpha_extrema']=im.getchannel('A').getextrema();assert r['alpha_extrema']==(0,255)
        r['corner_alpha']=[im.getpixel(pt)[3]for pt in [(0,0),(1253,0),(0,1253),(1253,1253)]]
    for candidate in originals.get(len(raw),[]):
        if hashlib.sha256(candidate.read_bytes()).hexdigest()==digest:r['generator_original']=str(candidate);break
    report['files'].append(r)
report.update(sprite_sheets=len(actors),sprite_poses=sum(len(p['records'])for p in actors),background_sheets=len(background),background_cells=sum(len(p['records'])for p in background),animated_sheets=len(animated),animated_cells=sum(len(p['records'])for p in animated))
(art/'production-manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps({k:v for k,v in report.items()if k!='files'},ensure_ascii=False))
