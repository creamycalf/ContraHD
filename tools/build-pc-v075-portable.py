"""Rebuild v075 directly from portable sources; no v073 dist/cache dependency."""
from pathlib import Path
import json,shutil,hashlib,argparse
R=Path(__file__).resolve().parents[1];ap=argparse.ArgumentParser();ap.add_argument('--out',default='dist/ContraHD-PC-v075-rebuilt');args=ap.parse_args();P=(R/args.out).resolve()
assert P!=R and P.is_relative_to(R/'dist'),'Output must be a new folder inside dist'
assert not P.exists(),'Choose a new output folder; existing builds are never overwritten'
shutil.copytree(R/'pc-runtime',P);electron=P/'electron.exe';electron.rename(P/'ContraHD.exe')
app=P/'resources/app';G=app/'game';app.mkdir(parents=True,exist_ok=True)
for file,src in {'main.cjs':'main-v064-test99.cjs','preload.cjs':'preload-v059.cjs','campaign-store-v059.cjs':'campaign-store-v059.cjs','music-settings-v055.cjs':'music-settings-v055.cjs'}.items():shutil.copy2(R/'pc-shell'/src,app/file)
(app/'package.json').write_text(json.dumps({'name':'contra-hd-local','version':'0.75.0','main':'main.cjs','private':True}),encoding='utf8')
for record in json.loads((R/'mobile/runtime-files-v076.json').read_text('utf8')):
 rel=record['path'];src=R/rel
 if rel=='pc-app/index.html':src=R/'pc-app/preview-v075.html'
 override=R/'mobile/runtime-overrides-v075'/rel
 if override.is_file():src=override
 with src.open('rb') as f:assert hashlib.file_digest(f,'sha256').hexdigest()==record['sha256'],rel
 dst=G/rel;dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dst)
(app/'private').mkdir(exist_ok=True);shutil.copy2(R/'private/local-game.nes',app/'private/local-game.nes')
(P/'README.txt').write_text('魂斗罗HD PC075源码重建包。运行ContraHD.exe，保留整个文件夹。普通99命测试版，挑战3命，标题秘籍30命；八关开放。\n',encoding='utf8');print(P,flush=True)
