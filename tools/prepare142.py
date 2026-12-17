from pathlib import Path
from zipfile import ZipFile
import shutil
root=Path(__file__).resolve().parents[1]
target=root/'build-cache/mobile142'
with ZipFile(root/'dist/ContraHD-Android-v0.141.apk',metadata_encoding='utf-8') as z:
 for name in z.namelist():
  if name.startswith('assets/'):z.extract(name,target)
app=target/'assets/www/pc-app'
for name in ['states-v072.js','campaign-materials-v011.js','campaign-whole-v020.js','campaign-v073-test99.js','boot-v063.js','game-modern-v088.js']:
 shutil.copy2(root/'pc-app'/name,app/name)
p=app/'scene-stretch.js'
p.write_text(p.read_text('utf8').replace("x.imageSmoothingQuality='high'","x.imageSmoothingQuality='low'"),'utf8')
