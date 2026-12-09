"""User's seven mandatory gates supersede historical release evidence."""
from pathlib import Path
import hashlib, json

def runtime_hash(root):
    h=hashlib.sha256()
    files=sorted([*(root/'pc-app').glob('*.js'),*(root/'pc-app').glob('*.css'),root/'pc-app/preview.html',root/'playtest/jp-core.js',root/'playtest/vendor/jsnes.js'])
    for p in files:
        h.update(p.relative_to(root).as_posix().encode());h.update(p.read_bytes())
    return h.hexdigest()

def validate(root):
    j=json.loads((root/'docs/SEVEN_GATES.json').read_text(encoding='utf8'))
    missing=[g['name'] for g in j['gates'] if not g.get('passed')]
    if len(j['gates'])!=7 or missing or not j.get('releaseAllowed'):
        raise SystemExit('Release blocked by user seven-item gate: '+', '.join(missing))
    if j.get('runtimeHash')!=runtime_hash(root):
        raise SystemExit('Release blocked: evidence does not match current runtime')
    for g in j['gates']:
        if not g.get('evidence') or any(not (root/p).is_file() for p in g['evidence']):
            raise SystemExit('Release blocked: missing evidence '+g['name'])
    perf=json.loads((root/'docs/PERF_SEVEN_FINAL.json').read_text(encoding='utf8'))
    expected={(s,m,w,h) for s in range(1,9) for m in ['stretch','wide','original'] for w,h in [(1280,720),(1920,1080)]}
    actual={(q['stage'],q['mode'],q['width'],q['height']) for q in perf['cases']}
    if actual!=expected or len(perf['cases'])!=48 or perf.get('runtimeHash')!=runtime_hash(root):
        raise SystemExit('Release blocked: incomplete/stale48-case performance matrix')
    for q in perf['cases']:
        if not(q['menuStarted'] and q['seconds']>=120 and q['over33']<=3 and q['over100']==0 and q['stalls']==0 and q['transitionsPassed']):
            raise SystemExit('Release blocked: failed performance case '+str(q))
    soak=perf['exeSoak']
    if not(soak['seconds']>=600 and soak['passed'] and soak['memoryReviewed'] and soak['gpuMemoryReviewed']):
        raise SystemExit('Release blocked: packaged-exe ten-minute soak incomplete')
    return True

if __name__=='__main__':validate(Path(__file__).resolve().parents[1])
