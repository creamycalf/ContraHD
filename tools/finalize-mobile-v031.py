from pathlib import Path
import json,hashlib,zipfile

R=Path(__file__).resolve().parents[1];V=R/'verification-v031-mobile';apk=R/'dist/ContraHD-Android-v031-99Lives.apk'
assert apk.exists() and 'BUILD SUCCESSFUL' in (V/'android-build.log').read_text(encoding='utf-16')
cert='98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae'
sig=(V/'apk-signature.txt').read_text(encoding='utf-16');assert 'Verifies' in sig and cert in sig.lower()
assert cert in (R/'verification-v030-mobile/apk-signature.txt').read_text(encoding='utf-16').lower()
badging=(V/'apk-badging.txt').read_text(encoding='utf-16')
assert "name='local.contrahd.playtest'" in badging and "versionCode='31'" in badging and "versionName='0.31-99-mobile'" in badging
manifest=json.loads((V/'asset-manifest.json').read_text(encoding='utf-8'))
with zipfile.ZipFile(apk) as z:
    expected={'assets/www/'+f['path'] for f in manifest['files']}
    actual={n for n in z.namelist() if n.startswith('assets/www/') and not n.endswith('/')}
    assert actual==expected
    for item in manifest['files']:assert hashlib.sha256(z.read('assets/www/'+item['path'])).hexdigest()==item['sha256'],item['path']
    assert not any('distant-scenery-' in n or 'v027-depth' in n or 'v028-stage-identity' in n for n in actual)
    html=z.read('assets/www/pc-app/index.html').decode('utf-8');assert 'practice-ready-v031.js' in html and '手机 v0.31' in html
for name in ['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/game.js','pc-app/campaign-whole-v020.js','pc-app/practice-ready-v031.js']:
    item=next(f for f in manifest['files'] if f['path']==name)
    assert item['pre_transform_sha256']==hashlib.sha256((R/name).read_bytes()).hexdigest(),name
assert (R/'pc-app/campaign-whole-v020.js').read_bytes()==(R/'dist/ContraHD-PC-v030/resources/app/game/pc-app/campaign-whole-v020.js').read_bytes()
assert (R/'pc-app/game.js').read_bytes()==(R/'dist/ContraHD-PC-v030/resources/app/game/pc-app/game.js').read_bytes()
tests={}
for name,path in [('practice-all','practice-all/report.json'),('practice-wait','practice-wait/report.json'),('practice-cancel','practice-cancel/report.json'),('practice-failure','practice-failure/report.json'),('touch','touch/report.json'),('campaign-hd-failure','mobile-hd-fail/report.json')]:
    result=json.loads((V/path).read_text(encoding='utf-8'));assert result['passed'],result;tests[name]=result
assert len(tests['practice-all']['stages'])==8
for stage in tests['practice-all']['stages']:
    for sample in stage['samples']:
        assert sample['whole']['masterPixels']>45000 and sample['whole']['sourceMatches']/sample['whole']['sourceSamples']>.97
        assert not sample['actor'].get('visible') or sample['actor']['label']=='source-pose-hd'
assert tests['practice-cancel']['queuedPracticeCancelled']
assert tests['practice-failure']['hdFailureDidNotSilentlyStart']
old=json.loads((R/'verification-v031/reproduce-pending/report.json').read_text(encoding='utf-8'))
assert not old['passed'] and all(not s['hd'] and s['changed']==0 for s in old['stages'][0]['samples'])
parity=json.loads((V/'native-transpile-parity.json').read_text(encoding='utf-8'));assert parity['passed'] and parity['pairedFrames']==1400
note='\n\nv031 安卓交付核验：已复现v030选关在高清未就绪时进入全像素画面的缺陷，高清选项勾选但第二关两次采样HD差异为0；证据在verification-v031/reproduce-pending。v031的八关实际CDP触屏点选逐项通过，每关两次采样均有超过1万原生像素位置与原版画面不同，高清地图/人物开关均开启，完整原版状态不因对照绘制改变，WebGL无错误。14秒延迟加载时选关等待高清后进入；返回取消旧请求并改选第五关后，只进入新选关；高清索引404时选关明确报错且不自动启动，只有明确点“兼容进入”才进入原版。战役原有高清失败兼容启动仍可用。多点触控、存读档及1400帧核心转换一致性通过。APK编译/lint、版本31、与v030同包名同证书、所有资产匹配清单检查通过。无新增远景，原地图渲染器及原生核心未改。以上不代表已确认荣耀WIN唯一根因或完成手机真机验证；仍需用户安装测试，不宣称八关完整流程美术验收。\n'
for p in [R/'AGENTS.md',R/'HANDOFF.md',R/'verification-v031/HANDOFF.md',V/'HANDOFF.md']:
    t=p.read_text(encoding='utf-8')
    if 'v031 安卓交付核验：' not in t:p.write_text(t+note,encoding='utf-8')
report={'passed':True,'apk':str(apk),'bytes':apk.stat().st_size,'sha256':hashlib.sha256(apk.read_bytes()).hexdigest(),'versionCode':31,'package':'local.contrahd.playtest','sameCertificateAsV030':True,'certificateSHA256':cert,'assetCount':len(manifest['files']),'tests':tests,'parity':parity,'knownDefectReproduced':True,'phoneRootCauseConfirmed':False,'physicalAndroidTested':False,'fullPlaythrough':False}
(V/'delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:report[k] for k in ['passed','apk','bytes','sha256','knownDefectReproduced','phoneRootCauseConfirmed','physicalAndroidTested']},ensure_ascii=False,indent=2))
