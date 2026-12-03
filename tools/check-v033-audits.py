from pathlib import Path
import os,subprocess,json
R=Path(__file__).resolve().parents[1];V=R/'verification-v033';env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env['AUDIT_TAG']='release'
for mode in ['routes','mechanisms','snapshots','settings','actions']:
 with (V/(mode+'.log')).open('w') as out,(V/(mode+'.err')).open('w') as err:
  p=subprocess.run([str(R/'pc-runtime/electron.exe'),'tools/run-v033-audit.cjs','--mode='+mode],cwd=R,env=env,stdout=out,stderr=err,timeout=700,creationflags=subprocess.CREATE_NO_WINDOW)
 d=json.loads((V/'release'/mode/(mode+'-report.json')).read_text(encoding='utf-8'));assert p.returncode==0 and d['nativeParityPassed'],d
 if mode!='settings':assert d['visualCoveragePassed'],d
 print(mode+' passed',flush=True)
