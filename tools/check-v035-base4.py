from pathlib import Path
import subprocess,os,time,json
R=Path(__file__).resolve().parents[1]
log=R/'build-cache/v035-final-checks.log'
for _ in range(600):
    if 'All final v035 checks passed.' in log.read_text(encoding='utf-8'):
        break
    time.sleep(3)
else: raise RuntimeError('Final primary checks did not complete successfully')
env=os.environ.copy();env.pop('ELECTRON_RUN_AS_NODE',None)
env.update(AUDIT_TAG='release',AUDIT_ASSETS='build-cache/mobile-v035-assets/www')
p=subprocess.run([str(R/'pc-runtime/electron.exe'),'tools/run-v035-audit.cjs','--mode=base4-actions'],cwd=R,env=env,timeout=600,creationflags=subprocess.CREATE_NO_WINDOW)
d=json.loads((R/'verification-v035/release/base4-actions/base4-actions-report.json').read_text(encoding='utf-8'))
assert p.returncode==0 and d['nativeParityPassed'] and d['visualCoveragePassed']
assert not d['inspection']['fallbacks'] and not d['inspection']['bounds']
assert len(d['cases'])==16 and d['nativeFrames']==768
visible=sum(bool(r['capturedActors'][0]['player'].get('visible')) for r in d['cases'])
assert visible==16,visible
assert len({str(r['capturedActors'][0]['player'].get('index')) for r in d['cases']})>=3
print('Base4 supplemental action captures passed: all 16 visible.',flush=True)
