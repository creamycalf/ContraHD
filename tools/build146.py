from prepare146 import names
import shutil
from pathlib import Path
root=Path('build-cache/mobile146/assets')
shutil.copytree('build-cache/mobile145/assets',root,dirs_exist_ok=True)
for n in names:shutil.copy2(Path('build-cache/android146',n),root/'www/pc-app'/n)
p=Path('build-cache/android140/app/build.gradle')
p.write_text(p.read_text('utf8').replace('mobile145','mobile146').replace('versionCode 145','versionCode 146').replace('0.145','0.146'),'utf8')
from pathlib import Path
import hashlib,struct,os,zipfile,subprocess,shutil
c=Path('build-cache')
stub=c/'installer146.exe'
src=c/'Setup146.cs'
src.write_text(Path('tools/Setup144.cs').read_text('utf8').replace('0.144','0.146'),'utf8')
csc=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
subprocess.run([str(csc),'/nologo','/target:winexe','/platform:x64','/codepage:65001','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/out:'+str(stub),str(src)],check=True)
z=stub.with_suffix('.zip')
with zipfile.ZipFile('dist/ContraHD-Setup-v0.139.exe') as old,zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=1) as out:
 for name in old.namelist():
  data=old.read(name)
  if name in ('resources/app/main.cjs','resources/app/package.json'):
   data=data.replace(b'0.139',b'0.146')
  if name.startswith('resources/app/game/pc-app/') and name.split('/')[-1] in names:
   data=(c/'pc146'/name.split('/')[-1]).read_bytes()
  out.writestr(name,data)
exe=Path('dist/ContraHD-Setup-v0.146.exe')
with exe.open('xb') as dest,z.open('rb') as f:
 dest.write(stub.read_bytes())
 h=hashlib.sha256()
 while data:=f.read(1048576):h.update(data);dest.write(data)
 dest.write(struct.pack('<Q',z.stat().st_size)+h.digest())
subprocess.run([str(exe),'--verify'],check=True)
print('verified')
