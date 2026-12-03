from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
for old,new in [('tools/transform-mobile-v024.cjs','tools/transform-mobile-v025.cjs'),('tools/build-mobile-v024.ps1','tools/build-mobile-v025.ps1'),('tools/test-mobile-v024.cjs','tools/test-mobile-v025.cjs')]:
    s=(ROOT/old).read_text(encoding='utf-8').replace('v024','v025')
    if 'test-mobile' in new:
        s=s.replace("await js('window.pcReady');", "await js('window.pcReady');await js('window.hdReady');")
    (ROOT/new).write_text(s,encoding='utf-8')
p=ROOT/'mobile/android/app/build.gradle';s=p.read_text(encoding='utf-8').replace('versionCode 24','versionCode 25').replace('0.24-99-mobile','0.25-99-mobile').replace('mobile-v024-assets','mobile-v025-assets');p.write_text(s,encoding='utf-8')
p=ROOT/'mobile/android/app/src/main/java/local/contrahd/playtest/MainActivity.java';s=p.read_text(encoding='utf-8').replace('v0.24 正在加载游戏程序','v0.25 正在加载游戏程序');p.write_text(s,encoding='utf-8')
