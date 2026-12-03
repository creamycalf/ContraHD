from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1];pc=R/'pc-app';Q=R/'verification-v050';Q.mkdir(exist_ok=True)
def sibling(source,dest,replacements):
 text=(R/source).read_text(encoding='utf8')
 for before,after in replacements:text=text.replace(before,after)
 (R/dest).write_text(text,encoding='utf8')
sibling('pc-app/music-v049.js','pc-app/music-v050.js',[('v049-music','v050-music'),('Original-score symphonic rock.','Original-score sampled guitar rock.')])
sibling('pc-app/flow-v049.js','pc-app/flow-v050.js',[('交响摇滚','热血摇滚')])
sibling('pc-app/game-modern-v049.js','pc-app/game-modern-v050.js',[("version:'0.49.0'","version:'0.50.0'")])
sibling('pc-app/preview-v049.html','pc-app/preview-v050.html',[('v0.49 · 热血交响摇滚','v0.50 · 热血吉他摇滚'),('music-v049.js','music-v050.js'),('flow-v049.js','flow-v050.js'),('game-modern-v049.js','game-modern-v050.js')])
sibling('tools/ui-modern-v049.cjs','tools/ui-modern-v050.cjs',[('v0.49','v0.50')])
sibling('tools/check-music-v049.cjs','tools/check-music-v050.cjs',[('v049','v050'),('music049','music050')])
sibling('tools/measure-music-v049.py','tools/measure-music-v050.py',[("Q=R/'verification-v049'","Q=R/'verification-v050'"),("['048','049']","['049','050']")])
shutil.copy2(R/'build-cache/music-v050/GeneralUser-GS-LICENSE.txt',R/'art/v050-music/GeneralUser-GS-LICENSE.txt')
preview=R/'art/v050-music/第一关-热血吉他摇滚试听.wav'
if preview.exists():shutil.move(str(preview),str(Q/preview.name))
draft=R/'art/v050-music/stage-1-preview-manifest.json'
if draft.exists():shutil.move(str(draft),str(Q/'stage-1-preview-before-master.json'))
print('Prepared v050 guitar-rock entry and checks, preserved v049.')
