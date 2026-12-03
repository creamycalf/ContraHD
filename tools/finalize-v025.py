from pathlib import Path
import json, hashlib, zipfile, shutil, subprocess

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'verification-v025'
PC=ROOT/'dist/ContraHD-PC-v025'
APK=ROOT/'dist/ContraHD-Android-v025-99Lives.apk'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
checks={}
count=0
for target in ['pc','mobile']:
    for fault in ['normal','hd-fail','hd-stall','core-fail','audio-stall']:
        r=json.loads((OUT/(target+'-'+fault)/'report.json').read_text(encoding='utf-8'))
        checks[target+'_'+fault]=r['passed'];count+=len(r['checks'])
early=json.loads((OUT/'mobile-hd-early-fail/report.json').read_text(encoding='utf-8'))
checks['mobile_late_boot_preserves_early_hd_error']=early['passed'];count+=len(early['checks'])
touch=json.loads((ROOT/'verification-v025-mobile/touch-start/report.json').read_text(encoding='utf-8'))
checks['mobile_full_touch_regression']=touch['passed'] and touch['bootState']['hdReady'] and touch['bootState']['renderAssetsReady']
checks['mobile_full_touch_cases']=len(touch['cases'])
package=json.loads((OUT/'pc-package/pc-verification.json').read_text(encoding='utf-8'))
checks['actual_pc_exe_eight_entry_checks']=package['passed'] and len(package['stages'])==8
checks['all_eight_renderers_read_only']=all(s['presentationRamUnchanged'] and s['stateRestoreMatches'] for s in package['stages'])
environment=json.loads((OUT/'environment/report.json').read_text(encoding='utf-8'))
checks['environment_read_only_and_off_static']=environment['passed'] and environment['nativeStateUnchanged'] and environment['offIsStatic']
manifest=json.loads((ROOT/'verification-v025-mobile/asset-manifest.json').read_text(encoding='utf-8'))
with zipfile.ZipFile(APK) as z,zipfile.ZipFile(ROOT/'dist/ContraHD-Android-v024-99Lives.apk') as old:
    checks['apk_crc']=z.testzip() is None
    checks['apk_all_assets_match']=all(hashlib.sha256(z.read('assets/www/'+f['path'])).hexdigest()==f['sha256'] for f in manifest['files'])
    checks['apk_asset_count']=len(manifest['files'])
    checks['rom_identical_to_v024']=z.read('assets/www/local-game.nes')==old.read('assets/www/local-game.nes')
    checks['mobile_core_identical_to_v024']=all(z.read('assets/www/playtest/'+n)==old.read('assets/www/playtest/'+n) for n in ['jp-core.js','vendor/jsnes.js'])
    checks['no_key_packaged']=not any(p.endswith('.keystore') for p in z.namelist())
    checks['no_duplicate_zip_entries']=len(z.namelist())==len(set(z.namelist()))
sdk=Path('E:/workspace/codexworkspace/AOE2/local-tools/android-sdk/build-tools/35.0.0')
badging=subprocess.run([str(sdk/'aapt.exe'),'dump','badging',str(APK)],capture_output=True,check=True).stdout.decode('utf-8')
(ROOT/'verification-v025-mobile/apk-badging-utf8.txt').write_text(badging,encoding='utf-8')
checks['apk_version_25']="versionCode='25'" in badging and "versionName='0.25-99-mobile'" in badging
checks['same_android_package']="name='local.contrahd.playtest'" in badging
checks['universal_apk']='native-code:' not in badging
sign=(ROOT/'verification-v025-mobile/apk-signature.txt').read_text(encoding='utf-16')
checks['same_upgrade_certificate']='98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae' in sign
checks['apk_v2_signature']='Verified using v2 scheme (APK Signature Scheme v2): true' in sign
lint=(ROOT/'mobile/android/app/build/reports/lint-results-release.txt').read_text(encoding='utf-8')
checks['android_lint_zero_errors']='0 errors,' in lint
oldgame=ROOT/'dist/ContraHD-PC-v021/resources/app/game'
checks['pc_core_and_rom_unchanged']=all((PC/'resources/app/game/playtest'/n).read_bytes()==(oldgame/'playtest'/n).read_bytes() for n in ['jp-core.js','vendor/jsnes.js']) and (PC/'resources/app/private/local-game.nes').read_bytes()==(ROOT/'dist/ContraHD-PC-v021/resources/app/private/local-game.nes').read_bytes()
checks['old_pc_zip_preserved']=sha(ROOT/'dist/ContraHD-PC-v021.zip')=='d8232b6a9470b38517c965ac48caad0c1b27df7fcaf75daa69126dd4881c032b'
checks['old_mobile_v024_preserved']=sha(ROOT/'dist/ContraHD-Android-v024-99Lives.apk')=='047a1487854c582cf519ecd091751b20e0120372478c650e100a05d61864a065'
assert all(v for v in checks.values() if isinstance(v,bool)),checks
for name in ['HANDOFF.md','AGENTS.md']:shutil.copy2(ROOT/name,PC/'resources/app/game'/name)
archive=ROOT/'dist/ContraHD-PC-v025.zip'
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
    for file in PC.rglob('*'):
        if file.is_file():z.write(file,Path(PC.name)/file.relative_to(PC))
with zipfile.ZipFile(archive) as z:assert z.testzip() is None
preview=ROOT/'dist/v025-previews/environment-before-after.mp4'
ff='C:/Users/Administrator/AppData/Local/hermes/hermes-agent/venv/Lib/site-packages/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe'
subprocess.run([ff,'-v','error','-i',str(preview),'-f','null','-'],capture_output=True,check=True)
result={'checks':checks,'startup_recovery_check_count':count,
    'pc':{'exe':str(PC/'ContraHD.exe'),'zip':str(archive),'bytes':archive.stat().st_size,'sha256':sha(archive)},
    'android':{'apk':str(APK),'bytes':APK.stat().st_size,'sha256':sha(APK)},
    'environment_preview':str(preview),'physical_android_tested':False,'honor_win_issue_confirmed_fixed':False,'user_pc_cause_confirmed':False,'full_campaign_clear_claimed':False,'passed':True}
(OUT/'delivery.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
(ROOT/'dist/build-v025.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
p=ROOT/'launch-playtest.cmd';p.write_bytes(p.read_bytes().replace(b'ContraHD-PC-v021',b'ContraHD-PC-v025'))
print(json.dumps(result,ensure_ascii=True,indent=2),flush=True)
