from pathlib import Path
import subprocess,os,json
R=Path(__file__).resolve().parents[1];V=R/'verification-v033-mobile'
for tag,script,extra,report in [
 ('layouts-final','tools/run-v033-layouts.cjs',{'AUDIT_TAG':'release'},'verification-v033/release/layouts/layouts-report.json'),
 ('boss-final','tools/run-v033-final-probe.cjs',{'COMBAT_TAG':'final-probe','COMBAT_ASSETS':'build-cache/mobile-v033-assets/www'},'verification-v033/final-probe/report.json')]:
 env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env.update(extra)
 with (V/(tag+'.log')).open('w') as out,(V/(tag+'.err')).open('w') as err:
  p=subprocess.run([str(R/'pc-runtime/electron.exe'),script],cwd=R,env=env,stdout=out,stderr=err,timeout=240,creationflags=subprocess.CREATE_NO_WINDOW)
 d=json.loads((R/report).read_text(encoding='utf-8'));assert p.returncode==0 and d['passed'],d
 print(tag+' passed',flush=True)
