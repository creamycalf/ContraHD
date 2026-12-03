from pathlib import Path
import shutil,json,hashlib,argparse
R=Path(__file__).resolve().parents[1];src=R/'dist/ContraHD-PC-v036';dst=R/'dist/ContraHD-PC-v038'
parser=argparse.ArgumentParser();parser.add_argument('--refresh',action='store_true',help='Refresh the unfinished v038 package during this development task');args=parser.parse_args()
assert src.is_dir() and (not dst.exists() or args.refresh),'Versioned package already exists; inspect before changing it'
if not dst.exists():shutil.copytree(src,dst)
game=dst/'resources/app/game';pc=game/'pc-app'
for name in ['unified-preview-v038.js','depth-preview-v037.js','combat-soft-v038.js','game-unified-v038.js','campaign-whole-v020.js']:
    shutil.copy2(R/'pc-app'/name,pc/name)
shutil.copy2(R/'pc-app/preview-v038.html',pc/'index.html')
shutil.copy2(R/'pc-app/preview-v038.html',pc/'preview-v038.html')
shutil.copytree(R/'art/v038-unified',game/'art/v038-unified',dirs_exist_ok=args.refresh)
p=dst/'resources/app/package.json';data=json.loads(p.read_text(encoding='utf-8'));data['version']='0.38.0';p.write_text(json.dumps(data,indent=2),encoding='utf-8')
files=['pc-app/index.html','pc-app/unified-preview-v038.js','pc-app/combat-soft-v038.js','pc-app/game-unified-v038.js','art/v038-unified/stage-1-clean.png','art/v038-unified/stage-1-master.png','art/v038-unified/stage-1-destroyed.png']
report=dict(package=str(dst),version='0.38.0',files={n:hashlib.sha256((game/n).read_bytes()).hexdigest() for n in files},stable_v036_preserved=True,android_built=False)
(R/'verification-v038/package.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps({'packaged':str(dst),'files':len(files)}),flush=True)
