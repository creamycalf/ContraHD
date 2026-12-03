from pathlib import Path
import json,hashlib,zipfile,shutil,re

R=Path(__file__).resolve().parents[1];V=R/'verification-v030-mobile';T=R/'build-cache/mobile-v030-assets/www'
apk=R/'dist/ContraHD-Android-v030-99Lives.apk'
assert apk.exists()
assert 'BUILD SUCCESSFUL' in (V/'android-build.log').read_text(encoding='utf-16')
signature=(V/'apk-signature.txt').read_text(encoding='utf-16')
cert='98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae'
assert 'Verifies' in signature and cert in signature.lower()
oldSignature=(R/'verification-v027-mobile/apk-signature.txt').read_text(encoding='utf-16')
assert cert in oldSignature.lower()
badging=(V/'apk-badging.txt').read_text(encoding='utf-16')
assert "name='local.contrahd.playtest'" in badging and "versionCode='30'" in badging and "versionName='0.30-99-mobile'" in badging
manifest=json.loads((V/'asset-manifest.json').read_text(encoding='utf-8'))
with zipfile.ZipFile(apk) as z:
    expected={'assets/www/'+item['path'] for item in manifest['files']}
    actual={name for name in z.namelist() if name.startswith('assets/www/') and not name.endswith('/')}
    assert actual==expected,{'missing':list(expected-actual),'unexpected':list(actual-expected)}
    for item in manifest['files']:
        assert hashlib.sha256(z.read('assets/www/'+item['path'])).hexdigest()==item['sha256'],item['path']
    assert not any('v027-depth' in name or 'v028-stage-identity' in name or 'distant-scenery-' in name for name in actual)
    html=z.read('assets/www/pc-app/index.html').decode('utf-8')
    assert 'id="depth"' not in html and 'distant-scenery-' not in html and '手机 v0.30' in html
for name in ['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/campaign-whole-v020.js','pc-app/game.js']:
    item=next(f for f in manifest['files'] if f['path']==name)
    assert item['pre_transform_sha256']==hashlib.sha256((R/name).read_bytes()).hexdigest(),name
parity=json.loads((V/'native-transpile-parity.json').read_text(encoding='utf-8'))
assert parity['passed'] and parity['pairedFrames']==1400
tests={}
for name,path in [('touch','touch/report.json'),('missing-script','boot-fail/report.json'),('hd-failure','mobile-hd-fail/report.json'),('audio-stall','mobile-audio-stall/report.json')]:
    result=json.loads((V/path).read_text(encoding='utf-8'));assert result['passed'],result;tests[name]=result
adb=(V/'adb-devices.txt').read_text(encoding='utf-16')
physicalDevices=[line for line in adb.splitlines() if re.search(r'\S+\s+device\b',line) and not line.startswith('List of devices')]
summary='\n\nv030 安卓最终核验：已生成 dist/ContraHD-Android-v030-99Lives.apk，release编译/lint、版本30、原包名及原证书签名检查通过；APK内全部资产逐项匹配清单，未混入新增远景图片或脚本。39个JS文件转为Chrome61语法；模拟核心转换前哈希与源文件一致，1400帧RAM、寄存器、精灵和原生画面抽样一致性通过。实际CDP触屏模拟覆盖开始、八方向、多指移动+射击+跳跃、触摸取消、菜单/后台暂停、重载后存档、横竖屏布局；缺失脚本可见错误/重载、高清读取失败兼容开始、音频挂起超时回退检查通过。设备连接清单无可用真机，本次不宣称荣耀WIN实测或问题已经在该手机彻底解决。用户可同包名同签名覆盖安装保留存档，不要求卸载。99命仅新战役/练习开局一次赋予，旧档生命不补满。全部原版玩法、动作、地图、机关原则继续有效。\n'
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name;t=p.read_text(encoding='utf-8')
    if 'v030 安卓最终核验：' not in t:p.write_text(t+summary,encoding='utf-8')
p=V/'HANDOFF.md';t=p.read_text(encoding='utf-8')
if 'v030 安卓最终核验：' not in t:p.write_text(t+summary,encoding='utf-8')
report={'passed':True,'apk':str(apk),'bytes':apk.stat().st_size,'sha256':hashlib.sha256(apk.read_bytes()).hexdigest(),'package':'local.contrahd.playtest','versionCode':30,'versionName':'0.30-99-mobile','signingCertificateSHA256':cert,'sameSignatureAsPreviousAPK':True,'assetCount':len(manifest['files']),'backgroundsRemoved':True,'transpileParity':parity,'tests':tests,'connectedPhysicalDeviceCount':len(physicalDevices),'physicalAndroidTested':False,'fullPlaythrough':False}
(V/'delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:report[k] for k in ['passed','apk','bytes','sha256','sameSignatureAsPreviousAPK','assetCount','physicalAndroidTested']},ensure_ascii=False,indent=2))
