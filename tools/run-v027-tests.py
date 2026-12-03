from pathlib import Path
import concurrent.futures,subprocess,os,json
R=Path(__file__).resolve().parents[1]
def run(job):
 target,fault=job;tag=target+'-'+fault;env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env['TEST_MOBILE']='1' if target=='mobile' else '0';env['TEST_FAULT']=fault
 with (R/f'verification-v027/{tag}.stdout.txt').open('w') as out,(R/f'verification-v027/{tag}.stderr.txt').open('w') as err:
  subprocess.run([str(R/'pc-runtime/electron.exe'),'tools/test-v027-recovery.cjs'],cwd=R,env=env,stdout=out,stderr=err,timeout=210,creationflags=subprocess.CREATE_NO_WINDOW)
 report=json.loads((R/f'verification-v027/{tag}/report.json').read_text(encoding='utf-8'));assert report.get('passed'),report
 print(tag+' passed',flush=True)
jobs=[(target,fault) for fault in ['normal','depth-art-missing','depth-tree-missing','depth-fail'] for target in ['pc','mobile']]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:list(pool.map(run,jobs))
