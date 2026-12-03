from pathlib import Path
R=Path(__file__).resolve().parents[1]
p=R/'tools/build_pc.py';s=p.read_text(encoding='utf-8').replace('v015','v016').replace('stage1-continuity-v016.js','stage1-surface-v016.js')
# The six earlier originals remain live dependencies of the new renderer.
s=s.replace("GAME/'art/v016-continuity'","GAME/'art/v015-continuity'").replace("ROOT/'art/v016-continuity'","ROOT/'art/v015-continuity'")
needle="for name in ['tools/stage-1.json','verification-v013/source/final-replay.json']:"
assert needle in s
s=s.replace(needle,"target=GAME/'art/v016-scene/grass-rock.png';target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/'art/v016-scene/grass-rock.png',target)\n"+needle)
p.write_text(s,encoding='utf-8')
s=(R/'tools/inspect-v015-package.cjs').read_text(encoding='utf-8').replace('v015','v016')
s=s.replace('continuousSizes:renderer.continuousArt.map(i=>[i.width,i.height]),','continuousSizes:renderer.continuousArt.map(i=>[i.width,i.height]),newGrassSource:renderer.continuousArt[2].src,metalSlots:renderer.metalSlots.size,metalTileSlots:renderer.metalTileSlots.size,')
s=s.replace('report.passed=report.continuousReady','report.passed=report.newGrassSource.endsWith("/art/v016-scene/grass-rock.png")&&report.metalSlots>30&&report.metalTileSlots>30&&report.continuousReady')
(R/'tools/inspect-v016-package.cjs').write_text(s,encoding='utf-8')
s=(R/'tools/write-v015-review.py').read_text(encoding='utf-8').replace('verification-v015/review.html','verification-v016/review.html').replace('v014','v015').replace('v015 与 v015','v015 与 v016')
s=s.replace('v015 连续材质 / 机关修订','v016 场景衔接 / 金属光泽').replace('v015 旧画面','v015 旧画面').replace('第一关地图与固定机关对照','第一关场景与金属光泽对照')
s=s.replace("['固定机关','fixture-turret4routine3phase0-0-hd.png','turret4routine3phase0.png']","['固定机关','turret4routine3phase0.png','turret4routine3phase0.png']")
(R/'tools/write-v016-review.py').write_text(s,encoding='utf-8')
print('v016 build, package inspection and visual comparison scripts ready')
