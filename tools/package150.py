"""Run prepare, Gradle assembleRelease, pc, then audit. Requires local runtime and private assets."""
from pathlib import Path
import shutil,subprocess,zipfile,struct,hashlib,os,sys,json,re
c=Path('build-cache')
pc=c/'pc150'
app=pc/'resources/app'
web=c/'mobile150/assets/www'
exe=Path('dist/ContraHD-Setup-v0.150.exe')
apk=Path('dist/ContraHD-Android-v0.150.apk')
shell={'main.cjs':'main.cjs','preload.cjs':'preload-v059.cjs','music-settings-v055.cjs':'music-settings-v055.cjs','campaign-store-v059.cjs':'campaign-store-v059.cjs'}
def source(name):
 p=Path(name)
 if p.is_file():return p
 assert p.parent==Path('pc-app')
 return Path('mobile/web')/p.name
def sync():
 for root in [app/'game',web]:
  for folder in ['pc-app','playtest']:
   for f in (root/folder).rglob('*'):
    if f.suffix in ['.js','.css','.json'] and f.is_file():
     shutil.copyfile(source(f.relative_to(root)),f)
  for f in Path('pc-app').glob('*.js'):
   if root==web and f.name=='menu-navigation150.js':continue
   shutil.copyfile(f,root/f)
  index=root/'pc-app/index.html'
  if root==web:
   html=index.read_text().replace('v0.135','v0.150')
  else:
   html=Path('pc-app/preview.html').read_text().replace('<head>','<head><script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script>').replace('<head>','<head><script src="menu-navigation150.js"></script>')
  index.write_text(html)
 for dest,src in shell.items():shutil.copyfile(Path('pc-shell')/src,app/dest)
 pkg=app/'package.json'
 pkg.write_text(pkg.read_text().replace('0.146','0.150'))
if sys.argv[1]=='prepare':
 if not pc.exists():
  with zipfile.ZipFile('dist/ContraHD-Setup-v0.146.exe') as z:z.extractall(pc)
 if not web.exists():shutil.copytree(c/'mobile149/assets',web.parent)
 d=c/'android150'
 if not d.exists():shutil.copytree(c/'android149',d,ignore=shutil.ignore_patterns('.gradle','build'))
 gradle=d/'app/build.gradle'
 gradle.write_text(gradle.read_text().replace('mobile149','mobile150').replace('versionCode 149','versionCode 150').replace('0.149','0.150'))
 sync()
if sys.argv[1]=='pc':
 assert not exe.exists()
 stub=c/'installer150.exe'
 src=c/'Setup150.cs'
 src.write_text(Path('tools/Setup144.cs').read_text().replace('0.144','0.150'))
 csc=Path(os.environ['WINDIR'])/'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
 subprocess.run([str(csc),'/nologo','/target:winexe','/platform:x64','/codepage:65001','/r:System.IO.Compression.dll','/r:System.IO.Compression.FileSystem.dll','/out:'+str(stub),str(src)],check=True)
 z=stub.with_suffix('.zip')
 with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=1) as out:
  for f in pc.rglob('*'):
   if f.is_file():out.write(f,f.relative_to(pc).as_posix())
 with exe.open('xb') as dest,z.open('rb') as f:
  dest.write(stub.read_bytes())
  h=hashlib.sha256()
  while data:=f.read(1048576):h.update(data);dest.write(data)
  dest.write(struct.pack('<Q',z.stat().st_size)+h.digest())
 subprocess.run([str(exe),'--verify'],check=True)
if sys.argv[1]=='audit':
 if not apk.exists():shutil.copyfile(c/'android150/app/build/outputs/apk/release/app-release.apk',apk)
 sums=[]
 for path,prefix,root in [(exe,'resources/app/game/',app/'game'),(apk,'assets/www/',web)]:
  assert path.stat().st_size<2000000000
  hashes={}
  with zipfile.ZipFile(path) as z:
   names=z.namelist()
   assert len(names)==len(set(names))
   for name in names:
    if not name.endswith(('.js','.cjs','.mjs')):continue
    if name.startswith(prefix):src=source(name[len(prefix):])
    else:
     assert name.startswith('resources/app/')
     src=Path('pc-shell')/shell[Path(name).name]
    digest=hashlib.sha256(z.read(name)).hexdigest()
    assert digest==hashlib.sha256(src.read_bytes()).hexdigest(),name
    hashes[name]=digest
   assert z.read(prefix+'pc-app/index.html')==(root/'pc-app/index.html').read_bytes()
   for f in [*Path('pc-app').glob('*.js'),Path('playtest/jp-core.js')]:
    if f.name=='menu-navigation150.js' and path==apk:continue
    assert prefix+f.as_posix() in hashes,f
   assert any(n.endswith('local-game.nes') for n in names)
  (c/(path.suffix[1:]+'150.json')).write_text(json.dumps(hashes,indent=1))
  with path.open('rb') as f:sums.append(hashlib.file_digest(f,'sha256').hexdigest()+'  '+path.name)
  print(len(hashes),path.stat().st_size,sums[-1])
 Path('dist/SHA256SUMS-v0.150.txt').write_text('\n'.join(sums)+'\n',newline='\n')
