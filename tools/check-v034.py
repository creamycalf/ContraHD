from pathlib import Path
import subprocess,os,json,time
R=Path(__file__).resolve().parents[1];V=R/'verification-v034-mobile';env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
def run(tag,args,extra,report,flag='passed'):
 e=env.copy();e.update(extra)
 with (V/(tag+'.log')).open('w') as out,(V/(tag+'.err')).open('w') as err:p=subprocess.run(args,cwd=R,env=e,stdout=out,stderr=err,timeout=900,creationflags=subprocess.CREATE_NO_WINDOW)
 d=json.loads((R/report).read_text(encoding='utf-8'));assert p.returncode==0 and d[flag],(tag,d)
 print(tag+' passed',flush=True)
# Native CPU comparison is independent of the GPU-backed waterfall run.
run('parity',[str(R/'pc-runtime/electron.exe'),'tools/parity-mobile-v034.cjs'],{'ELECTRON_RUN_AS_NODE':'1'},'verification-v034-mobile/native-transpile-parity.json')
deadline=time.monotonic()+900
while not (R/'verification-v034/release/report.json').exists():
 if time.monotonic()>deadline:raise TimeoutError('Waterfall run did not finish')
 time.sleep(3)
d=json.loads((R/'verification-v034/release/report.json').read_text(encoding='utf-8'));assert d['passed'],d
print('waterfall passed',flush=True)
run('practice-all',[str(R/'pc-runtime/electron.exe'),'tools/check-mobile-practice-v031.cjs'],{'PRACTICE_ASSETS':'build-cache/mobile-v034-assets/www','PRACTICE_OUTPUT':'verification-v034-mobile/practice-all','PRACTICE_PROFILE':'v034'},'verification-v034-mobile/practice-all/report.json')
run('touch',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v034.cjs'],{'MOBILE_TEST_TAG':'touch-v034'},'verification-v034-mobile/touch-v034/report.json')
run('pc-package',[str(R/'dist/ContraHD-PC-v034/ContraHD.exe'),'--verify-dir='+str(R/'verification-v034/pc-package')],{},'verification-v034/pc-package/pc-verification.json')
for name in ['audit','layouts']:
 s=(R/f'tools/run-v033-{name}.cjs').read_text(encoding='utf-8').replace('verification-v033','verification-v034').replace('v033-profile','v034-profile')
 (R/f'tools/run-v034-{name}.cjs').write_text(s,encoding='utf-8')
run('settings',[str(R/'pc-runtime/electron.exe'),'tools/run-v034-audit.cjs','--mode=settings'],{'AUDIT_TAG':'release'},'verification-v034/release/settings/settings-report.json','nativeParityPassed')
run('layouts',[str(R/'pc-runtime/electron.exe'),'tools/run-v034-layouts.cjs'],{'AUDIT_TAG':'release'},'verification-v034/release/layouts/layouts-report.json')
print('All v034 checks passed.',flush=True)
