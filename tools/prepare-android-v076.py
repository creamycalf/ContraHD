from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1];P=R/'mobile/android-v076';OLD=R/'mobile/android'
for rel in ['settings.gradle','build.gradle','gradle.properties','app/src/main/AndroidManifest.xml','app/src/main/res/drawable/ic_launcher.xml','app/src/main/java/local/contrahd/playtest/MainActivity.java']:
 p=P/rel;p.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(OLD/rel,p)
p=P/'app/src/main/java/local/contrahd/playtest/MainActivity.java';s=p.read_text('utf8').replace('v0.25','v0.76').replace("document.getElementById('mobile-start-status')||document.getElementById('loading')","document.getElementById('boot-detail')||document.getElementById('loading')").replace('退出测试版？','退出游戏？')
s=s.replace('if (path.endsWith(".svg"))', 'if (path.endsWith(".webp")) return "image/webp";\n        if (path.endsWith(".ogg")) return "audio/ogg";\n        if (path.endsWith(".m4a")) return "audio/mp4";\n        if (path.endsWith(".gz")) return "application/gzip";\n        if (path.endsWith(".svg"))');p.write_text(s,encoding='utf8')
p=P/'app/src/main/AndroidManifest.xml';s=p.read_text('utf8');import re;s=re.sub(r'android:label="[^"]+"','android:label="魂斗罗HD"',s);p.write_text(s,encoding='utf8')
(P/'app/build.gradle').write_text('''plugins { id 'com.android.application' }
android {
 namespace 'local.contrahd.playtest'
 compileSdk 36
 buildToolsVersion '35.0.0'
 defaultConfig { applicationId 'local.contrahd.playtest'; minSdk 26; targetSdk 35; versionCode 76; versionName '0.76-mobile' }
 sourceSets { main.assets.srcDir '../../../build-cache/mobile-v076-assets' }
 signingConfigs { debug { storeFile file(System.getenv('CONTRA_KEYSTORE') ?: '../../../build-cache/mobile-signing/debug.keystore') } }
 buildTypes { release { minifyEnabled false; signingConfig signingConfigs.debug } }
 compileOptions { sourceCompatibility JavaVersion.VERSION_17; targetCompatibility JavaVersion.VERSION_17 }
}
''',encoding='utf8')
print('Android v076 shell ready')
