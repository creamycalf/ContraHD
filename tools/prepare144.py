from pathlib import Path
from zipfile import ZipFile
import shutil
root=Path(__file__).resolve().parents[1]
target=root/'build-cache/mobile144'
with ZipFile(root/'dist/ContraHD-Android-v0.143.apk',metadata_encoding='utf-8') as z:
 for name in z.namelist():
  if name.startswith('assets/'):z.extract(name,target)
app=target/'assets/www/pc-app'
for name in ['campaign-whole-v020.js','campaign-v073-test99.js','scene-integration-v062.js','campaign-atmosphere-v043.js']:
 shutil.copy2(root/'pc-app'/name,app/name)
