"""Copy all authored art/source, selected production evidence, current products.
Never traverses other projects or exports signing/player/browser private data.
"""
from pathlib import Path
import argparse,hashlib,json,shutil,zipfile,time,sys
R=Path(__file__).resolve().parents[1];Q=R/'verification-v076-mobile';OUT=R/'dist/ContraHD-Transfer-v076';P=OUT/'project'
ap=argparse.ArgumentParser();ap.add_argument('--archive',action='store_true');args=ap.parse_args()
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
def copy(src,dst):dst.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(src,dst)
def safe(p,base):return not any(x in {'__pycache__','.gradle','build','DerivedData','.DS_Store'} or 'profile' in x.lower() for x in p.relative_to(base).parts) and p.name not in {'local.properties','debug.keystore'} and p.suffix.lower() not in {'.keystore','.jks','.p12','.mobileprovision','.pyc'}
def tree(src,dst,predicate=lambda p:True):
 count=0
 for f in src.rglob('*'):
  if f.is_file() and safe(f,src) and predicate(f):copy(f,dst/f.relative_to(src));count+=1
 print('COPIED',src.relative_to(R),count,flush=True)
if not args.archive:
 assert not OUT.exists(),'Transfer folder already exists; use a new version or finalize --archive. Never erase prior handoff.'
 OUT.mkdir(parents=True);P.mkdir();start=time.monotonic()
 for d in ['art','pc-app','pc-shell','playtest','tools','docs','pc-runtime','private']:tree(R/d,P/d)
 for d in ['web','audio-v076','runtime-overrides-v075','android-v076','android','ios-v076']:
  # iOS product already holds its self-contained www; source can regenerate it.
  tree(R/'mobile'/d,P/'mobile'/d,lambda f:not (d=='ios-v076' and 'www' in f.relative_to(R/'mobile'/d).parts))
 copy(R/'mobile/runtime-files-v076.json',P/'mobile/runtime-files-v076.json')
 for f in R.iterdir():
  if f.is_file() and (f.suffix in {'.md','.cmd'} or f.name.startswith('PC-README')):copy(f,P/f.name)
 # Preserve document history and small reports without browser/actual player data.
 allow={'.json','.md','.txt'}
 for d in R.glob('verification*'):
  if d.is_dir():
   tree(d,P/d.name,lambda f:f.suffix in allow and (f.stat().st_size<6_000_000))
 # Production stems/events are sources, unlike disposable browser caches.
 for name in ['verification-v050','verification-v051-music','verification-v052-music','verification-v053-music','verification-v054-music','verification-v055','verification-v056','verification-v057','verification-v058','verification-v060']:
  if (R/name).is_dir():tree(R/name,P/name,lambda f:f.suffix.lower() in {'.wav','.ogg','.mp3','.flac','.mid','.midi'})
 for name in ['verification-v075','verification-v076-mobile']:
  tree(R/name,P/name,lambda f:f.suffix in {'.png','.html','.xml'})
 for name in ['music-v050','music-v051']:
  tree(R/'build-cache'/name,P/'production-dependencies'/name)
 route=R/'video/eight-speedrun-v074/source'
 for f in route.iterdir():
  if f.is_file() and f.suffix in {'.json','.txt','.md'} and (f.name.startswith('clear') or f.name in {'campaign-verified.json','continuous-clear.json'} or f.name.startswith('audit')):copy(f,P/f.relative_to(R))
 for d in ['eight-speedrun-v074','eight-speedrun-v075']:
  for f in (R/'video'/d).glob('*'):
   if f.is_file() and f.suffix in {'.json','.md','.png'}:copy(f,P/f.relative_to(R))
 for src in ['dist/ContraHD-PC-v075-99Lives.zip','dist/ContraHD-Android-v076.apk','dist/ContraHD-iOS-v076-Project.zip','dist/video-eight-speedrun-v075/ContraHD-8-stage-speedrun-60fps.mp4','dist/video-eight-speedrun-v075/Stage5-Boss-proof.mp4']:
  f=R/src;assert f.is_file(),src;copy(f,OUT/'products'/f.name)
 records=[{'path':f.relative_to(P).as_posix(),'bytes':f.stat().st_size,'sha256':sha(f)}for f in (P/'art').rglob('*')if f.is_file()]
 (P/'docs/TRANSFER-v076/ASSET-CATALOG.json').write_text(json.dumps({'description':'ALL files from original project/art, including candidates and history','files':records},ensure_ascii=False,indent=2),encoding='utf8')
 assert len(records)==len([f for f in (R/'art').rglob('*')if f.is_file()]),'All art must be included'
 copy(P/'docs/TRANSFER-v076/00-先读我.md',OUT/'00-先读我.md')
 (OUT/'verify-transfer.py').write_text('''from pathlib import Path
import hashlib,json,sys
r=Path(__file__).resolve().parent
m=json.loads((r/'MANIFEST-SHA256.json').read_text(encoding='utf8'))
errors=[]
for n,row in enumerate(m['files']):
 p=r/row['path']
 if not p.is_file():errors.append('MISSING '+row['path']);continue
 with p.open('rb') as f:h=hashlib.file_digest(f,'sha256').hexdigest()
 if p.stat().st_size!=row['bytes'] or h!=row['sha256']:errors.append('MISMATCH '+row['path'])
 if n%1000==0:print(n,'/',len(m['files']),flush=True)
print('PASS' if not errors else 'FAIL',len(m['files']),'files',*errors,sep='\\n')
sys.exit(bool(errors))
''',encoding='utf8')
 (Q/'transfer-staged.json').write_text(json.dumps({'folder':str(OUT),'artFiles':len(records),'artBytes':sum(r['bytes']for r in records),'seconds':time.monotonic()-start},indent=2),encoding='utf8')
 print('STAGED',OUT,flush=True)
else:
 assert OUT.is_dir()
 # Refresh final docs/reports after migration checks, without recopying gigabytes.
 tree(R/'docs/TRANSFER-v076',P/'docs/TRANSFER-v076');tree(R/'tools',P/'tools');tree(Q,P/Q.name,lambda f:f.suffix in {'.json','.md','.txt','.png','.html','.xml'})
 tree(R/'mobile/web',P/'mobile/web')
 if (R/'dist/ContraHD-iPhone-Web-v076.zip').exists():copy(R/'dist/ContraHD-iPhone-Web-v076.zip',OUT/'products/ContraHD-iPhone-Web-v076.zip')
 (P/'mobile/ios-v076/RESOURCES-NOTICE.txt').write_text('源码树为避免重复未复制Resources/www；先从项目根运行手机prepare、Babel与prepare-ios-v076.py，再打开Xcode工程。products中的独立iOS工程ZIP已经含全部www，可直接在Mac解压打开。\n',encoding='utf8')
 (OUT/'先读我.txt').write_text('魂斗罗HD v076完整交接\n\n安卓：products/ContraHD-Android-v076.apk\niPhone（只有Windows时）：解压products/ContraHD-iPhone-Web-v076.zip，双击里面的ContraHD-LocalServer.exe；同Wi-Fi手机Safari打开窗口PHONE网址，电脑需保持开启。\niOS原生：products/ContraHD-iOS-v076-Project.zip，需Mac/Xcode编译签名，无IPA。\nPC：products/ContraHD-PC-v075-99Lives.zip，完整解压运行ContraHD.exe。\n全部源码和7432份素材：project；中文文档：project/docs/TRANSFER-v076。\n复制后用Python3.11+运行verify-transfer.py校验。手机普通3命、秘籍30命、挑战固定3命，八关开放；PC仍99命测试包。\n',encoding='utf8')
 for n in ['AGENTS.md','HANDOFF.md']:copy(R/n,P/n)
 copy(P/'docs/TRANSFER-v076/00-先读我.md',OUT/'00-先读我.md')
 records=[{'path':f.relative_to(OUT).as_posix(),'bytes':f.stat().st_size,'sha256':sha(f)}for f in OUT.rglob('*')if f.is_file()and f.name!='MANIFEST-SHA256.json']
 for row in records:assert (OUT/row['path']).stat().st_size==row['bytes'] and sha(OUT/row['path'])==row['sha256'],row['path']
 proof={'passed':True,'filesCompared':len(records),'method':'Independent second SHA256/length read of each staged file before archiving; archive is subsequently CRC checked.'}
 (Q/'transfer-file-check.json').write_text(json.dumps(proof,indent=2),encoding='utf8');target=P/Q.name/'transfer-file-check.json';copy(Q/'transfer-file-check.json',target);records.append({'path':target.relative_to(OUT).as_posix(),'bytes':target.stat().st_size,'sha256':sha(target)})
 (OUT/'MANIFEST-SHA256.json').write_text(json.dumps({'version':'v076','files':records},ensure_ascii=False,indent=2),encoding='utf8')
 z=OUT.with_suffix('.zip');assert not z.exists(),'Never overwrite an existing transfer archive'
 with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED,compresslevel=3,allowZip64=True) as archive:
  last=time.monotonic()
  for n,f in enumerate(OUT.rglob('*')):
   if f.is_file():archive.write(f,Path(OUT.name)/f.relative_to(OUT))
   if time.monotonic()-last>20:print('ZIP',n,flush=True);last=time.monotonic()
 with zipfile.ZipFile(z) as archive:assert archive.testzip() is None
 release={'file':str(z),'bytes':z.stat().st_size,'sha256':sha(z),'files':len(records),'unpackedBytes':sum(r['bytes']for r in records),'zipCRC':True,'folder':str(OUT)}
 (Q/'transfer-release.json').write_text(json.dumps(release,indent=2),encoding='utf8');z.with_suffix('.zip.sha256').write_text(release['sha256']+'  '+z.name+'\n',encoding='ascii');print(json.dumps(release),flush=True)
