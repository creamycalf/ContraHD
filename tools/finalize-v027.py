from pathlib import Path
import json,hashlib,zipfile,shutil,cv2
R=Path(__file__).resolve().parents[1]
checks=json.loads((R/'verification-v027/preview-check.json').read_text())
assert len(checks)==10 and all(c['unsafe']==0 and c['unchanged'] and c['reversible'] and c['webglError']==0 for c in checks)
tags=[target+'-'+fault for fault in ['normal','depth-art-missing','depth-tree-missing','depth-fail'] for target in ['pc','mobile']]
for tag in tags:
 report=json.loads((R/f'verification-v027/{tag}/report.json').read_text());assert report.get('passed'),report
scroll=json.loads((R/'verification-v027/scroll-preview.json').read_text());assert len(scroll)==4 and all(s['presentationStateUnchanged'] and s['lastOrigin']>s['firstOrigin'] and s['protectedPixelChanges']==0 for s in scroll)
video=R/'dist/v027-previews/depth-before-after.mp4';v=cv2.VideoCapture(str(video));media={'width':int(v.get(3)),'height':int(v.get(4)),'fps':v.get(5),'frames':int(v.get(7))};v.release();assert media=={'width':1280,'height':660,'fps':15.0,'frames':480},media
apk=R/'dist/ContraHD-Android-v027-99Lives.apk';assert apk.exists()
assert 'BUILD SUCCESSFUL' in (R/'verification-v027-mobile/android-build.log').read_text(encoding='utf-16')
signature=(R/'verification-v027-mobile/apk-signature.txt').read_text(encoding='utf-16');assert '98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae' in signature.lower() and 'Verifies' in signature
assert "versionCode='27'" in (R/'verification-v027-mobile/apk-badging.txt').read_text(encoding='utf-16')
source=R/'pc-app';pc=R/'dist/ContraHD-PC-v027/resources/app/game'
assert all((pc/'pc-app'/p.name).read_bytes()==p.read_bytes() for p in source.iterdir() if p.is_file())
manifest=json.loads((R/'verification-v027-mobile/asset-manifest.json').read_text())
with zipfile.ZipFile(apk) as z:
 for item in manifest['files']:assert hashlib.sha256(z.read('assets/www/'+item['path'])).hexdigest()==item['sha256'],item['path']
for p in (R/'pc-app').glob('*.js'):
 entry=next(f for f in manifest['files'] if f['path']=='pc-app/'+p.name);assert entry['pre_transform_sha256']==hashlib.sha256(p.read_bytes()).hexdigest(),p.name
for name in ['playtest/jp-core.js','playtest/vendor/jsnes.js']:
 original=hashlib.sha256((R/name).read_bytes()).hexdigest();entry=next(f for f in manifest['files'] if f['path']==name);assert entry['pre_transform_sha256']==original
asset=R/'art/v027-depth/environment-atlas.png';provenance=json.loads((asset.parent/'production-manifest.json').read_text(encoding='utf-8'));assert hashlib.sha256(asset.read_bytes()).hexdigest()==provenance['sha256'];assert asset.read_bytes()==Path(provenance['original']).read_bytes();assert (pc/'art/v027-depth/environment-atlas.png').read_bytes()==asset.read_bytes()
tree=asset.parent/'snow-conifer.png';assert tree.read_bytes()==Path(provenance['snow_conifer']['original']).read_bytes();assert (pc/'art/v027-depth/snow-conifer.png').read_bytes()==tree.read_bytes()
note='''
v027 交付核验：十组同状态对照（八关入口、第一关 BOSS 场景及真实输入抵达的雪松区域）通过；完整原版状态不变、关闭后逐像素恢复，来源明确的地形材料、活动机关实体、原生保留精灵保护区无改动。第 1/5/7/8 关各 480 原版输入帧（8 秒）离线导出同帧对照，合计 32 秒无声预览；每个捕获帧核对完整原版状态，并抽查所有原生像素位置的受保护前景，改变数为 0，不作为全关通关录像。碰撞和触发 RAM 始终不写入，完整状态一致性验证规则不变；接触格包含地形和背景余量，后者可显示新远景，不以原版低分辨率像素遮罩覆盖高清地形。旧像素比较覆盖源材料区域、水面、机关实体与原生保留精灵；有意重绘的装饰雪松包围区域不纳入旧像素必须相同的比较，树木不参与碰撞且位于角色/敌人前景绘制之前。初稿只用碰撞格导致岩体空洞、整列遮挡造成平台下矩形旧背景、颜色分割造成树干断裂，均已撤回。最终按原始来源记录区分自然材料、工业/有机主体、远处装饰与活动机关，结合完整材质轮廓分离；同一新背景透过非实体的机关黑底、平台下空气与树木间隙，原地形和机关轮廓保留。雪地天空记录 0/59/60 及森林装饰改为新远景+独立透明雪松；雪松按 config 4 森林顶块 5/24/68 的原版世界坐标种植，根部接原有可视地面边界，随原版相机 100% 移动，远景 18%。雪松原件 1024×1536 RGBA、alpha 0–254，提示词/原件路径/哈希存 production-manifest.json，PNG 原件没有程序改写。最终四环境运行画面已抽帧目视复核。

PC 和移动触控模拟共八场景通过：正常开始、环境图片 404、独立雪松图片 404、远景绘制准备异常；四种条件均能开始、推进及存读档，正常条件验证新背景/雪松实际加载及菜单开关。模拟核心的 Babel 转换前哈希保持原文件；APK 中所有资产逐字节核对清单、release 编译/lint 与版本 27 同证书签名检查通过。APK/PC 包和对照视频在 dist，验证清单 verification-v027/delivery.json。荣耀 WIN 未连接真机，未完成八关全流程美术验收；不能据本轮技术检查称用户认可次世代效果。
'''
p=R/'HANDOFF.md';s=p.read_text(encoding='utf-8');
if 'v027 交付核验' not in s:p.write_text(s+'\n'+note,encoding='utf-8')
for name in ['HANDOFF.md','AGENTS.md']:shutil.copy2(R/name,pc/name)
p=R/'launch-playtest.cmd';p.write_text(p.read_text().replace('v026','v027'))
archive=R/'dist/ContraHD-PC-v027.zip';folder=R/'dist/ContraHD-PC-v027'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in folder.rglob('*'):
  if p.is_file():z.write(p,p.relative_to(folder.parent))
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
artifacts=[{'path':str(p.relative_to(R)),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in [archive,apk,video]]
result={'passed':True,'physicalAndroidTested':False,'allStagesFullPlaythrough':False,'sameStateChecks':checks,'startupTests':tags,'scroll':scroll,'video':media,'artifacts':artifacts,'generatedEnvironmentOriginal':str(asset),'promptFile':str(asset.parent/'generation-prompt.txt')}
(R/'verification-v027/delivery.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(artifacts,ensure_ascii=False))
