"""Run ONLY new portable build paths with no predecessor dist available."""
from pathlib import Path
import subprocess,sys,os,json,hashlib,shutil,time
R=Path(__file__).resolve().parents[1];P=R/'dist/ContraHD-Transfer-v076/project';Q=R/'verification-v076-mobile';assert P.is_dir()
def sha(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
start=time.monotonic();assert not (P/'dist').exists() and not (P/'build-cache').exists(),'Use a newly staged copy, never a working checkout'
def run(args,env=None):
 p=subprocess.run(args,cwd=P,env=env,capture_output=True);sys.stdout.write(p.stdout.decode('utf8','replace'));sys.stdout.flush()
 if p.returncode:raise RuntimeError(p.stderr.decode('utf8','replace'))
run([sys.executable,str(P/'tools/prepare-mobile-v076.py')])
env=os.environ.copy();env['ELECTRON_RUN_AS_NODE']='1';run([str(P/'pc-runtime/electron.exe'),str(P/'tools/transform-mobile-v076.cjs')],env)
expected=json.loads((Q/'asset-manifest.json').read_text('utf8'));actual=json.loads((P/'verification-v076-mobile/asset-manifest.json').read_text('utf8'))
assert {r['path']:r['sha256']for r in expected['files']}=={r['path']:r['sha256']for r in actual['files']},'Mobile rebuild differs'
run([sys.executable,str(P/'tools/build-pc-v075-portable.py')])
rebuilt=P/'dist/ContraHD-PC-v075-rebuilt';old=R/'dist/ContraHD-PC-v075-99Lives';count=0
for row in json.loads((P/'mobile/runtime-files-v076.json').read_text('utf8')):
 assert sha(rebuilt/'resources/app/game'/row['path'])==row['sha256'];count+=1
for n in ['main.cjs','preload.cjs','campaign-store-v059.cjs','music-settings-v055.cjs','private/local-game.nes']:assert sha(rebuilt/'resources/app'/n)==sha(old/'resources/app'/n)
assert json.loads((rebuilt/'resources/app/package.json').read_text('utf8'))==json.loads((old/'resources/app/package.json').read_text('utf8'))
assert sha(rebuilt/'ContraHD.exe')==sha(old/'ContraHD.exe')
for relative in ['build-cache/mobile-v076-assets','dist/ContraHD-PC-v075-rebuilt']:
 target=(P/relative).resolve();assert target.is_relative_to(P.resolve()) and target.is_dir();shutil.rmtree(target)
try:(P/'build-cache').rmdir();(P/'dist').rmdir()
except OSError:pass
report={'passed':True,'description':'Build in isolated transferred project, no prior dist or build-cache present','mobileAssetHashesMatched':len(actual['files']),'pcGameHashesMatched':count,'pcShellAndRomMatched':True,'pcExecutableMatched':True,'packageMetadataMatched':True,'temporaryGeneratedOutputsRemoved':True,'seconds':time.monotonic()-start,'actualPhoneTest':False,'iosCompiled':False}
(Q/'portable-rebuild.json').write_text(json.dumps(report,indent=2),encoding='utf8');print(json.dumps(report),flush=True)
