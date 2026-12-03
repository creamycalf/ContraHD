from pathlib import Path
import subprocess,time,sys,re,json
R=Path(__file__).resolve().parents[1];log=R/'build-cache/v035-alpha-checks.log'
for _ in range(400):
    if 'All final alpha checks passed.' in log.read_text(encoding='utf-8'):break
    time.sleep(3)
else:raise RuntimeError('Final alpha checks did not finish successfully')
for script in ['finalize-v035.py','contact-v035-actions.py','review-v035.py']:
    subprocess.run([sys.executable,'tools/'+script],cwd=R,check=True,creationflags=subprocess.CREATE_NO_WINDOW)
p=R/'verification-v035/review.html';s=p.read_text(encoding='utf-8')
for link in re.findall(r'(?:href|src)="([^"]+)"',s):
    assert (p.parent/link).resolve().is_file(),link
d=json.loads((R/'verification-v035-mobile/delivery.json').read_text(encoding='utf-8'))
assert d['passed'] and len(d['files'])==2
print('Final v035 delivery, archive contents and all review links verified.',flush=True)
