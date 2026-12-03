from pathlib import Path
import json,hashlib,zipfile
R=Path(__file__).resolve().parents[1];V=R/'verification-v034-mobile';W=R/'verification-v034';PC=R/'dist/ContraHD-PC-v034';apk=R/'dist/ContraHD-Android-v034-99Lives.apk'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
tests={}
for name,p in [('waterfall',W/'release/report.json'),('practice',V/'practice-all/report.json'),('touch',V/'touch-v034/report.json'),('pc',W/'pc-package/pc-verification.json'),('parity',V/'native-transpile-parity.json'),('layouts',W/'release/layouts/layouts-report.json')]:
 d=json.loads(p.read_text(encoding='utf-8'));assert d['passed'],name;tests[name]=d
d=json.loads((W/'release/settings/settings-report.json').read_text(encoding='utf-8'));assert d['nativeParityPassed'];tests['settings']=d
assert tests['waterfall']['frames']==5069 and tests['waterfall']['presentationChecksPassed']
assert tests['waterfall']['rockHits'][-1]['to']==2 and tests['waterfall']['platformCheckedPixels']>10000
assert len(tests['practice']['stages'])==8 and tests['parity']['pairedFrames']==1400
assert len(tests['layouts']['cases'])==96
assert 'BUILD SUCCESSFUL' in (V/'android-build.log').read_text(encoding='utf-8')
manifest=json.loads((V/'asset-manifest.json').read_text(encoding='utf-8'))
with zipfile.ZipFile(apk) as z:
 expected={'assets/www/'+f['path'] for f in manifest['files']};actual={n for n in z.namelist() if n.startswith('assets/www/') and not n.endswith('/')};assert expected==actual
 for f in manifest['files']:assert hashlib.sha256(z.read('assets/www/'+f['path'])).hexdigest()==f['sha256'],f['path']
 assert b'0.34' in z.read('assets/www/pc-app/index.html')
 assert not any('distant-scenery-' in n or 'v027-depth' in n or 'v028-stage-identity' in n for n in actual)
certificate='98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae'
s=(V/'apk-signature.txt').read_text(encoding='utf-16');assert 'Verifies' in s and certificate in s.lower()
s=(V/'apk-badging.txt').read_text(encoding='utf-16');assert "versionCode='34'" in s and "versionName='0.34-99-mobile'" in s and "name='local.contrahd.playtest'" in s
base=R/'dist/ContraHD-PC-v033/resources/app/game';current=PC/'resources/app/game'
for name in ['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/game.js','pc-app/practice-ready-v031.js']:
 assert (R/name).read_bytes()==(base/name).read_bytes()==(current/name).read_bytes(),name
for name in ['pc-app/native-actors.js','pc-app/campaign-actors-v011.js','pc-app/campaign-whole-v020.js']:
 f=next(f for f in manifest['files'] if f['path']==name);assert f['pre_transform_sha256']==sha(R/name)==sha(current/name),name
for p in (base/'art').rglob('*'):
 if p.is_file():assert p.read_bytes()==(current/'art'/p.relative_to(base/'art')).read_bytes(),str(p)
note=(R/'tools/NOTE_V034.md').read_text(encoding='utf-8')
result='\n\nv034 最终测试：实际手机版资源的第三关原版输入/旧存档对照共 5,069 帧通过，RAM/OAM/VRAM 一致，绘制不改完整原版状态，WebGL 无错误。原先复现的流水旧叠层计数为 0，移动平台 10,130 个应为实心的高清像素无缺口。原版落石射击在第137/142/144帧分别将HP从5扣到4、3、2；等待状态不接收子弹，未改命中规则。八关实际触屏选关/高清加载、触控/存读档、独立PC包、1400帧移动核心转换、96项离线布局及画面开关检查通过。安卓版本34、原包名/原证书、276项APK资源校验通过。96项布局不是实际通关，当前路线仅到第三关中段；未做荣耀WIN真机验证，不宣称第三关或八关完整通关、美术验收完成。上述不可变原则及99命唯一例外继续有效。\n'
for p in [R/'AGENTS.md',R/'HANDOFF.md',W/'HANDOFF.md',V/'HANDOFF.md']:
 s=p.read_text(encoding='utf-8')
 if 'v034 最终测试：' not in s:p.write_text(s+result,encoding='utf-8')
(PC/'本次测试.txt').write_text(note+result,encoding='utf-8')
archive=R/'dist/ContraHD-PC-v034-Windows.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for p in sorted(PC.rglob('*')):
  if p.is_file():z.write(p,p.relative_to(R/'dist').as_posix())
with zipfile.ZipFile(archive) as z:
 for p in PC.rglob('*'):
  if p.is_file():assert z.read(p.relative_to(R/'dist').as_posix())==p.read_bytes(),str(p)
report={'passed':True,'versionCode':34,'targetStage':3,'samePackageAndCertificate':True,'nativeCoreAndGameplayUnchanged':True,'artFilesUnchanged':True,'assetCount':len(manifest['files']),'physicalAndroidTested':False,'stage3FullClear':False,'allTextureErrorsResolved':False,'files':[{'path':str(p),'bytes':p.stat().st_size,'sha256':sha(p)} for p in [apk,archive]],'tests':tests}
(V/'delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
(R/'dist/ContraHD-v034-SHA256.txt').write_text('\n'.join(f["sha256"]+'  '+Path(f['path']).name for f in report['files'])+'\n',encoding='utf-8')
p=R/'launch-playtest.cmd';p.write_text(p.read_text(encoding='utf-8').replace('ContraHD-PC-v033','ContraHD-PC-v034'),encoding='utf-8')
print(json.dumps({k:report[k] for k in ['passed','versionCode','assetCount','files','physicalAndroidTested']},ensure_ascii=False,indent=2))
