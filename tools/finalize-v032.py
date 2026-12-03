from pathlib import Path
import zipfile,hashlib,json
R=Path(__file__).resolve().parents[1];V=R/'verification-v032-mobile';apk=R/'dist/ContraHD-Android-v032-99Lives.apk';pc=R/'dist/ContraHD-PC-v032-Windows.zip'
assert 'BUILD SUCCESSFUL' in (V/'android-build-final.log').read_text(encoding='utf-16')
manifest=json.loads((V/'asset-manifest.json').read_text(encoding='utf-8'))
with zipfile.ZipFile(apk) as z:
 expected={'assets/www/'+f['path'] for f in manifest['files']};actual={n for n in z.namelist() if n.startswith('assets/www/') and not n.endswith('/')};assert expected==actual
 for f in manifest['files']:assert hashlib.sha256(z.read('assets/www/'+f['path'])).hexdigest()==f['sha256'],f['path']
 assert not any('distant-scenery-' in n or 'v027-depth' in n or 'v028-stage-identity' in n for n in actual)
 assert b'0.32' in z.read('assets/www/pc-app/index.html')
for name in ['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/game.js','pc-app/practice-ready-v031.js']:
 assert (R/name).read_bytes()==(R/'dist/ContraHD-PC-v031/resources/app/game'/name).read_bytes(),name
for name in ['pc-app/campaign-whole-v020.js','pc-app/combat-actors-v012.js','pc-app/campaign-actors-v018.js']:
 f=next(f for f in manifest['files'] if f['path']==name);assert f['pre_transform_sha256']==hashlib.sha256((R/name).read_bytes()).hexdigest(),name
cert='98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae';s=(V/'apk-signature.txt').read_text(encoding='utf-16');assert 'Verifies' in s and cert in s.lower()
s=(V/'apk-badging.txt').read_text(encoding='utf-16');assert "versionCode='32'" in s and "versionName='0.32-99-mobile'" in s and "name='local.contrahd.playtest'" in s
tests={}
for name,p in [('combat',R/'verification-v032/mobile/report.json'),('practice',V/'practice-all/report.json'),('touch',V/'touch-v032/report.json'),('pc',R/'verification-v032/pc-package/pc-verification.json'),('parity',V/'native-transpile-parity.json')]:
 d=json.loads(p.read_text(encoding='utf-8'));assert d['passed'],d;tests[name]=d
assert tests['combat']['pairedFrames']==6035 and tests['combat']['nativeMismatch']==0 and tests['combat']['mutation']==0 and tests['combat']['glErrors']==0
assert len(tests['practice']['stages'])==8
assert pc.exists()
with zipfile.ZipFile(pc) as z:
 for p in (R/'dist/ContraHD-PC-v032').rglob('*'):
  if p.is_file():assert z.read(p.relative_to(R/'dist').as_posix())==p.read_bytes(),str(p)
report={'passed':True,'versionCode':32,'package':'local.contrahd.playtest','sameCertificateAsV031':True,'assetCount':len(manifest['files']),'files':[{'file':str(p),'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in [apk,pc]],'tests':tests,'physicalAndroidTested':False,'allTextureErrorsResolved':False,'fullEightStageArtAcceptance':False,'coverage':'First-stage authentic 6035-frame route includes full gun eraser 0x51 and boss destruction. Partial eraser 0x4f independently observed during native input fixture search (3990 frames); the donor prototype was superseded by clean plate. Forest erasers 0x50/0x52 share implementation but were not separately observed in this run.'}
(V/'delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
note='\n\nv032交付核验：release编译及lint通过；252项APK资产逐字节匹配清单，版本32、原包名及原签名通过。第一关6035帧原版输入回放与独立原生核心的RAM/寄存器/OAM一致，50次绘制采样完整状态无变化，WebGL无错误；实际覆盖0x51岩壁完整消除及关底破坏。0x4f上半消除在3990帧真实输入夹具搜索中观察到；早期donor取样原型已被无静态盖板底图取代。0x50/0x52树林消除分支本轮未独立观察，不冒充覆盖。八关实际CDP触屏点选、高清加载、多点触控及存读档通过，电脑版独立包八关入口/推进/存读档检查通过；移动核心转换1400帧一致。画稿均为生图原文件的逐字节拷贝，最终提示词见art/v032-combat/prompt.txt和clean-plate-prompt.txt，来源/尺寸/哈希见production-manifest.json。未做荣耀WIN真机验证，不宣称八关完整美术验收或全部贴图错误已消除。所有不可变原则及99条总生命唯一例外继续有效。\n'
for p in [R/'AGENTS.md',R/'HANDOFF.md',R/'verification-v032/HANDOFF.md',V/'HANDOFF.md']:
 s=p.read_text(encoding='utf-8')
 if 'v032交付核验：' not in s:p.write_text(s+note,encoding='utf-8')
p=R/'launch-playtest.cmd';s=p.read_text(encoding='utf-8').replace('ContraHD-PC-v030','ContraHD-PC-v032');p.write_text(s,encoding='utf-8')
print(json.dumps({k:report[k] for k in ['passed','files','physicalAndroidTested','allTextureErrorsResolved']},ensure_ascii=False,indent=2))
