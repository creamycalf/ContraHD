from pathlib import Path
import os,subprocess,json
R=Path(__file__).resolve().parents[1];V=R/'verification-v031-mobile'
# Use the current verified touch/recovery harnesses without modifying v030.
t=(R/'tools/test-mobile-v030.cjs').read_text(encoding='utf-8').replace('v030','v031')
(R/'tools/test-mobile-v031.cjs').write_text(t,encoding='utf-8')
t=(R/'tools/test-v030-recovery.cjs').read_text(encoding='utf-8').replace('build-cache/mobile-v027-assets','build-cache/mobile-v031-assets').replace("'verification-v030'","'verification-v031-mobile'").replace('v030-profile-','v031-mobile-recovery-')
(R/'tools/test-mobile-v031-recovery.cjs').write_text(t,encoding='utf-8')
def run(tag,script,extra,report):
    env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
    for key in ['PRACTICE_PENDING','PRACTICE_CANCEL','PRACTICE_FAIL','MOBILE_ASSET_FAULT','MOBILE_BOOT_FAULT','TEST_MOBILE','TEST_FAULT']:env.pop(key,None)
    env.update(extra)
    with (V/f'{tag}.stdout.txt').open('w') as out,(V/f'{tag}.stderr.txt').open('w') as err:
        p=subprocess.run([str(R/'pc-runtime/electron.exe'),script],cwd=R,env=env,stdout=out,stderr=err,timeout=370,creationflags=subprocess.CREATE_NO_WINDOW)
    result=json.loads((R/report).read_text(encoding='utf-8'));assert p.returncode==0 and result.get('passed'),result
    print(tag+' passed',flush=True)
for tag,extra in [('practice-all',{}),('practice-wait',{'PRACTICE_PENDING':'1'}),('practice-cancel',{'PRACTICE_PENDING':'1','PRACTICE_CANCEL':'1'}),('practice-failure',{'PRACTICE_FAIL':'1'})]:
    args={'PRACTICE_ASSETS':'build-cache/mobile-v031-assets/www','PRACTICE_OUTPUT':'verification-v031-mobile/'+tag,'PRACTICE_PROFILE':tag};args.update(extra)
    run(tag,'tools/check-mobile-practice-v031.cjs',args,'verification-v031-mobile/'+tag+'/report.json')
run('touch','tools/test-mobile-v031.cjs',{'MOBILE_TEST_TAG':'touch'},'verification-v031-mobile/touch/report.json')
run('hd-fail','tools/test-mobile-v031-recovery.cjs',{'TEST_MOBILE':'1','TEST_FAULT':'hd-fail'},'verification-v031-mobile/mobile-hd-fail/report.json')
