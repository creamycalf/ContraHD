from pathlib import Path
import subprocess,os,json
R=Path(__file__).resolve().parents[1];V=R/'verification-v035-mobile';env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
def run(tag,args,extra,report,flags=('passed',)):
 e=env.copy();e.update(extra)
 with (V/(tag+'.log')).open('w') as out,(V/(tag+'.err')).open('w') as err:p=subprocess.run(args,cwd=R,env=e,stdout=out,stderr=err,timeout=900,creationflags=subprocess.CREATE_NO_WINDOW)
 d=json.loads((R/report).read_text(encoding='utf-8'));assert p.returncode==0 and all(d[f] for f in flags),(tag,{f:d.get(f) for f in flags},d.get('failure'))
 if 'inspection' in d:assert not d['inspection']['fallbacks'] and not d['inspection']['bounds'],(tag,d['inspection'])
 print(tag+' passed',flush=True)
extra={'AUDIT_TAG':'release','AUDIT_ASSETS':'build-cache/mobile-v035-assets/www'}
for mode in ['routes','mechanisms','snapshots','actions','two-player','deep','focused','settings']:
 script='run-v035-deep.cjs' if mode=='deep' else 'run-v035-focused.cjs' if mode=='focused' else 'run-v035-audit.cjs'
 run(mode,[str(R/'pc-runtime/electron.exe'),'tools/'+script,'--mode='+mode],extra,'verification-v035/release/'+mode+'/'+mode+'-report.json',('nativeParityPassed','visualCoveragePassed'))
s=(R/'tools/run-v035-layouts.cjs').read_text(encoding='utf-8').replace('servedRoot=process.env.AUDIT_LEGACY?', 'servedRoot=process.env.AUDIT_ASSETS?path.resolve(root,process.env.AUDIT_ASSETS):process.env.AUDIT_LEGACY?');(R/'tools/run-v035-layouts.cjs').write_text(s,encoding='utf-8')
run('layouts',[str(R/'pc-runtime/electron.exe'),'tools/run-v035-layouts.cjs'],extra,'verification-v035/release/layouts/layouts-report.json')
s=(R/'tools/run-v034-waterfall.cjs').read_text(encoding='utf-8').replace("out=path.join(root,'verification-v034'","out=path.join(root,'verification-v035'")
(R/'tools/run-v035-waterfall.cjs').write_text(s,encoding='utf-8')
run('waterfall',[str(R/'pc-runtime/electron.exe'),'tools/run-v035-waterfall.cjs'],{'PLATFORMS':'1','RELEASE':'1','COMBAT_ASSETS':'build-cache/mobile-v035-assets/www','COMBAT_TAG':'waterfall-final'},'verification-v035/waterfall-final/report.json')
run('practice-all',[str(R/'pc-runtime/electron.exe'),'tools/check-mobile-practice-v031.cjs'],{'PRACTICE_ASSETS':'build-cache/mobile-v035-assets/www','PRACTICE_OUTPUT':'verification-v035-mobile/practice-all','PRACTICE_PROFILE':'v035'},'verification-v035-mobile/practice-all/report.json')
run('touch',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v035.cjs'],{'MOBILE_TEST_TAG':'touch-v035'},'verification-v035-mobile/touch-v035/report.json')
run('hd-failure',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v035-recovery.cjs'],{'TEST_MOBILE':'1','TEST_FAULT':'hd-fail'},'verification-v035-mobile/mobile-hd-fail/report.json')
run('pc-package',[str(R/'dist/ContraHD-PC-v035/ContraHD.exe'),'--verify-dir='+str(R/'verification-v035/pc-package')],{},'verification-v035/pc-package/pc-verification.json')
run('parity',[str(R/'pc-runtime/electron.exe'),'tools/parity-mobile-v035.cjs'],{'ELECTRON_RUN_AS_NODE':'1'},'verification-v035-mobile/native-transpile-parity.json')
print('All final v035 checks passed.',flush=True)
