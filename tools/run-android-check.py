from pathlib import Path
import os,subprocess,json
r=Path(__file__).resolve().parents[1]/'build-cache/android-runtime-check';em=r/'emulator/emulator'
# Put runtime DLLs beside the task-owned headless binary. Windows child loader
# otherwise fails before QEMU can print diagnostics on this host.
import shutil
backend=em/'qemu/windows-x86_64'
for d in [em,em/'lib64']:
 for dll in d.glob('*.dll'):
  if not (backend/dll.name).exists():shutil.copy2(dll,backend/dll.name)
env=dict(os.environ);env.update(ANDROID_AVD_HOME=str(r/'avds'),ANDROID_USER_HOME=str(r/'user'),ANDROID_HOME='E:/workspace/codexworkspace/AOE2/local-tools/android-sdk',ANDROID_SDK_ROOT='E:/workspace/codexworkspace/AOE2/local-tools/android-sdk')
env['PATH']=';'.join(str(p) for p in [em,em/'lib64',em/'lib64/qt/lib'])+';'+env['PATH']
env['ANDROID_I_WANT_MY_TCG']='yes'
exe=backend/'qemu-system-x86_64-headless.exe'
with (r/'direct-out.txt').open('w') as stdout,(r/'direct-err.txt').open('w') as stderr:
 p=subprocess.Popen([str(exe),'-avd','ContraLocal','-no-window','-no-audio','-no-boot-anim','-no-snapshot','-accel','off','-gpu','off','-show-kernel','-memory','2048','-cores','2','-port','5556','-verbose'],cwd=em,env=env,stdout=stdout,stderr=stderr,creationflags=subprocess.CREATE_NO_WINDOW)
 code=p.wait();(r/'direct-exit.json').write_text(json.dumps({'code':code}));print(code)
