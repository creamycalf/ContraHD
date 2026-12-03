from pathlib import Path
from PIL import Image
import shutil,json,hashlib
ROOT=Path(__file__).resolve().parents[1]
ART=ROOT/'art/v006-actors'
ART.mkdir(exist_ok=True)
SOURCE=Path('C:/Users/Administrator/.codex/generated_images/01a1f467-d459-7e72-9cf8-06528632a635')
files={
 'bill-death-water-v006.png':'exec-a2552669-8e41-4d87-9e35-989e967969a2.png',
 'soldiers-v006.png':'exec-81555f47-874d-473c-8412-3039b5fd3b3a.png',
 'turrets-v006.png':'exec-06bc3ea0-aaa7-435c-95c2-787f969ed15f.png',
 'bill-tuck-v006.png':'exec-c80e0880-4aaf-4976-a8fb-e380a9566c84.png',
}
for target,source in files.items():shutil.copy2(SOURCE/source,ART/target)
checks=[]
for file in ART.glob('*.png'):
 im=Image.open(file);alpha=im.getchannel('A');checks.append({'file':file.name,'size':im.size,'mode':im.mode,'alpha':alpha.getextrema(),'corner':alpha.getpixel((0,0)),'sha256':hashlib.sha256(file.read_bytes()).hexdigest()})
(ART/'asset-checks.json').write_text(json.dumps(checks,indent=2),encoding='utf-8')
print(json.dumps(checks,indent=2))
