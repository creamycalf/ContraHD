from pathlib import Path
import shutil, json
ROOT=Path(__file__).resolve().parents[1]
OLD=ROOT/'dist/ContraHD-PC-v026'
DEST=ROOT/'dist/ContraHD-PC-v027'
shutil.copytree(OLD,DEST,dirs_exist_ok=True)
APP=DEST/'resources/app'
shutil.copytree(ROOT/'art/v027-depth',APP/'game/art/v027-depth',dirs_exist_ok=True)
for path in (ROOT/'pc-app').iterdir():
    if path.is_file():shutil.copy2(path,APP/'game/pc-app'/path.name)
for name in ['main.cjs','preload.cjs','package.json']:
    shutil.copy2(ROOT/'pc-shell'/name,APP/name)
package=json.loads((APP/'package.json').read_text(encoding='utf-8'));package['version']='0.27.0'
(APP/'package.json').write_text(json.dumps(package,indent=2),encoding='utf-8')
for name in ['HANDOFF.md','AGENTS.md']:shutil.copy2(ROOT/name,APP/'game'/name)
if (ROOT/'PC-README-v027.txt').exists():shutil.copy2(ROOT/'PC-README-v027.txt',DEST/'先读我.txt')
print('PC v027 staged')
