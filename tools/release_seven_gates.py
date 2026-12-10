"""User's seven mandatory gates supersede historical release evidence."""
from pathlib import Path
import hashlib, json, shutil

def effect_files(root):
    paths=json.loads((root/'art/environment-current-assets.json').read_text(encoding='utf8'))['files']
    for name in paths:
        p=root/name
        if not name.startswith('art/') or not p.resolve().is_relative_to(root.resolve()) or not p.is_file():
            raise SystemExit('Missing/invalid current effect resource: '+name)
    # Claude owns these resources; package every file without changing them.
    claude = sorted(p for p in (root/'art/fx-claude').rglob('*') if p.is_file())
    required = ['stage3-water-mask-hd.png', 'stage3-water-tex.webp', 'stage3-foam-hd.json']
    for name in required:
        if not (root/'art/fx-claude'/name).is_file():
            raise SystemExit('Missing Claude effect resource: '+name)
    if not (root/'pc-app/fx-claude.js').is_file():
        raise SystemExit('Missing Claude effect script')
    return sorted(set([root/name for name in paths] + claude))

def copy_effect_assets(root, game):
    for p in [root/'art/environment-current-assets.json',*effect_files(root)]:
        target=game/p.relative_to(root)
        target.parent.mkdir(parents=True,exist_ok=True)
        shutil.copy2(p,target)

def runtime_hash(root):
    h=hashlib.sha256()
    files=sorted([*(root/'pc-app').glob('*.js'),*(root/'pc-app').glob('*.css'),root/'pc-app/preview.html',root/'playtest/jp-core.js',root/'playtest/vendor/jsnes.js',root/'art/environment-current-assets.json',*effect_files(root)])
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
