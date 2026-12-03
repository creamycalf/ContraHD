from pathlib import Path
import subprocess,os,shutil
R=Path(__file__).resolve().parents[1];V=R/'verification-v035-mobile';base=Path('E:/workspace/codexworkspace/AOE2/local-tools');env=os.environ.copy()
env['ELECTRON_RUN_AS_NODE']='1'
with (V/'transform.log').open('w') as log:subprocess.run([str(R/'pc-runtime/electron.exe'),'tools/transform-mobile-v035.cjs'],cwd=R,env=env,stdout=log,stderr=subprocess.STDOUT,check=True,creationflags=subprocess.CREATE_NO_WINDOW)
env.pop('ELECTRON_RUN_AS_NODE',None);env.update(JAVA_HOME=str(base/'native/jdk21/jdk-21.0.13+9'),ANDROID_HOME=str(base/'android-sdk'),ANDROID_USER_HOME=str(R/'build-cache/mobile-android-user'),GRADLE_USER_HOME=str(R/'build-cache/mobile-gradle-home'),GRADLE_RO_DEP_CACHE=str(base/'gradle-home/caches'))
with (V/'android-build.log').open('w',encoding='utf-8') as log:subprocess.run([str(base/'native/gradle/gradle-8.13/bin/gradle.bat'),'-p',str(R/'mobile/android'),':app:assembleRelease',':app:lintRelease','--console=plain','--no-daemon','--max-workers=3','--offline'],cwd=R,env=env,stdout=log,stderr=subprocess.STDOUT,check=True,creationflags=subprocess.CREATE_NO_WINDOW)
shutil.copy2(R/'mobile/android/app/build/outputs/apk/release/app-release.apk',R/'dist/ContraHD-Android-v035-99Lives.apk')
print('APK release and lint passed; package copied.',flush=True)
