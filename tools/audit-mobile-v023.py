from pathlib import Path
import hashlib
import json
import subprocess
import zipfile

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'verification-v023-mobile'
APK = ROOT / 'dist/ContraHD-Android-v023-99Lives.apk'
manifest = json.loads((OUT / 'asset-manifest.json').read_text(encoding='utf-8'))
browser = json.loads((OUT / 'touch-start/report.json').read_text(encoding='utf-8'))
sdk = Path('E:/workspace/codexworkspace/AOE2/local-tools/android-sdk/build-tools/35.0.0')
badging = subprocess.run([str(sdk / 'aapt.exe'), 'dump', 'badging', str(APK)], check=True, capture_output=True).stdout.decode('utf-8')
(OUT / 'apk-badging-utf8.txt').write_text(badging, encoding='utf-8')
checks = {
    'browser_touch_checks': browser['passed'],
    'browser_case_count': len(browser['cases']),
    'apk_package': "name='local.contrahd.playtest'" in badging,
    'apk_version': "versionName='0.23-99-mobile'" in badging,
    'android_min_api_26': "sdkVersion:'26'" in badging,
    'unicode_app_name': "application-label:'魂斗罗HD·99命测试'" in badging,
    'only_internet_permission': badging.count('uses-permission:')==1 and "android.permission.INTERNET" in badging,
    'universal_no_native_abi': 'native-code:' not in badging,
}
with zipfile.ZipFile(APK) as z:
    paths = z.namelist()
    checks['dex_present'] = 'classes.dex' in paths
    checks['all_assets_exact'] = all(hashlib.sha256(z.read('assets/www/' + f['path'])).hexdigest() == f['sha256'] for f in manifest['files'])
    checks['asset_count'] = len(manifest['files'])
    checks['rom_sha1'] = hashlib.sha1(z.read('assets/www/local-game.nes')).hexdigest() == '376836361f404c815d404e1d5903d5d11f4eff0e'
    checks['no_signing_key_packaged'] = not any(p.endswith('.keystore') for p in paths)
    checks['no_duplicate_entries'] = len(paths) == len(set(paths))
    checks['zip_crc'] = z.testzip() is None
checks['legacy_api_regression']=json.loads((OUT/'legacy-api-regression.json').read_text(encoding='utf-8'))['passed']
checks['native_1400_frame_parity']=json.loads((OUT/'native-transpile-parity.json').read_text(encoding='utf-8'))['passed']
checks['audio_timeout_and_pending_resume']=json.loads((OUT/'audio-timeout/report.json').read_text(encoding='utf-8'))['passed']
checks['missing_script_error_visible']=json.loads((OUT/'missing-script/report.json').read_text(encoding='utf-8'))['passed']
checks['old_apk_preserved']=hashlib.sha256((ROOT/'dist/ContraHD-Android-v022-99Lives.apk').read_bytes()).hexdigest()=='7f0faf6baa0a24955ed20ba4206561cf73306eb2bf882327826f401a82211279'
checks['pc_v021_preserved'] = hashlib.sha256((ROOT / 'dist/ContraHD-PC-v021.zip').read_bytes()).hexdigest() == 'd8232b6a9470b38517c965ac48caad0c1b27df7fcaf75daa69126dd4881c032b'
lint = (ROOT / 'mobile/android/app/build/reports/lint-results-release.txt').read_text(encoding='utf-8')
checks['android_lint_zero_errors'] = '0 errors,' in lint
signature = (OUT / 'apk-signature.txt').read_text(encoding='utf-16')
checks['same_upgrade_certificate']='98264f5fe7a55c44e8901156fa7ca5b96d1c694e0048d79469e0512b2ec853ae' in signature
checks['signature_v2_verified'] = 'Verified using v2 scheme (APK Signature Scheme v2): true' in signature
assert all(v is True for v in checks.values() if isinstance(v, bool)), checks
result = {
    'apk': str(APK), 'bytes': APK.stat().st_size, 'sha256': hashlib.sha256(APK.read_bytes()).hexdigest(),
    'checks': checks, 'physical_android_device_tested': False, 'full_campaign_clear_claimed': False,
    'lint_warnings': ['targetSdk 35', 'landscape orientation guidance', 'JavaScript required for local game', 'Android 12 backup extraction rules guidance'],
}
(OUT / 'delivery.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
(ROOT / 'dist/build-android-v023.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(result, ensure_ascii=True, indent=2))
