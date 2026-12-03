from pathlib import Path
import hashlib,json,zipfile,re,shutil
R=Path(__file__).resolve().parents[1];V=R/'verification-v036-mobile';W=R/'verification-v036';PC=R/'dist/ContraHD-PC-v036';S=PC/'resources/app/game';B=R/'dist/ContraHD-PC-v035/resources/app/game'
read=lambda p:json.loads(p.read_text(encoding='utf-8'));sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
tests={}
for mode in ['mechanisms','snapshots','deep','focused','settings','base4-actions']:
 d=read(W/'release'/mode/(mode+'-report.json'));assert d['nativeParityPassed'] and d['visualCoveragePassed'],mode
 assert not d['inspection']['fallbacks'] and not d['inspection']['bounds'],mode
 tests[mode]=d
for name,p in [('layouts',W/'release/layouts/layouts-report.json'),('waterfall',W/'waterfall-final/report.json'),('practice',V/'practice-all/report.json'),('touch',V/'touch-v036/report.json'),('recovery',V/'mobile-hd-fail/report.json'),('pc',W/'pc-package/pc-verification.json'),('parity',V/'native-transpile-parity.json')]:
 d=read(p);assert d['passed'],name;tests[name]=d
d=tests['layouts'];assert len(d['cases'])==96 and len(d['eraserCases'])==192 and len(d['alphaCases'])==10 and len(d['lineCases'])==96
assert d['coreUnchanged'] and all(c['passed'] for c in d['lineCases']) and all(c['staleOverlayPixels']==0 for c in d['eraserCases'])
negative=read(W/'v035-negative/layouts/layouts-report.json');assert not negative['passed'] and any(not c['passed'] for c in negative['lineCases'])
assert len(tests['deep']['cases'])==217 and tests['deep']['nativeFrames']==434
assert tests['waterfall']['frames']==5069 and tests['waterfall']['presentationChecksPassed'] and tests['waterfall']['rockHits'][-1]['to']==2
assert len(tests['practice']['stages'])==8 and tests['parity']['pairedFrames']==1400
assert 'BUILD SUCCESSFUL' in (V/'android-build.log').read_text(encoding='utf-8')
apk=R/'dist/ContraHD-Android-v036-99Lives.apk';manifest=read(V/'asset-manifest.json')
with zipfile.ZipFile(apk) as z:
 expected={'assets/www/'+f['path'] for f in manifest['files']};actual={n for n in z.namelist() if n.startswith('assets/www/') and not n.endswith('/')};assert expected==actual
 for f in manifest['files']:assert hashlib.sha256(z.read('assets/www/'+f['path'])).hexdigest()==f['sha256'],f['path']
 assert b'0.36' in z.read('assets/www/pc-app/index.html')
 assert not any('distant-scenery-' in n or 'v027-depth' in n or 'v028-stage-identity' in n for n in actual)
cert='98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae';sig=(V/'apk-signature.txt').read_text(encoding='utf-16');assert 'Verifies' in sig and cert in sig.lower()
badging=(V/'apk-badging.txt').read_text(encoding='utf-16');assert "versionCode='36'" in badging and "versionName='0.36-99-mobile'" in badging and "name='local.contrahd.playtest'" in badging
for p in B.rglob('*'):
 if p.is_file() and p.relative_to(B).as_posix() not in ['AGENTS.md','HANDOFF.md','pc-app/index.html','pc-app/campaign-whole-v020.js']:
  assert p.read_bytes()==(S/p.relative_to(B)).read_bytes(),str(p)
for name in ['pc-app/campaign-whole-v020.js','pc-app/campaign-actors-v020.js','pc-app/game.js','playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/practice-ready-v031.js']:
 f=next(f for f in manifest['files'] if f['path']==name);assert f['pre_transform_sha256']==sha(R/name)==sha(S/name),name
rom=PC/'resources/app/private/local-game.nes';assert rom.read_bytes()==(R/'dist/ContraHD-PC-v035/resources/app/private/local-game.nes').read_bytes()==(R.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes()
assert next(f['sha256'] for f in manifest['files'] if f['path']=='local-game.nes')==sha(rom)
frames=sum(tests[m]['nativeFrames'] for m in ['mechanisms','snapshots','deep','focused','settings','base4-actions'])+tests['waterfall']['frames'];assert frames==8289,frames
max_bend=max(c['maxBendOutputPixels'] for c in d['lineCases']);old_bend=max(c['maxBendOutputPixels'] for c in negative['lineCases'])
note=(R/'tools/NOTE_V036.md').read_text(encoding='utf-8')
result=f'''\n\n## v036 最终检查

v035 原包资源在新增的第七关 GPU 网格校准中复现非线性扭曲，最大线弯曲 {old_bend:.2f} 个输出像素。v036 最终手机版资源的 96 个布局通过同一校准，最大线弯曲 {max_bend:.4f} 个输出像素；这验证整图采样不再局部弯折，不代表画稿内全部形状与碰撞边界都已经美术验收。全部 96 个真实素材布局截图已留存，192 个全部/局部擦除、10 个基地透明合成用例通过。

最终资源与独立原版核心共 {frames:,} 帧 RAM、CPU、OAM、VRAM 及绘制只读对照通过，WebGL 无错误。覆盖 217 个真实检查点各 2 帧、第七关侧墙/叉子机关回放、既有状态快照、画面开关、此前漏图状态、第四关正常游戏动作及第三关 5,069 帧瀑布路线；真实检查点沿用此前仅按键探索取得的状态。不是新做了八关完整通关。落石原版可受击阶段 HP 5→4→3→2，等待阶段仍不可受击。

实际浏览器触屏八关选关、高清加载、多指操作、存读档、兼容回退及独立 PC 包入口检查通过。另有 1,400 帧移动语法转换前后核心对照。APK 版本 36、原包名/原证书、{len(manifest['files'])} 个资源逐字节校验；PC 压缩包逐文件核对。游戏、ROM、人物动作、控制映射和全部画稿相对 v035 字节相同。旧 APK、PC 包、视频、存档均保留。没有荣耀 WIN 真机测试，不宣称全部后期 BOSS 阶段、八关完整通关或所有美术问题已消除。全部不可变原则及 99 总生命唯一例外继续适用，完整原则见本文件上文。
'''
for p in [R/'AGENTS.md',R/'HANDOFF.md',W/'HANDOFF.md',V/'HANDOFF.md']:
 text=p.read_text(encoding='utf-8')
 if '## v036 最终检查' not in text:p.write_text(text+result,encoding='utf-8')
(PC/'本次测试.txt').write_text(note+result,encoding='utf-8')
archive=R/'dist/ContraHD-PC-v036-Windows.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(PC.rglob('*')):
  if p.is_file():z.write(p,p.relative_to(R/'dist').as_posix())
with zipfile.ZipFile(archive) as z:
 for p in PC.rglob('*'):
  if p.is_file():assert z.read(p.relative_to(R/'dist').as_posix())==p.read_bytes(),str(p)
report={'passed':True,'versionCode':36,'nativePairedFrames':frames,'assetCount':len(manifest['files']),'samePackageAndCertificate':True,'gameplayRomActorsControlsAndArtUnchanged':True,'oldGridMaxBendPixels':old_bend,'newGridMaxBendPixels':max_bend,'physicalAndroidTested':False,'fullCampaignClear':False,'allGeometryAccepted':False,'files':[{'path':str(p),'bytes':p.stat().st_size,'sha256':sha(p)} for p in [apk,archive]],'tests':tests}
(V/'delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8');(R/'dist/ContraHD-v036-SHA256.txt').write_text('\n'.join(f['sha256']+'  '+Path(f['path']).name for f in report['files'])+'\n',encoding='utf-8')
p=R/'launch-playtest.cmd';p.write_text(p.read_text(encoding='utf-8').replace('ContraHD-PC-v035','ContraHD-PC-v036'),encoding='utf-8')
print(json.dumps({k:report[k] for k in ['passed','versionCode','nativePairedFrames','oldGridMaxBendPixels','newGridMaxBendPixels','files']},ensure_ascii=False,indent=2),flush=True)
