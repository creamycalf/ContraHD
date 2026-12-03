"""Production inventory only: no emulation, gameplay input or image alteration."""
from pathlib import Path
from PIL import Image
import hashlib,json
ROOT=Path(__file__).resolve().parents[1];art=ROOT/'art/v012-combat'
pages=json.loads((art/'reference/actor-sheets.json').read_text(encoding='utf-8'))
selected=json.loads((art/'selected-originals.json').read_text(encoding='utf-8'))
report={'kind':'production-resource-inventory','gameplayTests':'deferred at user request','generator':'built-in image_gen; style-transfer and background-extraction','files':[]}
for page,selection in zip(pages,selected):
    file=art/selection['file'];raw=file.read_bytes();im=Image.open(file)
    assert im.size==(1254,1254) and im.mode=='RGBA'
    assert im.getchannel('A').getextrema()==(0,255)
    assert raw==Path(selection['generator_original']).read_bytes()
    for key in ['prompt','cleanup_prompt']:assert (art/selection[key]).is_file()
    row={**selection,'sha256':hashlib.sha256(raw).hexdigest(),'bytes':len(raw),'width':im.width,'height':im.height,'alpha_extrema':[0,255],'frames':[]}
    for r in page['records']:
        i=r['cell'];alpha=im.getchannel('A').crop((round(i%4*im.width/4),round(i//4*im.height/4),round((i%4+1)*im.width/4),round((i//4+1)*im.height/4)))
        threshold=r['alphaBoundsThreshold'];box=alpha.point(lambda v:255 if v>threshold else 0).getbbox();assert box
        assert box[0]>0 and box[1]>0 and box[2]<alpha.width and box[3]<alpha.height
        if r['code']==0x3a:assert .9<(box[2]-box[0])/(box[3]-box[1])<1.1
        assert all(len(p['hashes'])==2 for p in r['parts'])
        row['frames'].append({'index':r['index'],'config':r['config'],'code':r['code'],'native_bounds':r['bounds'],'crop_alpha_threshold':threshold,'crop_bounds':box})
    report['files'].append(row)
core=ROOT/'playtest/jp-core.js';backup=ROOT/'build-cache/before-v012/jp-core.js'
assert core.read_bytes()==backup.read_bytes()
report['native_adapter_unchanged']=True
report['native_adapter_sha256']=hashlib.sha256(core.read_bytes()).hexdigest()
report['unique_states']=sum(len(p['records']) for p in pages)
assert report['unique_states']==30
(art/'production-manifest.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='files'},ensure_ascii=False))
