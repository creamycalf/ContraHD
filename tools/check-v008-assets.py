from pathlib import Path
import hashlib,json
from PIL import Image
root=Path(__file__).resolve().parents[1]
assets=[]
for name in ['bill-rig-v008.png','enemy-rig-v008.png','jungle-backdrop-v008.png']:
    p=root/'art/v008-feedback'/name
    with Image.open(p) as im:
        item={'file':name,'width':im.width,'height':im.height,'mode':im.mode,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
        if 'A' in im.getbands():item['alpha_extrema']=im.getchannel('A').getextrema()
        assert im.size==(1774,887)
        assets.append(item)
report={'source':'Original candidates from build-cache/v008-generated-candidates; no regeneration or bitmap editing in this continuation.','prompt_record':'Full original prompts were not persisted by the previous chat. No prompt is reconstructed or claimed here.','assets':assets,'integration':'Runtime Canvas samples torso, pelvis, limbs and arms from originals. Prone, hit/death and sniper states retain existing authored artwork. Forest uses WebGL UV deformation.','review':'Original images and actual 1024x960 gameplay frames visually inspected.'}
(root/'art/v008-feedback/asset-checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(assets,indent=2))
