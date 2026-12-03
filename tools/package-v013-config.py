from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'tools/build_pc.py';s=p.read_text(encoding='utf-8').replace('ContraHD-PC-v012','ContraHD-PC-v013').replace('build-v012.json','build-v013.json')
s=s.replace("'combat-actors-v012.js','audio.js'","'combat-actors-v012.js','stage1-materials-v013.js','stage1-actors-v013.js','qa-stage1-v013.js','audio.js'")
anchor='# Fixtures retained for the later concentrated acceptance run.'
extra="""# Stage-one redraw and input-only acceptance replay.
stage1=ROOT/'art/v013-stage1'
for name in ['terrain.png','forest.png','terrain-extra.png','mountains.png','water.png','native-18.png','reference/actor-sheets.json']:
    target=GAME/'art/v013-stage1'/name;target.parent.mkdir(parents=True,exist_ok=True)
    shutil.copy2(stage1/name,target)
for name in ['tools/stage-1.json','verification-v013/source/final-replay.json']:
    target=GAME/name;target.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(ROOT/name,target)
"""
if '# Stage-one redraw' not in s:s=s.replace(anchor,extra+anchor)
p.write_text(s,encoding='utf-8')
p=ROOT/'pc-shell/package.json';s=p.read_text().replace('0.12.0','0.13.0');p.write_text(s,encoding='utf-8')
p=ROOT/'launch-playtest.cmd';s=p.read_text().replace('ContraHD-PC-v012','ContraHD-PC-v013');p.write_text(s,encoding='utf-8')
p=ROOT/'pc-app/index.html';s=p.read_text(encoding='utf-8').replace('v0.13 · 待集中测试','v0.13 · 第一关地图预览').replace('保留原版动作与地图布局。八关敌人、机关与 BOSS 高清资源已接入，待集中测试。','保留原版动作与地图布局。第一关地图更新，支持原版流程与八关练习入口。');p.write_text(s,encoding='utf-8')
print('Configured independent v013 package; old versions retained.')
