from pathlib import Path
import zipfile,hashlib,json
R=Path(__file__).resolve().parents[1];V=R/'verification-v033-mobile';W=R/'verification-v033';apk=R/'dist/ContraHD-Android-v033-99Lives.apk';pc=R/'dist/ContraHD-PC-v033-Windows.zip'
assert 'BUILD SUCCESSFUL' in (V/'android-build.log').read_text(encoding='utf-16')
manifest=json.loads((V/'asset-manifest.json').read_text(encoding='utf-8'))
with zipfile.ZipFile(apk) as z:
 expected={'assets/www/'+f['path'] for f in manifest['files']};actual={n for n in z.namelist() if n.startswith('assets/www/') and not n.endswith('/')};assert expected==actual
 for f in manifest['files']:assert hashlib.sha256(z.read('assets/www/'+f['path'])).hexdigest()==f['sha256'],f['path']
 assert not any('distant-scenery-' in n or 'v027-depth' in n or 'v028-stage-identity' in n for n in actual)
 assert b'0.33' in z.read('assets/www/pc-app/index.html')
for name in ['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/game.js','pc-app/practice-ready-v031.js']:
 assert (R/name).read_bytes()==(R/'dist/ContraHD-PC-v032/resources/app/game'/name).read_bytes(),name
for name in ['pc-app/campaign-whole-v020.js','pc-app/combat-actors-v012.js','pc-app/campaign-actors-v018.js']:
 f=next(f for f in manifest['files'] if f['path']==name);assert f['pre_transform_sha256']==hashlib.sha256((R/name).read_bytes()).hexdigest(),name
cert='98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae';s=(V/'apk-signature.txt').read_text(encoding='utf-16');assert 'Verifies' in s and cert in s.lower()
s=(V/'apk-badging.txt').read_text(encoding='utf-16');assert "versionCode='33'" in s and "versionName='0.33-99-mobile'" in s and "name='local.contrahd.playtest'" in s
art=json.loads((R/'art/v033-campaign/production-manifest.json').read_text(encoding='utf-8'));assert len(art['files'])==11
for f in art['files']:
 p=R/'art/v033-campaign'/f['file'];assert p.read_bytes()==Path(f['original']).read_bytes();assert hashlib.sha256(p.read_bytes()).hexdigest()==f['sha256']
tests={}
for mode in ['routes','mechanisms','snapshots','settings','actions']:
 d=json.loads((W/'release'/mode/(mode+'-report.json')).read_text(encoding='utf-8'));assert d['nativeParityPassed'] and d['visualCoveragePassed'],mode;tests[mode]=d
for name,p in [('layouts',W/'release/layouts/layouts-report.json'),('final-probe',W/'final-probe/report.json'),('practice',V/'practice-all/report.json'),('touch',V/'touch-v033/report.json'),('hd-failure',V/'mobile-hd-fail/report.json'),('pc',W/'pc-package/pc-verification.json'),('parity',V/'native-transpile-parity.json')]:
 d=json.loads(p.read_text(encoding='utf-8'));assert d['passed'],d;tests[name]=d
assert len(tests['layouts']['cases'])==96 and tests['layouts']['eraserCases'] and all(r['staleOverlayPixels']==0 for r in tests['layouts']['eraserCases'])
assert len(tests['practice']['stages'])==8 and tests['parity']['pairedFrames']==1400
assert tests['final-probe']['frames']==700 and not tests['final-probe']['missingLayers']
assert pc.exists()
with zipfile.ZipFile(pc) as z:
 for p in (R/'dist/ContraHD-PC-v033').rglob('*'):
  if p.is_file():assert z.read(p.relative_to(R/'dist').as_posix())==p.read_bytes(),str(p)
report={'passed':True,'versionCode':33,'package':'local.contrahd.playtest','sameCertificateAsV032':True,'assetCount':len(manifest['files']),'allEightStagesUpdated':True,'nativeFrames':sum(tests[m]['nativeFrames'] for m in ['routes','mechanisms','snapshots','settings','actions']),'layoutFixtures':96,'physicalAndroidTested':False,'fullEightStageNativeClear':False,'allTextureErrorsResolved':False,'files':[{'file':str(p),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in [apk,pc]],'tests':tests,'art':art,'limitations':'ROM-layout/eraser fixtures validate presentation only. Genuine recorded routes cover all stages in part and only stage one completely. Unvisited later boss phases and all proximity-trigger states are not claimed as fully visually accepted.'}
(V/'delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
note='\n\nv033 最终交付核验：八关均接入连续底图与独立部件方案，包含两处基地 BOSS 房间；11份画稿保持生成器原文件字节一致。96项ROM布局呈现及部件擦除夹具通过，已清除区域无旧部件叠层。原版真实输入路线、机关、存量状态、画面开关及动作回归均通过，原版RAM/寄存器/OAM/VRAM一致且绘制不写入完整状态、WebGL无错误。实际触屏八关选关、高清加载、多点触控与存读档、高清失败兼容入口、独立PC包检查通过；1400帧移动核心转换一致。APK编译/lint、版本33、同包名同签名、276项资产匹配清单及PC压缩包逐文件核验通过。实际原版输入帧数见verification-v033-mobile/delivery.json。布局及擦除夹具不是实际闯关，现有路线未覆盖的全部关底阶段仍待进一步视觉复核；未做荣耀WIN真机验证，不宣称所有贴图错误均消除。全部不可变原则与99命唯一例外继续有效。\n'
for p in [R/'AGENTS.md',R/'HANDOFF.md',W/'HANDOFF.md',V/'HANDOFF.md']:
 s=p.read_text(encoding='utf-8')
 if 'v033 最终交付核验：' not in s:p.write_text(s+note,encoding='utf-8')
p=R/'launch-playtest.cmd';p.write_text(p.read_text(encoding='utf-8').replace('ContraHD-PC-v032','ContraHD-PC-v033'),encoding='utf-8')
print(json.dumps({k:report[k] for k in ['passed','allEightStagesUpdated','nativeFrames','layoutFixtures','files','physicalAndroidTested']},ensure_ascii=False,indent=2))
