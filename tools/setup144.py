from pathlib import Path
import hashlib,struct,os,zipfile,subprocess,shutil
c=Path('build-cache')
stub=c/'installer144.exe'
src=Path('tools/Setup144.cs')
csc=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
subprocess.run([str(csc),'/nologo','/target:winexe','/platform:x64','/codepage:65001','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/out:'+str(stub),str(src)],check=True)
z=stub.with_suffix('.zip')
with zipfile.ZipFile('dist/ContraHD-Setup-v0.139.exe') as old,zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=1) as out:
 for name in old.namelist():
  data=old.read(name)
  if name in ('resources/app/main.cjs','resources/app/package.json'):
   data=data.replace(b'0.139',b'0.144')
  out.writestr(name,data)
exe=Path('dist/ContraHD-Setup-v0.144.exe')
with exe.open('xb') as dest,z.open('rb') as f:
 dest.write(stub.read_bytes())
 h=hashlib.sha256()
 while data:=f.read(1048576):h.update(data);dest.write(data)
 dest.write(struct.pack('<Q',z.stat().st_size)+h.digest())
subprocess.run([str(exe),'--verify'],check=True)
print('verified')
