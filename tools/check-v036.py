from pathlib import Path
import subprocess,os,json,time
R=Path(__file__).resolve().parents[1];V=R/'verification-v036-mobile';env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
for _ in range(120):
 if 'APK release and lint passed; package copied.' in (R/'build-cache/v036-build.log').read_text(encoding='utf-8'):break
 time.sleep(3)
else:raise RuntimeError('v036 build incomplete')
def run(tag,args,extra,report,flags=('passed',)):
 e=env.copy();e.update(extra)
 with (V/(tag+'.log')).open('w') as out,(V/(tag+'.err')).open('w') as err:p=subprocess.run(args,cwd=R,env=e,stdout=out,stderr=err,timeout=900,creationflags=subprocess.CREATE_NO_WINDOW)
 d=json.loads((R/report).read_text(encoding='utf-8'));assert p.returncode==0 and all(d[f] for f in flags),(tag,{f:d.get(f) for f in flags},d.get('failure'))
 if 'inspection' in d:assert not d['inspection']['fallbacks'] and not d['inspection']['bounds'],tag
 print(tag+' passed',flush=True)
# The old shader must fail the new geometric test at the reported stage.
q=(R/'tools/qa-v036-layouts.js').read_text(encoding='utf-8').replace('for(const s of renderer.worldStages){','for(const s of renderer.worldStages.filter(s=>s.stage===7)){')
(R/'tools/qa-v036-negative.js').write_text(q,encoding='utf-8')
s=(R/'tools/run-v036-layouts.cjs').read_text(encoding='utf-8').replace('qa-v036-layouts.js','qa-v036-negative.js')
(R/'tools/run-v036-negative.cjs').write_text(s,encoding='utf-8')
e=env.copy();e.update(AUDIT_TAG='v035-negative',AUDIT_ASSETS='build-cache/mobile-v035-assets/www')
with (V/'negative.log').open('w') as out,(V/'negative.err').open('w') as err:p=subprocess.run([str(R/'pc-runtime/electron.exe'),'tools/run-v036-negative.cjs'],cwd=R,env=e,stdout=out,stderr=err,timeout=400,creationflags=subprocess.CREATE_NO_WINDOW)
d=json.loads((R/'verification-v036/v035-negative/layouts/layouts-report.json').read_text(encoding='utf-8'));assert p.returncode==0 and not d['passed'] and any(not c['passed'] for c in d['lineCases']);print('v035 distortion reproduced by GPU grid test',flush=True)
q=(R/'tools/qa-v035-deep.js').read_text(encoding='utf-8').replace('r.inputs.slice(c.f+1,c.f+25)','r.inputs.slice(c.f+1,c.f+3)')
(R/'tools/qa-v036-checkpoints.js').write_text(q,encoding='utf-8')
p=R/'tools/run-v036-deep.cjs';p.write_text(p.read_text(encoding='utf-8').replace('qa-v035-deep.js','qa-v036-checkpoints.js'),encoding='utf-8')
extra={'AUDIT_TAG':'release','AUDIT_ASSETS':'build-cache/mobile-v036-assets/www'}
for mode in ['mechanisms','snapshots','deep','focused','settings','base4-actions']:
 script='run-v036-deep.cjs' if mode=='deep' else 'run-v036-focused.cjs' if mode=='focused' else 'run-v036-audit.cjs'
 run(mode,[str(R/'pc-runtime/electron.exe'),'tools/'+script,'--mode='+mode],extra,'verification-v036/release/'+mode+'/'+mode+'-report.json',('nativeParityPassed','visualCoveragePassed'))
run('layouts',[str(R/'pc-runtime/electron.exe'),'tools/run-v036-layouts.cjs'],extra,'verification-v036/release/layouts/layouts-report.json')
s=(R/'tools/run-v034-waterfall.cjs').read_text(encoding='utf-8').replace("out=path.join(root,'verification-v034'","out=path.join(root,'verification-v036'")
(R/'tools/run-v036-waterfall.cjs').write_text(s,encoding='utf-8')
run('waterfall',[str(R/'pc-runtime/electron.exe'),'tools/run-v036-waterfall.cjs'],{'PLATFORMS':'1','RELEASE':'1','COMBAT_ASSETS':'build-cache/mobile-v036-assets/www','COMBAT_TAG':'waterfall-final'},'verification-v036/waterfall-final/report.json')
run('practice-all',[str(R/'pc-runtime/electron.exe'),'tools/check-mobile-practice-v031.cjs'],{'PRACTICE_ASSETS':'build-cache/mobile-v036-assets/www','PRACTICE_OUTPUT':'verification-v036-mobile/practice-all','PRACTICE_PROFILE':'v036'},'verification-v036-mobile/practice-all/report.json')
run('touch',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v036.cjs'],{'MOBILE_TEST_TAG':'touch-v036'},'verification-v036-mobile/touch-v036/report.json')
run('hd-failure',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v036-recovery.cjs'],{'TEST_MOBILE':'1','TEST_FAULT':'hd-fail'},'verification-v036-mobile/mobile-hd-fail/report.json')
run('pc-package',[str(R/'dist/ContraHD-PC-v036/ContraHD.exe'),'--verify-dir='+str(R/'verification-v036/pc-package')],{},'verification-v036/pc-package/pc-verification.json')
run('parity',[str(R/'pc-runtime/electron.exe'),'tools/parity-mobile-v036.cjs'],{'ELECTRON_RUN_AS_NODE':'1'},'verification-v036-mobile/native-transpile-parity.json')
print('All final v036 checks passed.',flush=True)
