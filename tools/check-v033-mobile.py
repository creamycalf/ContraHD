from pathlib import Path
import subprocess,os,json,time
R=Path(__file__).resolve().parents[1];V=R/'verification-v033-mobile';env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
# Keep GPU-backed suites serial. The parent remains responsive while this runs.
deadline=time.monotonic()+600
while not (R/'verification-v033/release/actions/actions-report.json').exists():
 if time.monotonic()>deadline:raise TimeoutError('Final native audit did not finish')
 time.sleep(3)
def run(tag,args,extra,report):
 e=env.copy();e.update(extra)
 with (V/(tag+'.log')).open('w') as out,(V/(tag+'.err')).open('w') as err:
  p=subprocess.run(args,cwd=R,env=e,stdout=out,stderr=err,timeout=600,creationflags=subprocess.CREATE_NO_WINDOW)
 d=json.loads((R/report).read_text(encoding='utf-8'));assert p.returncode==0 and d['passed'],d
 print(tag+' passed',flush=True)
run('practice-all',[str(R/'pc-runtime/electron.exe'),'tools/check-mobile-practice-v031.cjs'],{'PRACTICE_ASSETS':'build-cache/mobile-v033-assets/www','PRACTICE_OUTPUT':'verification-v033-mobile/practice-all','PRACTICE_PROFILE':'v033'},'verification-v033-mobile/practice-all/report.json')
run('touch',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v033.cjs'],{'MOBILE_TEST_TAG':'touch-v033'},'verification-v033-mobile/touch-v033/report.json')
s=(R/'tools/test-mobile-v031-recovery.cjs').read_text(encoding='utf-8').replace('v031','v033').replace('ContraHD-PC-v030','ContraHD-PC-v033');(R/'tools/test-mobile-v033-recovery.cjs').write_text(s,encoding='utf-8')
run('hd-failure',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v033-recovery.cjs'],{'TEST_MOBILE':'1','TEST_FAULT':'hd-fail'},'verification-v033-mobile/mobile-hd-fail/report.json')
run('pc-package',[str(R/'dist/ContraHD-PC-v033/ContraHD.exe'),'--verify-dir='+str(R/'verification-v033/pc-package')],{},'verification-v033/pc-package/pc-verification.json')
run('layouts-final',[str(R/'pc-runtime/electron.exe'),'tools/run-v033-layouts.cjs'],{'AUDIT_TAG':'release'},'verification-v033/release/layouts/layouts-report.json')
run('boss-final',[str(R/'pc-runtime/electron.exe'),'tools/run-v033-final-probe.cjs'],{'COMBAT_TAG':'final-probe','COMBAT_ASSETS':'build-cache/mobile-v033-assets/www'},'verification-v033/final-probe/report.json')
print('All final mobile and PC runtime checks passed.',flush=True)
