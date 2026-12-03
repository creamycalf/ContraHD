from pathlib import Path
import hashlib, json, zipfile
from PIL import Image

R=Path(__file__).resolve().parents[1]
V=R/'verification-v035-mobile'; W=R/'verification-v035'
PC=R/'dist/ContraHD-PC-v035'; current=PC/'resources/app/game'
apk=R/'dist/ContraHD-Android-v035-99Lives.apk'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
read=lambda p:json.loads(p.read_text(encoding='utf-8'))
tests={}
for mode in ['routes','mechanisms','snapshots','actions','two-player','deep','focused','settings','base4-actions']:
    d=read(W/'pre-alpha-reports'/(mode+'-report.json'))
    assert d['nativeParityPassed'] and d['visualCoveragePassed'],mode
    assert not d['inspection']['fallbacks'] and not d['inspection']['bounds'],mode
    tests[mode]=d
for name,p in [('waterfall',W/'waterfall-final/report.json'),('practice',V/'practice-all/report.json'),('touch',V/'touch-v035/report.json'),('recovery',V/'mobile-hd-fail/report.json'),('pc',W/'pc-package/pc-verification.json'),('parity',V/'native-transpile-parity.json'),('layouts',W/'final-alpha/layouts/layouts-report.json')]:
    d=read(p); assert d['passed'],name; tests[name]=d
assert tests['waterfall']['frames']==5069 and tests['waterfall']['presentationChecksPassed']
assert tests['waterfall']['rockHits'][-1]['to']==2
assert tests['waterfall']['platformCheckedPixels']>10000
assert len(tests['practice']['stages'])==8 and tests['parity']['pairedFrames']==1400
assert len(tests['layouts']['cases'])==96 and len(tests['layouts']['eraserCases'])==192
assert len(tests['layouts']['alphaCases'])==10 and all(r['wrongBackgroundPixels']==0 and r['semiTransparentPixels']>0 for r in tests['layouts']['alphaCases'])
assert tests['layouts']['coreUnchanged'] and all(r['staleOverlayPixels']==0 for r in tests['layouts']['eraserCases'])
assert 'BUILD SUCCESSFUL' in (V/'android-build.log').read_text(encoding='utf-8')
manifest=read(V/'asset-manifest.json')
with zipfile.ZipFile(apk) as z:
    expected={'assets/www/'+f['path'] for f in manifest['files']}
    actual={n for n in z.namelist() if n.startswith('assets/www/') and not n.endswith('/')}
    assert expected==actual
    for f in manifest['files']:
        assert hashlib.sha256(z.read('assets/www/'+f['path'])).hexdigest()==f['sha256'],f['path']
    assert b'0.35' in z.read('assets/www/pc-app/index.html')
    assert not any('distant-scenery-' in n or 'v027-depth' in n or 'v028-stage-identity' in n for n in actual)
certificate='98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae'
s=(V/'apk-signature.txt').read_text(encoding='utf-16')
assert 'Verifies' in s and certificate in s.lower()
s=(V/'apk-badging.txt').read_text(encoding='utf-16')
assert "versionCode='35'" in s and "versionName='0.35-99-mobile'" in s and "name='local.contrahd.playtest'" in s
base=R/'dist/ContraHD-PC-v034/resources/app/game'
rom=PC/'resources/app/private/local-game.nes'
assert rom.read_bytes()==(R/'dist/ContraHD-PC-v034/resources/app/private/local-game.nes').read_bytes()==(R.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes()
assert next(f['sha256'] for f in manifest['files'] if f['path']=='local-game.nes')==sha(rom)
for name in ['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/game.js','pc-app/practice-ready-v031.js']:
    assert (R/name).read_bytes()==(base/name).read_bytes()==(current/name).read_bytes(),name
for name in ['pc-app/campaign-actors-v020.js','pc-app/campaign-whole-v020.js']:
    f=next(f for f in manifest['files'] if f['path']==name)
    assert f['pre_transform_sha256']==sha(R/name)==sha(current/name),name
for p in (base/'art').rglob('*'):
    if p.is_file(): assert p.read_bytes()==(current/'art'/p.relative_to(base/'art')).read_bytes(),str(p)
art=R/'art/v035-audit'; provenance=read(art/'production-manifest.json')
assert sha(art/'base-states.png')==provenance['sha256']==sha(Path(provenance['original']))
assert list(Image.open(art/'base-states.png').size)==provenance['dimensions']==[1811,868]
frames=read(art/'frames.json')
assert len(frames['frames'])==10 and len({k for f in frames['frames'] for k in f['keys']})==40
native_paired=sum(tests[m]['nativeFrames'] for m in ['routes','mechanisms','snapshots','actions','two-player','deep','focused','settings','base4-actions'])+tests['waterfall']['frames']
assert native_paired==34676,native_paired
final_tests={}
for mode in ['routes','actions','deep','focused','settings','base4-actions']:
    d=read(W/'final-alpha'/mode/(mode+'-report.json'))
    assert d['nativeParityPassed'] and d['visualCoveragePassed'],mode
    assert not d['inspection']['fallbacks'] and not d['inspection']['bounds'],mode
    final_tests[mode]=d
final_paired=sum(d['nativeFrames'] for d in final_tests.values())
assert final_paired==6110,final_paired
assert all(r['capturedActors'][0]['player'].get('visible') for r in final_tests['base4-actions']['cases'])
assert len({str(r['capturedActors'][0]['player'].get('index')) for r in final_tests['base4-actions']['cases']})>=3
tests['finalAlpha']=final_tests
note=(R/'tools/NOTE_V035.md').read_text(encoding='utf-8')
result=f'''\n\n## v035 最终检查结果

完整八关复查资源与原版核心 {native_paired:,} 帧对照通过。最后仅调整基地新增素材的透明合成后，最终手机版资源又完成受影响的第二/四关路线、动作、真实检查点以及八关画面开关等 {final_paired:,} 帧对照；全过程累计 {native_paired+final_paired:,} 帧，两个版本的报告分别保留，不把之前回放冒充最终同一资源。RAM、CPU、OAM、VRAM 一致，绘制不改原版状态，未报告 WebGL 错误。抽样回放中的高清素材缺失、严格旧贴图回退及人物边界异常计数均为 0；这不代表所有未访问状态均已排除。八关常规动作的第 16 帧截图里，第四关原版人物尚未出现；额外等待的截图又处于死亡动作，均不视为方向/跳跃验收。最终改用仅按键探索取得的第四关第 451 帧真实检查点，再测 16 组方向/跳跃，共 768 帧，不改人物状态。

96 个解码原版布局及 192 个全部/局部擦除绘制用例通过，擦除后残留叠图像素为 0。10 种基地机关新增素材另按 PNG 原始半透明度逐像素核对墙面混合，黑底方块不再替代透明边角。这是离线绘制检查，不能代替实际击杀 BOSS。新增 217 个真实检查点来自 72,000 帧仅按键探索；不等于通关。第三关真实路线 5,069 帧中，移动平台应实心的 10,130 个高清像素无缺口，旧瀑布叠层为 0；落石在原版可受击阶段 HP 5→4→3→2，等待阶段仍不可受击。

实际八关触屏选关、高清加载、多点触控、存读档、高清加载失败回退及独立 PC 包检查通过；Chrome 61 转换前后另有 1,400 帧原版核心对照通过。APK 共 {len(manifest['files'])} 个资源逐字节校验，Android versionCode 35、原包名、原证书；PC 压缩包逐文件校验。旧包、视频、存档均保留。没有荣耀 WIN 实机验证，没有八关完整原生通关，也未验证全部后期 BOSS 动态阶段，不宣称所有贴图问题已消除。

不可变原则与唯一 99 命例外继续完整适用，见本文件前述 v035 说明。
'''
for p in [R/'AGENTS.md',R/'HANDOFF.md',W/'HANDOFF.md',V/'HANDOFF.md']:
    s=p.read_text(encoding='utf-8')
    if '## v035 最终检查结果' not in s:p.write_text(s+result,encoding='utf-8')
(PC/'本次测试.txt').write_text(note+result,encoding='utf-8')
archive=R/'dist/ContraHD-PC-v035-Windows.zip'
with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for p in sorted(PC.rglob('*')):
        if p.is_file():z.write(p,p.relative_to(R/'dist').as_posix())
with zipfile.ZipFile(archive) as z:
    for p in PC.rglob('*'):
        if p.is_file():assert z.read(p.relative_to(R/'dist').as_posix())==p.read_bytes(),str(p)
report={'passed':True,'versionCode':35,'samePackageAndCertificate':True,'nativeCoreAndGameplayUnchanged':True,'oldArtFilesUnchanged':True,'newArt':provenance,'assetCount':len(manifest['files']),'nativePairedFrames':native_paired+final_paired,'fullAuditBeforeAlphaFrames':native_paired,'finalAlphaPairedFrames':final_paired,'beforeAlphaManifest':'verification-v035/pre-alpha-reports/asset-manifest.json','physicalAndroidTested':False,'fullCampaignClear':False,'allTextureErrorsResolved':False,'files':[{'path':str(p),'bytes':p.stat().st_size,'sha256':sha(p)} for p in [apk,archive]],'tests':tests}
(V/'delivery.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
(R/'dist/ContraHD-v035-SHA256.txt').write_text('\n'.join(f['sha256']+'  '+Path(f['path']).name for f in report['files'])+'\n',encoding='utf-8')
p=R/'launch-playtest.cmd'
p.write_text(p.read_text(encoding='utf-8').replace('ContraHD-PC-v034','ContraHD-PC-v035'),encoding='utf-8')
print(json.dumps({k:report[k] for k in ['passed','versionCode','nativePairedFrames','assetCount','files','physicalAndroidTested']},ensure_ascii=False,indent=2),flush=True)
