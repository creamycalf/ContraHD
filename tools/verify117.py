"""Assemble the local gallery after both serial runs have exited."""
from pathlib import Path
import sys,subprocess,json,re,hashlib
tag=sys.argv[1]
def run(name,arg):
 subprocess.run([sys.executable,'-X','utf8','tools/'+name+'117.py',arg],check=True)
for side in ('dev','pkg'):
 run('edges',tag+'-'+side)
 run('lines',tag+'-'+side)
 run('wind',tag+'-normal-live-'+side+('-normal-live' if side=='pkg' else ''))
for name in ['summary','rocks','clips','gallery']:run(name,tag)
out=Path('verification-current')/(tag+'-summary')
for url in re.findall(r'(?:href|src)="([^"]+)"',(out/'index.html').read_text(encoding='utf8')):
 assert (out/url).is_file(),url
package=Path('dist/ContraHD-PC-v117-R4-Review/resources/app/game')
hashes={}
for n in ('campaign-whole-v020.js','flow-v058.js','front-v109.js','game-modern-v088.js','ledges117.json','new-art-trial.js','presentation-v111.js','scenery-v112.js','stage-resource-preload.js','fx-claude.js','surface-detail-v044.js'):
 p=Path('pc-app')/n
 assert p.read_bytes()==(package/p).read_bytes(),n
 hashes[n]=hashlib.sha256(p.read_bytes()).hexdigest()
(out/'runtime-sha256.json').write_text(json.dumps(hashes,indent=2))
print('Runtime files and gallery links verified')
