from pathlib import Path
from PIL import Image
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];D=R/'art/v027-depth';D.mkdir(exist_ok=True)
S=Path(r'C:\Users\Administrator\.codex\generated_images\01a1fc9e-b06d-7331-b559-518bb41b46d2\exec-44dec20b-e3c1-420f-ba2b-179e36f0895e.png')
im=Image.open(S);print({'dimensions':im.size,'format':im.format})
assert im.width>=1536 and im.height>=1024 and im.width%2==0 and im.height%2==0
shutil.copy2(S,D/'environment-atlas.png')
manifest={'source':'built-in image_gen, previously authorized fallback after AutoDoubao connection refused','original':str(S),'path':'environment-atlas.png','dimensions':list(im.size),'sha256':hashlib.sha256(S.read_bytes()).hexdigest(),'originalBytesPreserved':True,'layout':{'jungle':[0,0,0.5,0.5],'snow':[0.5,0,0.5,0.5],'industrial':[0,0.5,0.5,0.5],'alien':[0.5,0.5,0.5,0.5]},'review':'Four clean equal quadrants, no text/actors/UI. Continuous jungle valley, snow forest, machine hall and organic cavern. Background only: no intended playable geometry; existing platforms and mechanisms remain separate. Runtime Canvas crops quadrants; original image unchanged.'}
(D/'production-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
pages=json.loads((R/'art/v010-complete/reference/block-pages.json').read_text(encoding='utf-8'))
print('Pages:',[(p['name'],len(p.get('records',[]))) for p in pages])
for stage in [4,5,6,7]:
 p=R/f'art/v011-campaign/reference/stage-{stage+1}.json'
 if p.exists(): print(p.name,list(json.loads(p.read_text()).keys()))
