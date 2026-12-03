"""Build a local Windows portable preview. No Python/Node needed by the player."""
from pathlib import Path
import hashlib
import json
import shutil
import zipfile

ROOT=Path(__file__).resolve().parents[1]
DIST=ROOT/'dist'/'ContraHD-PC-v021'
DIST.mkdir(parents=True,exist_ok=True)
for item in (ROOT/'pc-runtime').iterdir():
    target=DIST/item.name
    if item.is_dir(): shutil.copytree(item,target,dirs_exist_ok=True)
    else: shutil.copy2(item,target)
if (DIST/'electron.exe').exists(): (DIST/'electron.exe').replace(DIST/'ContraHD.exe')
APP=DIST/'resources'/'app'
APP.mkdir(parents=True,exist_ok=True)
for name in ['main.cjs','preload.cjs','package.json']: shutil.copy2(ROOT/'pc-shell'/name,APP/name)
GAME=APP/'game'
(GAME/'pc-app').mkdir(parents=True,exist_ok=True)
for name in ['index.html','style.css','materials-v010.js','campaign-materials-v011.js','native-actors.js','campaign-actors-v011.js','combat-actors-v012.js','stage1-materials-v013.js','stage1-actors-v013.js','qa-stage1-v013.js','stage1-presentation-v014.js','stage1-surface-v016.js','campaign-whole-v020.js','campaign-actors-v020.js','campaign-presentation-v020.js','campaign-actors-v018.js','campaign-presentation-v018.js','audio.js','world.js','particles.js','game.js','qa-faithful-v009.js','qa-complete-v010.js']:
    shutil.copy2(ROOT/'pc-app'/name,GAME/'pc-app'/name)
for name in ['jp-core.js','vendor/jsnes.js','vendor/LICENSE-jsnes']:
    target=GAME/'playtest'/name;target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(ROOT/'playtest'/name,target)
for name in ['v001/accepted/title-menu-v001.png','v005-campaign/campaign-design-v005.png','v009-faithful/jungle-source-redraw-v009.png','v009-faithful/player-source-poses-v009.png','v009-faithful/enemy-source-poses-v009.png','v009-faithful/reference/stage1-opening-original.png','v009-faithful/reference/stage1-tiles.json','v009-faithful/reference/player-pose-map.json','v009-faithful/reference/enemy-pose-map.json']:
    target=GAME/'art'/name;target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(ROOT/'art'/name,target)
selected=['player-ground-0.png','player-special-fixed-0.png','player-water-0.png','player-final-0.png','player-terminal.png','terrain.png','forest.png','wall-guns.png','fixed-guns.png','water.png','terrain-extra.png','mountains.png','structures-0.png','structures-1.png','reference/actor-sheets.json','reference/block-pages.json','reference/blocks.json']
for name in selected:
    target=GAME/'art/v010-complete'/name;target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(ROOT/'art/v010-complete'/name,target)
# Selected production originals and source indexes for all eight stages.
campaign=ROOT/'art/v011-campaign'
actor_sheets=json.loads((campaign/'reference/actor-sheets.json').read_text(encoding='utf-8'))
art_files={s['image'].split('/',1)[1] for s in actor_sheets}
for index in ['background-pages','animated-tile-pages']:
    art_files.update(p['name']+'.png' for p in json.loads((campaign/f'reference/{index}.json').read_text(encoding='utf-8')))
art_files.update('reference/'+name+'.json' for name in ['actor-sheets','background-pages','background-records','animated-tile-pages','animated-tile-records'])
for name in sorted(art_files):
    target=GAME/'art/v011-campaign'/name;target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(campaign/name,target)
# New combat artwork and exact source-state index.
combat=ROOT/'art/v012-combat'
for name in ['combat-0.png','combat-1.png','reference/actor-sheets.json']:
    target=GAME/'art/v012-combat'/name;target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(combat/name,target)
# Stage-one redraw and input-only acceptance replay.
stage1=ROOT/'art/v013-stage1'
for name in ['terrain.png','forest.png','terrain-extra.png','mountains.png','water.png','native-18.png','reference/actor-sheets.json','reference/player-sheets.json','reference/foliage-variants.json']:
    target=GAME/'art/v013-stage1'/name;target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(stage1/name,target)
for name in ['stage1-clear-portrait.png','life-medal.svg','reference/cinematic-states.json','reference/hud-signature.json','reference/cinematic-glyphs.json']:
    target=GAME/'art/v014-presentation'/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/'art/v014-presentation'/name,target)
for name in ['rock.png','forest.png','grass.png','mountain.png','wall-guns.png','fixed-guns.png']:
    target=GAME/'art/v015-continuity'/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/'art/v015-continuity'/name,target)
target=GAME/'art/v016-scene/grass-rock.png';target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/'art/v016-scene/grass-rock.png',target)
# Whole-scene originals and their source-coordinate/pose indexes.
shutil.copytree(ROOT/'art/v018-worlds',GAME/'art/v018-worlds',dirs_exist_ok=True)
shutil.copytree(ROOT/'art/v019-hangar',GAME/'art/v019-hangar',dirs_exist_ok=True)
shutil.copytree(ROOT/'art/v020-audit',GAME/'art/v020-audit',dirs_exist_ok=True)
review=json.loads((ROOT/'art/v020-audit/review-index.json').read_text(encoding='utf-8'))
review_files={row[k] for row in review for k in ['before','after','native'] if k in row}
review_files.update('final/'+mode+'/'+mode+'-report.json' for mode in ['routes','actions','two-player','snapshots','settings','presentation','mechanisms'])
review_files.add('assets-report.json')
for name in sorted(review_files):
    target=GAME/'verification-v020'/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/'verification-v020'/name,target)
for name in ['HANDOFF.md','AGENTS.md']: shutil.copy2(ROOT/name,GAME/name)
for name in ['tools/stage-1.json','verification-v013/source/final-replay.json']:
    target=GAME/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/name,target)
# Fixtures retained for the later concentrated acceptance run.
for folder in ['fixtures-v006','fixtures-v007']:
    shutil.copytree(ROOT/'tools'/folder,GAME/'tools'/folder,dirs_exist_ok=True)
rom=ROOT.parent/'contra80s/local-roms/Contra-Japan-source.nes'
assert hashlib.sha1(rom.read_bytes()).hexdigest()=='376836361f404c815d404e1d5903d5d11f4eff0e'
(APP/'private').mkdir(exist_ok=True)
shutil.copy2(rom,APP/'private/local-game.nes')
shutil.copy2(ROOT/'PC-README.txt',DIST/'先读我.txt')
shutil.copy2(ROOT/'build-cache/electron-source.json',DIST/'runtime-source.json')
archive=ROOT/'dist/ContraHD-PC-v021.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for file in DIST.rglob('*'):
        if file.is_file(): z.write(file,Path(DIST.name)/file.relative_to(DIST))
result={'exe':str(DIST/'ContraHD.exe'),'zip':str(archive),'zip_bytes':archive.stat().st_size,'sha256':hashlib.sha256(archive.read_bytes()).hexdigest()}
(ROOT/'dist/build-v021.json').write_text(json.dumps(result,indent=2),encoding='utf-8')
print(json.dumps(result,indent=2))
