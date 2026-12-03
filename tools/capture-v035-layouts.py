from pathlib import Path
import subprocess,os
R=Path(__file__).resolve().parents[1]
s=(R/'tools/qa-v033-layouts.js').read_text(encoding='utf-8').replace("if(boss||page===pages[0]||page===pages[pages.length-1]||s.kind==='rooms'){","if(true){")
(R/'tools/qa-v035-layouts.js').write_text(s,encoding='utf-8')
s=(R/'tools/run-v034-layouts.cjs').read_text(encoding='utf-8').replace('verification-v034','verification-v035').replace('v034-profile','v035-profile').replace('qa-v033-layouts.js','qa-v035-layouts.js')
(R/'tools/run-v035-layouts.cjs').write_text(s,encoding='utf-8')
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None);env['AUDIT_TAG']='all-pages'
with (R/'verification-v035/layouts.log').open('w') as out,(R/'verification-v035/layouts.err').open('w') as err:subprocess.run([str(R/'pc-runtime/electron.exe'),'tools/run-v035-layouts.cjs'],cwd=R,env=env,stdout=out,stderr=err,check=True,timeout=600,creationflags=subprocess.CREATE_NO_WINDOW)
