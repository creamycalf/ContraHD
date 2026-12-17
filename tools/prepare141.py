from pathlib import Path
import shutil,zipfile
root=Path(__file__).resolve().parents[1]
target=root/'build-cache/verified140'
with zipfile.ZipFile(root/'dist/ContraHD-Android-v0.139.apk',metadata_encoding='utf-8') as z:
 for name in z.namelist():
  if name.startswith('assets/') and not (target/name).exists():z.extract(name,target)
app=target/'assets/www/pc-app'
for name in ['campaign-whole-v020.js','states-v072.js','fx-claude.js','snow-scene-v080.js']:
 shutil.copy2(root/'pc-app'/name,app/name)
# SceneRenderer086 always replaces both snow slots with the 084 surface.
p=app/'states-v072.js'
s=p.read_text('utf8')
a=s.index("this.load(snowRoot+'stage-5-native-clean")
b=s.index('fetch(snowRoot+',a)
p.write_text(s[:a]+'null,null,'+s[b:].replace('this.snowOriginal062=snow;this.snowComposed062=far;','').replace('this.worldStages[4].image=far;',''),'utf8')
p=app/'snow-scene-v080.js'
p.write_text('class SceneRenderer080 extends SceneRenderer075 {}\n','utf8')
