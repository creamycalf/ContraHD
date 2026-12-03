from pathlib import Path
import os,subprocess,json

R=Path(__file__).resolve().parents[1];V=R/'verification-v030-mobile'
def run(name,script,extra,report):
    env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
    for key in ['MOBILE_ASSET_FAULT','MOBILE_BOOT_FAULT','MOBILE_DECODE_FAULT','TEST_FAULT','TEST_MOBILE']:env.pop(key,None)
    env.update(extra)
    with (V/f'{name}.stdout.txt').open('w') as out,(V/f'{name}.stderr.txt').open('w') as err:
        p=subprocess.run([str(R/'pc-runtime/electron.exe'),script],cwd=R,env=env,stdout=out,stderr=err,timeout=330,creationflags=subprocess.CREATE_NO_WINDOW)
    result=json.loads((V/report).read_text(encoding='utf-8'));assert p.returncode==0 and result.get('passed'),result
    print(name+' passed',flush=True)
run('touch','tools/test-mobile-v030.cjs',{'MOBILE_TEST_TAG':'touch'},'touch/report.json')
run('boot-fail','tools/test-mobile-v030.cjs',{'MOBILE_TEST_TAG':'boot-fail','MOBILE_BOOT_FAULT':'1'},'boot-fail/report.json')
run('hd-fail','tools/test-mobile-v030-recovery.cjs',{'TEST_MOBILE':'1','TEST_FAULT':'hd-fail'},'mobile-hd-fail/report.json')
run('audio-stall','tools/test-mobile-v030-recovery.cjs',{'TEST_MOBILE':'1','TEST_FAULT':'audio-stall'},'mobile-audio-stall/report.json')
