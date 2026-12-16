"""Create a separate new-art Android trial staging tree; preserve prior bundles."""
from pathlib import Path
import shutil,json,re,argparse
parser=argparse.ArgumentParser();parser.add_argument('--side-by-side',action='store_true');parser.add_argument('--version',type=int,default=99);args=parser.parse_args()
R=Path(__file__).resolve().parents[1];T=R/'build-cache/new-art-trial-assets/www';T.mkdir(parents=True,exist_ok=True)
shutil.copytree(R/'build-cache/mobile-v076-assets/www',T,dirs_exist_ok=True)
for file in (R/'pc-app').glob('*'):
 if file.is_file() and file.suffix in ['.js','.css']:shutil.copy2(file,T/'pc-app'/file.name)
shutil.copytree(R/'art/new-art-trial',T/'art/new-art-trial',dirs_exist_ok=True)
shutil.copytree(R/'art/v080-snow-scene',T/'art/v080-snow-scene',dirs_exist_ok=True)
for folder in ['v084-whole-snow','v085-snow-refinement','actor-density-candidate','environment-sample']:
 if (R/'art'/folder).exists():shutil.copytree(R/'art'/folder,T/'art'/folder,dirs_exist_ok=True)
html=(R/'pc-app/preview.html').read_text(encoding='utf8')
html=html.replace('<script src="boot-v063.js">','<script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;</script><script src="mobile-compat.js"></script><script src="compat-v076.js"></script><script src="boot-v063.js">')
html=html.replace('</head>','<link rel="stylesheet" href="mobile-v076.css"></head>').replace('</body>','<script src="mobile-v076.js"></script></body>')
html=html.replace('campaign-v073-test99.js','campaign-mobile-v076.js').replace('controls-ui-v073.js','controls-mobile-v076.js').replace('v0.75 · 99命通关测试版',f'新版美术试玩 v{args.version:03}')
(T/'pc-app/index.html').write_text(html,encoding='utf8')
P=R/'mobile/android-new-art-trial';shutil.copytree(R/'mobile/android-v076',P,dirs_exist_ok=True,ignore=shutil.ignore_patterns('build','.gradle','local.properties'))
(P/'build.gradle').write_text("buildscript { repositories { google(); mavenCentral() }; dependencies { classpath 'com.android.tools.build:gradle:9.3.0' } }\nallprojects { repositories { google(); mavenCentral() } }\n",encoding='utf8')
app=(P/'app/build.gradle').read_text(encoding='utf8').replace("buildToolsVersion '35.0.0'","buildToolsVersion '36.0.0'").replace("versionCode 76; versionName '0.76-mobile'",f"versionCode {args.version}; versionName '0.{args.version}-art-trial'").replace("../../../build-cache/mobile-v076-assets","../../../build-cache/new-art-trial-assets")
app=re.sub(r'\s*signingConfigs \{ debug \{.*?\} \}', '',app)
app=app.replace('signingConfig signingConfigs.debug','')
if args.side_by_side:
 app=app.replace("applicationId 'local.contrahd.playtest'","applicationId 'local.contrahd.arttrial'")
 app=app.replace('buildTypes { release {',"signingConfigs { trial { storeFile file('../../../build-cache/mobile-signing/debug.keystore'); storePassword 'android'; keyAlias 'androiddebugkey'; keyPassword 'android' } }\n buildTypes { release { signingConfig signingConfigs.trial;")
 manifest=P/'app/src/main/AndroidManifest.xml';manifest.write_text(manifest.read_text(encoding='utf8').replace('android:label="魂斗罗HD"','android:label="魂斗罗HD 新美术试玩"'),encoding='utf8')
(P/'app/build.gradle').write_text(app,encoding='utf8')
(P/'local.properties').write_text('sdk.dir=F\\:/aiworkfb/Uncharted-Waters2-v0.8.2-20261103/07-构建工具/android-sdk\n',encoding='utf8')
print('Prepared side-by-side signed trial' if args.side_by_side else 'Prepared separate unsigned Android trial, version98; signing requires matching prior identity')
