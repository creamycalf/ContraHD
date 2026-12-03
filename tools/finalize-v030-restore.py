from pathlib import Path
import json,shutil,zipfile,hashlib

R=Path(__file__).resolve().parents[1];V=R/'verification-v030'
appearance=json.loads((V/'appearance-check.json').read_text(encoding='utf-8'))
startup=json.loads((V/'pc-normal/report.json').read_text(encoding='utf-8'))
assert appearance['passed'] and len(appearance['checks'])==10
assert startup['passed']
package=R/'dist/ContraHD-PC-v030';game=package/'resources/app/game'
baseline=R/'dist/ContraHD-PC-v025/resources/app/game'
renderer=R/'pc-app/campaign-whole-v020.js'
assert renderer.read_bytes()==(baseline/'pc-app/campaign-whole-v020.js').read_bytes()==(game/'pc-app/campaign-whole-v020.js').read_bytes()
for p in (R/'pc-app').iterdir():
    if p.is_file():assert p.read_bytes()==(game/'pc-app'/p.name).read_bytes(),p.name
unchanged=['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/campaign-actors-v020.js','pc-app/campaign-presentation-v020.js','pc-app/environment-v025.js']
for name in unchanged:
    assert (R/name).read_bytes()==(game/name).read_bytes()==(R/'dist/ContraHD-PC-v029/resources/app/game'/name).read_bytes(),name
index=(game/'pc-app/index.html').read_text(encoding='utf-8')
assert 'distant-scenery-' not in index and 'id="depth"' not in index
assert 'distantScenery' not in renderer.read_text(encoding='utf-8')
assert not (game/'art/v027-depth').exists() and not (game/'art/v028-stage-identity').exists()
summary='\n\nv030 最终核验：与 v025 添加远景前的高清版对照了八关入口、第一关棕榈林和关底，共10个相同存档状态，地图图层逐像素相同；完整原版状态保持不变、WebGL无错误。真实鼠标点击开始、99条初始总生命、推进及存读档通过。新增远景资源/脚本不再请求，远景选项和独立雪松叠层不再启用；当前人物、敌人、BOSS、环境动态、模拟核心文件与 v029 逐字节相同。新增试验图未进入恢复版安装目录，旧文件和旧包保留。仅交付电脑版恢复包，本轮不改安卓包，不宣称八关完整通关验收或荣耀WIN真机验证。\n'
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name;t=p.read_text(encoding='utf-8')
    if 'v030 最终核验：' not in t:p.write_text(t+summary,encoding='utf-8')
    shutil.copy2(p,game/name)
p=V/'HANDOFF.md';t=p.read_text(encoding='utf-8')
if 'v030 最终核验：' not in t:p.write_text(t+summary,encoding='utf-8')
archive=R/'dist/ContraHD-PC-v030.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
    for p in package.rglob('*'):
        if p.is_file():z.write(p,p.relative_to(package.parent))
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
p=R/'launch-playtest.cmd';p.write_text(p.read_text().replace('ContraHD-PC-v029','ContraHD-PC-v030'))
manifest=json.loads((V/'restore-manifest.json').read_text(encoding='utf-8'))
manifest.update(passed=True,appearanceChecks=appearance['checks'],startupChecks=startup['checks'],archive=str(archive),bytes=archive.stat().st_size,sha256=hashlib.sha256(archive.read_bytes()).hexdigest(),fullPlaythrough=False,physicalAndroidTested=False)
(V/'delivery.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'passed':True,'appearanceChecks':len(appearance['checks']),'allFullFramesMatch':all(c['fullFrameMatchesOriginalHD'] for c in appearance['checks']),'archive':str(archive),'bytes':manifest['bytes'],'sha256':manifest['sha256']},ensure_ascii=False,indent=2))
