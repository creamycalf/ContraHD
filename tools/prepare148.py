from pathlib import Path
import shutil
target=Path('build-cache/mobile148/assets')
shutil.copytree('build-cache/mobile147/assets',target,dirs_exist_ok=True)
for n in ['campaign-whole-v020.js','performance-v048.js','visual-v075.js']:
 shutil.copy2(Path('pc-app',n),target/'www/pc-app'/n)
