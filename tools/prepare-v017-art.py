from pathlib import Path
import shutil,json,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[1];B=R/'build-cache/before-v017'
if not B.exists():
 B.mkdir(parents=True)
 for name in ['pc-app','pc-shell','tools/build_pc.py','HANDOFF.md','README.md','PC-README.txt','AGENTS.md','launch-playtest.cmd','playtest/jp-core.js']:
  p=R/name;t=B/name;t.parent.mkdir(parents=True,exist_ok=True)
  if p.is_dir():shutil.copytree(p,t)
  else:shutil.copy2(p,t)
A=R/'art/v017-whole-map';origin=Path(r'C:\Users\Administrator\.codex\generated_images\01a1fc9e-b06d-7331-b559-518bb41b46d2\exec-c60f7296-38ad-4ee3-a9ef-02005a90de5a.png')
im=Image.open(origin);assert im.size==(1254,1254)
shutil.copy2(origin,A/'whole-level-master-draft.png')
manifest=dict(mode='built-in image_gen',asset='whole-level-master-draft.png',source=str(origin),dimensions=list(im.size),sha256=hashlib.sha256(origin.read_bytes()).hexdigest(),byte_identical=origin.read_bytes()==(A/'whole-level-master-draft.png').read_bytes(),status='complete-level-art-draft-not-runtime-approved',native_map='reference/stage1-jp-complete-native.png',requested_dimensions=[2816,2816],delivered_dimensions=[1254,1254],geometry_acceptance=False)
(A/'production-manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
print(json.dumps(manifest,indent=2))
