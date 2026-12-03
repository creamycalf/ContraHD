from pathlib import Path
import requests,zipfile,json,hashlib,subprocess,os,shutil
r=Path(__file__).resolve().parents[1]/'build-cache/android-runtime-check';p=r/'emulator-12836668.zip'
if not p.exists():
 with requests.get('https://dl.google.com/android/repository/emulator-windows_x64-12836668.zip',headers={'Accept-Encoding':'identity'},stream=True,timeout=(20,60)) as response:
  response.raise_for_status()
  with p.open('wb') as f:
   for chunk in response.iter_content(1048576):f.write(chunk)
with zipfile.ZipFile(p) as z:z.extractall(r/'older')
(r/'older-source.json').write_text(json.dumps({'url':'https://dl.google.com/android/repository/emulator-windows_x64-12836668.zip','sha256':hashlib.sha256(p.read_bytes()).hexdigest()}))
em=r/'older/emulator';env=dict(os.environ);env.update(ANDROID_AVD_HOME=str(r/'avds'),ANDROID_USER_HOME=str(r/'user'),ANDROID_HOME='E:/workspace/codexworkspace/AOE2/local-tools/android-sdk',ANDROID_SDK_ROOT='E:/workspace/codexworkspace/AOE2/local-tools/android-sdk')
env['PATH']=';'.join(str(x) for x in [em,em/'lib64',em/'lib64/qt/lib'])+';'+env['PATH']
backend=em/'qemu/windows-x86_64'
for d in [em,em/'lib64']:
 for dll in d.glob('*.dll'):
  if not (backend/dll.name).exists():shutil.copy2(dll,backend/dll.name)
with (r/'older-out.txt').open('w') as out,(r/'older-err.txt').open('w') as err:
 proc=subprocess.Popen([str(em/'emulator.exe'),'-avd','ContraLocal','-no-window','-no-audio','-no-boot-anim','-no-snapshot','-accel','off','-gpu','swiftshader_indirect','-memory','2048','-cores','2','-port','5556','-show-kernel'],cwd=em,env=env,stdout=out,stderr=err,creationflags=subprocess.CREATE_NO_WINDOW)
 code=proc.wait();(r/'older-exit.json').write_text(json.dumps({'code':code}))
