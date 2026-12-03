from pathlib import Path
import json,hashlib,zipfile,shutil,cv2
R=Path(__file__).resolve().parents[1]
checks=json.loads((R/'verification-v026/preview-check.json').read_text())
assert len(checks)==8 and all(c['unsafe']==0 and c['unchanged'] and c['reversible'] and c['webglError']==0 for c in checks)
reports={}
for tag in ['pc-normal','mobile-normal','pc-depth-fail','mobile-depth-fail']:
 reports[tag]=json.loads((R/f'verification-v026/{tag}/report.json').read_text());assert reports[tag]['passed'],tag
scroll=json.loads((R/'verification-v026/scroll-preview.json').read_text());assert all(s['presentationStateUnchanged'] and s['lastOrigin']>s['firstOrigin'] for s in scroll)
video=R/'dist/v026-previews/depth-before-after.mp4';v=cv2.VideoCapture(str(video));media={'width':int(v.get(3)),'height':int(v.get(4)),'fps':v.get(5),'frames':int(v.get(7))};v.release();assert media=={'width':1280,'height':660,'fps':15.0,'frames':240},media
apk=R/'dist/ContraHD-Android-v026-99Lives.apk';assert apk.exists()
assert 'BUILD SUCCESSFUL' in (R/'verification-v026-mobile/android-build.log').read_text(encoding='utf-16')
signature=(R/'verification-v026-mobile/apk-signature.txt').read_text(encoding='utf-16');assert '98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae' in signature.lower()
source=R/'pc-app';pc=R/'dist/ContraHD-PC-v026/resources/app/game'
assert all((pc/'pc-app'/p.name).read_bytes()==p.read_bytes() for p in source.iterdir() if p.is_file())
manifest=json.loads((R/'verification-v026-mobile/asset-manifest.json').read_text())
with zipfile.ZipFile(apk) as z:
 for item in manifest['files']:
  assert hashlib.sha256(z.read('assets/www/'+item['path'])).hexdigest()==item['sha256'],item['path']
for p in (R/'pc-app').glob('*.js'):
 entry=next(f for f in manifest['files'] if f['path']=='pc-app/'+p.name);assert entry['pre_transform_sha256']==hashlib.sha256(p.read_bytes()).hexdigest(),p.name
for name in ['playtest/jp-core.js','playtest/vendor/jsnes.js']:
 original=hashlib.sha256((R/name).read_bytes()).hexdigest();entry=next(f for f in manifest['files'] if f['path']==name);assert entry['pre_transform_sha256']==original
note='''
v026 交付核验：8 关同状态开关对照中碰撞/机关保护区改动为 0，完整原版状态不变，关闭后逐像素恢复；2/3/4 关开关无画面差异。第一关与第五关各 480 帧真实控制器输入滚动片段组成 16 秒无声对照，显示同一帧的开启/关闭画面，不是新增通关录像。PC 与移动触控模拟的正常启动和可选远景准备失败共四场景通过，保留 99 命与存读档。安卓 release 编译/lint 与同证书签名检查通过；荣耀 WIN 未连接真机，未完成全部关卡全流程美术验收。录制中雪地树冠曾被天空遮罩误处理，最终已收紧到暗色空隙，视频重新导出并目视复核。
'''
p=R/'HANDOFF.md';s=p.read_text(encoding='utf-8');
if 'v026 交付核验' not in s:p.write_text(s+'\n'+note,encoding='utf-8')
for name in ['HANDOFF.md','AGENTS.md']:shutil.copy2(R/name,pc/name)
if (R/'verification-v026/error.txt').exists():shutil.move(R/'verification-v026/error.txt',R/'verification-v026/initial-server-mime-error.txt')
p=R/'launch-playtest.cmd';p.write_text(p.read_text().replace('v025','v026'))
archive=R/'dist/ContraHD-PC-v026.zip';folder=R/'dist/ContraHD-PC-v026'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for p in folder.rglob('*'):
  if p.is_file():z.write(p,p.relative_to(folder.parent))
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
artifacts=[{'path':str(p.relative_to(R)),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in [archive,apk,video]]
result={'passed':True,'physicalAndroidTested':False,'allStagesFullPlaythrough':False,'sameStateChecks':checks,'startupTests':list(reports),'scroll':scroll,'video':media,'artifacts':artifacts}
(R/'verification-v026/delivery.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8');print(json.dumps(artifacts,ensure_ascii=False))
