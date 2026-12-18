from pathlib import Path
import shutil
target=Path('build-cache/mobile147/assets')
shutil.copytree('build-cache/mobile146/assets',target,dirs_exist_ok=True)
for n in ['fast-assets-v047.js','new-art-trial.js']:
 shutil.copy2(Path('pc-app',n),target/'www/pc-app'/n)

# Android packaging strips .gz. Keep the exact signed-off compressed bytes
# under a neutral suffix so the runtime digest and decompressor still agree.
import json, hashlib, gzip
entries=target/'www/art/v048-entries'
manifest=entries/'manifest.json'
data=json.loads(manifest.read_text('utf8'))
for record in data['entries']:
 name=record['file']
 payload=Path('art/v048-entries',name).read_bytes()
 assert hashlib.sha256(payload).hexdigest()==record['sha256']
 assert gzip.decompress(payload)==(entries/name[:-3]).read_bytes()
 record['file']=name[:-3]+'.bin'
 (entries/record['file']).write_bytes(payload)
manifest.write_text(json.dumps(data,separators=(',',':')),'utf8')
