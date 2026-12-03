from pathlib import Path
import subprocess,os,json
R=Path(__file__).resolve().parents[1];V=R/'verification-v035-mobile';env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
def run(tag,args,extra,report,flags=('passed',)):
    e=env.copy();e.update(extra)
    with (V/('final-alpha-'+tag+'.log')).open('w') as out,(V/('final-alpha-'+tag+'.err')).open('w') as err:
        p=subprocess.run(args,cwd=R,env=e,stdout=out,stderr=err,timeout=900,creationflags=subprocess.CREATE_NO_WINDOW)
    d=json.loads((R/report).read_text(encoding='utf-8'));assert p.returncode==0 and all(d[f] for f in flags),(tag,{f:d.get(f) for f in flags},d.get('failure'))
    if 'inspection' in d:assert not d['inspection']['fallbacks'] and not d['inspection']['bounds'],tag
    print(tag+' passed',flush=True)
# Build test harness variants only. Keep production and native state untouched.
for source,target,qa in [('run-v035-audit.cjs','run-v035-alpha-audit.cjs','qa-v035-overall.js'),('run-v035-deep.cjs','run-v035-alpha-deep.cjs','qa-v035-deep.js')]:
    q=(R/'tools'/qa).read_text(encoding='utf-8').replace('for(const test of cases){',"for(const test of cases.filter(t=>/^(base[24]-|action-[24]-|deep-[24]-)/.test(t.name))){")
    (R/'tools'/qa.replace('.js','-alpha.js')).write_text(q,encoding='utf-8')
    s=(R/'tools'/source).read_text(encoding='utf-8').replace(qa,qa.replace('.js','-alpha.js'))
    (R/'tools'/target).write_text(s,encoding='utf-8')
extra={'AUDIT_TAG':'final-alpha','AUDIT_ASSETS':'build-cache/mobile-v035-assets/www'}
for mode in ['routes','actions','deep','focused','settings','base4-actions']:
    script='run-v035-alpha-deep.cjs' if mode=='deep' else 'run-v035-alpha-audit.cjs' if mode in ['routes','actions'] else 'run-v035-focused.cjs' if mode=='focused' else 'run-v035-audit.cjs'
    run(mode,[str(R/'pc-runtime/electron.exe'),'tools/'+script,'--mode='+mode],extra,'verification-v035/final-alpha/'+mode+'/'+mode+'-report.json',('nativeParityPassed','visualCoveragePassed'))
run('layouts',[str(R/'pc-runtime/electron.exe'),'tools/run-v035-layouts.cjs'],extra,'verification-v035/final-alpha/layouts/layouts-report.json')
run('practice-all',[str(R/'pc-runtime/electron.exe'),'tools/check-mobile-practice-v031.cjs'],{'PRACTICE_ASSETS':'build-cache/mobile-v035-assets/www','PRACTICE_OUTPUT':'verification-v035-mobile/practice-all','PRACTICE_PROFILE':'v035-alpha'},'verification-v035-mobile/practice-all/report.json')
run('touch',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v035.cjs'],{'MOBILE_TEST_TAG':'touch-v035'},'verification-v035-mobile/touch-v035/report.json')
run('hd-failure',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v035-recovery.cjs'],{'TEST_MOBILE':'1','TEST_FAULT':'hd-fail'},'verification-v035-mobile/mobile-hd-fail/report.json')
run('pc-package',[str(R/'dist/ContraHD-PC-v035/ContraHD.exe'),'--verify-dir='+str(R/'verification-v035/pc-package')],{},'verification-v035/pc-package/pc-verification.json')
print('All final alpha checks passed.',flush=True)
