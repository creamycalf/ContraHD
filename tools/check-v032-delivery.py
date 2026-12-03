from pathlib import Path
import subprocess,os,json,zipfile,hashlib
R=Path(__file__).resolve().parents[1];V=R/'verification-v032-mobile'
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
def run(tag,args,extra,report):
 e=env.copy();e.update(extra)
 with (V/(tag+'.log')).open('w') as out,(V/(tag+'.err')).open('w') as err:
  p=subprocess.run(args,cwd=R,env=e,stdout=out,stderr=err,timeout=600,creationflags=subprocess.CREATE_NO_WINDOW)
 d=json.loads((R/report).read_text(encoding='utf-8'));assert p.returncode==0 and d['passed'],d
 print(tag+' passed',flush=True)
run('practice-all',[str(R/'pc-runtime/electron.exe'),'tools/check-mobile-practice-v031.cjs'],{'PRACTICE_ASSETS':'build-cache/mobile-v032-assets/www','PRACTICE_OUTPUT':'verification-v032-mobile/practice-all','PRACTICE_PROFILE':'v032'},'verification-v032-mobile/practice-all/report.json')
run('touch',[str(R/'pc-runtime/electron.exe'),'tools/test-mobile-v032.cjs'],{'MOBILE_TEST_TAG':'touch-v032'},'verification-v032-mobile/touch-v032/report.json')
run('pc-package',[str(R/'dist/ContraHD-PC-v032/ContraHD.exe'),'--verify-dir='+str(R/'verification-v032/pc-package')],{},'verification-v032/pc-package/pc-verification.json')
print('All delivery runtime checks passed.',flush=True)
