from pathlib import Path
import subprocess,os,json,concurrent.futures
R=Path(__file__).resolve().parents[1]
def run(job):
    name,script,fault=job
    env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env['TEST_MOBILE']='0';env['TEST_FAULT']=fault
    with (R/f'verification-v029/{name}.stdout.txt').open('w') as out,(R/f'verification-v029/{name}.stderr.txt').open('w') as err:
        p=subprocess.run([str(R/'pc-runtime/electron.exe'),script],cwd=R,env=env,stdout=out,stderr=err,timeout=210,creationflags=subprocess.CREATE_NO_WINDOW)
    assert p.returncode==0,(name,p.returncode)
    if fault:
        result=json.loads((R/f'verification-v029/pc-{fault}/report.json').read_text(encoding='utf-8'));assert result['passed'],result
    else:
        result=json.loads((R/'verification-v029/preview-check.json').read_text(encoding='utf-8'));assert len(result)==10 and all(x['unchanged'] and x['reversible'] and x['unsafe']==0 and x['webglError']==0 for x in result)
    print(name+' passed',flush=True)
jobs=[('previews','tools/preview-v029-depth.cjs','')]+[(f'pc-{fault}','tools/test-v029-recovery.cjs',fault) for fault in ['normal','stage-one-missing','depth-fail']]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(run,jobs))
