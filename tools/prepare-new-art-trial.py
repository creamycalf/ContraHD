"""Split local scene candidates into <=2048px assets for the mobile trial."""
from pathlib import Path
import json,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[1];out=R/'art/new-art-trial';out.mkdir(parents=True,exist_ok=True)
sources={1:'stage-1-aligned-preview.webp',2:'stage-2-draft.webp',3:'stage-3-draft.webp',4:'stage-4-draft.webp',5:'stage-5-draft.webp',6:'stage-6-retry-draft.webp',7:'stage-7-draft.webp',8:'stage-8-aligned-preview.webp'}
if (R/'art/structure-redraw/stage-2/screens/stage-2-metal-rim-v099.webp').exists():sources[2]='stage-2-metal-rim-v099.webp'
for stage in [1,8]:
 if (R/f'art/structure-redraw/stage-{stage}/screens/stage-{stage}-v100-preview.webp').exists():sources[stage]=f'stage-{stage}-v100-preview.webp'
stages=[]
for stage,name in sources.items():
 source=R/f'art/structure-redraw/stage-{stage}/screens/{name}';im=Image.open(source).convert('RGB');parts=[];folder=out/f'stage-{stage}';folder.mkdir(exist_ok=True)
 for y in range(0,im.height,2048):
  for x in range(0,im.width,2048):
   box=[x,y,min(x+2048,im.width),min(y+2048,im.height)];file=folder/f'{x}-{y}.webp';im.crop(box).save(file,quality=98)
   parts.append(dict(file=file.relative_to(out).as_posix(),box=box))
 stages.append(dict(stage=stage,width=im.width,height=im.height,source=source.relative_to(R).as_posix(),sourceSHA256=hashlib.sha256(source.read_bytes()).hexdigest(),chunks=parts))
(out/'manifest.json').write_text(json.dumps(dict(status='候选',maximumAssetEdge=2048,stages=stages),ensure_ascii=False,indent=2),encoding='utf8');print([(s['stage'],len(s['chunks'])) for s in stages])
