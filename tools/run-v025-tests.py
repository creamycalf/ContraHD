from pathlib import Path
import subprocess, os, json, sys
ROOT=Path(__file__).resolve().parents[1]
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
for target in ['pc','mobile']:
    env['TEST_MOBILE']='1' if target=='mobile' else '0'
    for fault in ['normal','hd-fail','hd-stall','core-fail','audio-stall']:
        tag=target+'-'+fault;env['TEST_FAULT']=fault
        existing=ROOT/f'verification-v025/{tag}/report.json'
        if '--resume' in sys.argv and existing.exists() and json.loads(existing.read_text(encoding='utf-8')).get('passed'):
            print(tag+' already passed; unchanged source',flush=True)
            continue
        with (ROOT/f'build-cache/v025-{tag}-out.txt').open('w') as out,(ROOT/f'build-cache/v025-{tag}-error.txt').open('w') as err:
            subprocess.run([str(ROOT/'pc-runtime/electron.exe'),'tools/test-v025-recovery.cjs'],cwd=ROOT,env=env,stdout=out,stderr=err,timeout=210,creationflags=subprocess.CREATE_NO_WINDOW)
        report=json.loads((ROOT/f'verification-v025/{tag}/report.json').read_text(encoding='utf-8'))
        assert report['passed'],report
        print(tag+' passed ('+str(len(report['checks']))+' checks)',flush=True)
