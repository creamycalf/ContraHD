"""Run prepare, Gradle assembleRelease, pc, then audit. Requires local runtime and private assets.
Afterwards run tools/check-music.cjs: an identical script can still be the wrong one for a platform."""
from pathlib import Path
import shutil,subprocess,zipfile,struct,hashlib,os,sys,json,re
V='151'
BASE='150' # finished PC package that supplies the runtime and assets
N='0.'+V
c=Path('build-cache')
pc=c/('pc'+V)
app=pc/'resources/app'
web=c/('mobile'+V)/'assets/www'
exe=Path(f'dist/ContraHD-Setup-v{N}.exe')
apk=Path(f'dist/ContraHD-Android-v{N}.apk')
shell={'main.cjs':'main.cjs','preload.cjs':'preload-v059.cjs','music-settings-v055.cjs':'music-settings-v055.cjs','campaign-store-v059.cjs':'campaign-store-v059.cjs'}
def source(name,phone=False):
 p=Path(name)
 # The phone has its own copies: music goes to the native player, for one.
 own=Path('mobile/web')/p.name
 if phone and p.parent==Path('pc-app') and own.is_file():return own
 if p.is_file():return p
 assert p.parent==Path('pc-app')
 return Path('mobile/web')/p.name
def sync():
 for root in [app/'game',web]:
  for folder in ['pc-app','playtest']:
   for f in (root/folder).rglob('*'):
    if f.suffix in ['.js','.css','.json'] and f.is_file():
     shutil.copyfile(source(f.relative_to(root),root==web),f)
  for f in Path('pc-app').glob('*.js'):
   if root==web and f.name=='menu-navigation150.js':continue
   shutil.copyfile(source(f,root==web),root/f)
  index=root/'pc-app/index.html'
  if root==web:
   html=index.read_text().replace('v0.135','v'+N)
  else:
   html=Path('pc-app/preview.html').read_text().replace('<head>','<head><script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script>').replace('<head>','<head><script src="menu-navigation150.js"></script>')
  index.write_text(html)
 for dest,src in shell.items():shutil.copyfile(Path('pc-shell')/src,app/dest)
 pkg=app/'package.json'
 pkg.write_text(pkg.read_text().replace('0.'+BASE,N))
if sys.argv[1]=='prepare':
 if not pc.exists():
  with zipfile.ZipFile(f'dist/ContraHD-Setup-v0.{BASE}.exe') as z:z.extractall(pc)
 if not web.exists():shutil.copytree(c/'mobile149/assets',web.parent)
 d=c/('android'+V)
 if not d.exists():shutil.copytree(c/'android149',d,ignore=shutil.ignore_patterns('.gradle','build'))
 gradle=d/'app/build.gradle'
 gradle.write_text(gradle.read_text().replace('mobile149','mobile'+V).replace('versionCode 149','versionCode '+V).replace('0.149',N))
 sync()
if sys.argv[1]=='pc':
 assert not exe.exists()
 stub=c/f'installer{V}.exe'
 src=c/f'Setup{V}.cs'
 src.write_text(Path('tools/Setup144.cs').read_text().replace('0.144',N))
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
 if not apk.exists():shutil.copyfile(c/('android'+V)/'app/build/outputs/apk/release/app-release.apk',apk)
 sums=[]
 for path,prefix,root in [(exe,'resources/app/game/',app/'game'),(apk,'assets/www/',web)]:
  assert path.stat().st_size<2000000000
  hashes={}
  with zipfile.ZipFile(path) as z:
   names=z.namelist()
   assert len(names)==len(set(names))
   for name in names:
    if not name.endswith(('.js','.cjs','.mjs')):continue
    if name.startswith(prefix):src=source(name[len(prefix):],path==apk)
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
   if path==apk:
    assert b'window.Sound131' in z.read(prefix+'pc-app/music-v060.js')
    for m in Path('art/v058-music').glob('*driven-rock.ogg'):assert prefix+m.with_suffix('.m4a').as_posix() in names
    assert prefix+'art/v060-music/title.m4a' in names
  (c/(path.suffix[1:]+V+'.json')).write_text(json.dumps(hashes,indent=1))
  with path.open('rb') as f:sums.append(hashlib.file_digest(f,'sha256').hexdigest()+'  '+path.name)
  print(len(hashes),path.stat().st_size,sums[-1])
 Path(f'dist/SHA256SUMS-v{N}.txt').write_text('\n'.join(sums)+'\n',newline='\n')
