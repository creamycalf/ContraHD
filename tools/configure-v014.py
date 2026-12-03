from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
p=R/'pc-app/game.js';s=p.read_text(encoding='utf-8')
s=s.replace('actors=new StageOneActorPresenter(),surface=', 'actors=new StageOneActorPresenter(),presentation=new StageOnePresentation(),surface=')
s=s.replace('actors.player(ctx,nes)}}}', 'actors.player(ctx,nes);presentation.drawHUD(ctx,nes,actors)}}else if(showHD)presentation.drawCinematic(ctx,nes,lastFrameBuffer)}')
s=s.replace('nes.ppu.hdEntitySet=()=>actors.hiddenEntities(nes,showHD);','nes.ppu.hdEntitySet=()=>actors.hiddenEntities(nes,showHD);nes.ppu.hdSpriteIndices=()=>presentation.hiddenIndices(nes);')
s=s.replace('renderer.init(),actors.init()]','renderer.init(),actors.init(),presentation.init()]')
p.write_text(s,encoding='utf-8')
p=R/'pc-app/index.html';s=p.read_text(encoding='utf-8').replace('v0.13 · 第一关地图预览','v0.14 · 第一关高清联调').replace('<script src="game.js">','<script src="stage1-presentation-v014.js"></script><script src="game.js">').replace('高清人物与战斗特效','高清人物、特效与过场').replace('第一关地图更新，支持原版流程与八关练习入口。','第一关地图、人物与过场联调，支持原版流程与八关练习入口。');p.write_text(s,encoding='utf-8')
p=R/'pc-shell/package.json';d=json.loads(p.read_text());d['version']='0.14.0';p.write_text(json.dumps(d,indent=2,ensure_ascii=False),encoding='utf-8')
p=R/'launch-playtest.cmd';p.write_text(p.read_text(encoding='utf-8').replace('v013','v014'),encoding='utf-8')
p=R/'tools/build_pc.py';s=p.read_text(encoding='utf-8').replace('ContraHD-PC-v013','ContraHD-PC-v014').replace('build-v013.json','build-v014.json').replace("'qa-stage1-v013.js','audio.js'","'qa-stage1-v013.js','stage1-presentation-v014.js','audio.js'")
needle="for name in ['tools/stage-1.json','verification-v013/source/final-replay.json']:"
s=s.replace(needle,"for name in ['stage1-clear-portrait.png','life-medal.svg','reference/cinematic-states.json','reference/hud-signature.json','reference/cinematic-glyphs.json']:\n    target=GAME/'art/v014-presentation'/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/'art/v014-presentation'/name,target)\n"+needle)
p.write_text(s,encoding='utf-8')
print('v014 configured')
