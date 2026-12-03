from pathlib import Path
import json,subprocess,os
R=Path(__file__).resolve().parents[1];D=R/'verification-v035/candidate/deep';rows=[]
for kind in ['background','actor']:
 for p in sorted(D.glob('missing-'+kind+'-*.json')):
  d=json.loads(p.read_text());dest=R/'verification-v035/source'/('fix-'+p.stem+'-state.json');dest.write_text(json.dumps(d['state']))
  rows.append({'name':'fix-'+p.stem,'seed':dest.relative_to(R).as_posix(),'inputs':[[1] for _ in range(32)],'captures':[0,16]})
(R/'verification-v035/focused-cases.json').write_text(json.dumps(rows))
s=(R/'tools/qa-v020-overall.js').read_text(encoding='utf-8').replace("if(mode==='routes'){","if(mode==='focused'){cases.push(...await fetch('/verification-v035/focused-cases.json').then(r=>r.json()));}else if(mode==='routes'){")
(R/'tools/qa-v035-focused.js').write_text(s,encoding='utf-8');s=(R/'tools/run-v035-audit.cjs').read_text(encoding='utf-8').replace('qa-v020-overall.js','qa-v035-focused.js');(R/'tools/run-v035-focused.cjs').write_text(s,encoding='utf-8')
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env['AUDIT_TAG']='fixed'
with (R/'verification-v035/focused.log').open('w') as out,(R/'verification-v035/focused.err').open('w') as err:subprocess.run([str(R/'pc-runtime/electron.exe'),'tools/run-v035-focused.cjs','--mode=focused'],cwd=R,env=env,stdout=out,stderr=err,check=True,timeout=600,creationflags=subprocess.CREATE_NO_WINDOW)
