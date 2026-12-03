from pathlib import Path
import json,shutil,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[1];A=R/'art/v018-worlds';rows=json.loads((A/'selected-originals.json').read_text(encoding='utf-8'))
for r in rows:
 source=Path(r['source']);target=A/r['asset'];im=Image.open(source);assert min(im.size)>=700,r['name'];shutil.copy2(source,target);r.update(dimensions=list(im.size),sha256=hashlib.sha256(source.read_bytes()).hexdigest(),original_byte_identical=source.read_bytes()==target.read_bytes(),mode=im.mode,prompt=r['name']+'-prompt.txt',review='complete composition received; coordinate alignment pending')
report=dict(generator='built-in image_gen',autodoubao='MCP unavailable: connection refused; approved fallback retained',originals=rows,complete_map_masters=8,boss_rooms=2,geometry_accepted=False)
(A/'production-manifest.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps([{k:r[k]for k in ['name','dimensions','sha256']}for r in rows],indent=2))
