from pathlib import Path
from PIL import Image
import json,hashlib,shutil
R=Path(__file__).resolve().parents[1];art=R/'art/v015-continuity';records=json.loads((art/'selected-originals.json').read_text(encoding='utf-8'))
for r in records:
 original=Path(r['original']);target=art/(r['name']+'.png');shutil.copy2(original,target);im=Image.open(target);r.update(file=target.name,width=im.width,height=im.height,mode=im.mode,sha256=hashlib.sha256(target.read_bytes()).hexdigest(),prompt=r['name']+'-prompt.txt');assert im.width>=1000 and im.height>=500
 if r['name']in ['wall-guns','fixed-guns']:assert im.width==im.height
(art/'production-manifest.json').write_text(json.dumps(dict(generator='built-in image_gen',originals_byte_identical=True,files=records),ensure_ascii=False,indent=2),encoding='utf-8');print([(r['name'],r['width'],r['height'])for r in records])
