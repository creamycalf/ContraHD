from pathlib import Path
R=Path(__file__).resolve().parents[1]
p=R/'tools/build_pc.py';s=p.read_text(encoding='utf-8').replace('ContraHD-PC-v014','ContraHD-PC-v015').replace('build-v014.json','build-v015.json').replace("'stage1-presentation-v014.js','audio.js'","'stage1-presentation-v014.js','stage1-continuity-v015.js','audio.js'")
anchor="for name in ['tools/stage-1.json','verification-v013/source/final-replay.json']:"
assert anchor in s
s=s.replace(anchor,"for name in ['rock.png','forest.png','grass.png','mountain.png','wall-guns.png','fixed-guns.png']:\n    target=GAME/'art/v015-continuity'/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/'art/v015-continuity'/name,target)\n"+anchor);p.write_text(s,encoding='utf-8')
p=R/'tools/inspect-v015-package.cjs';s=(R/'tools/inspect-v014-package.cjs').read_text(encoding='utf-8').replace('ContraHD-PC-v014','ContraHD-PC-v015').replace('v014-packaged-load','v015-packaged-load').replace('v014-package-profile','v015-package-profile').replace('portraitStates:presentation.states.size','continuousReady:!!renderer.continuousGL,fixedGunRecipes:renderer.fixedGunSlots.size,continuousSizes:renderer.continuousArt.map(i=>[i.width,i.height]),portraitStates:presentation.states.size').replace('report.passed=report.ready','report.passed=report.continuousReady&&report.fixedGunRecipes>=23&&report.ready');p.write_text(s,encoding='utf-8')
print('v015 packaging tools configured')
