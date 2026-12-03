from pathlib import Path
from PIL import Image
import hashlib,json,difflib
R=Path(__file__).resolve().parents[1];A=R/'art/v018-worlds';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();m=json.loads((A/'production-manifest.json').read_text());checks=[]
def check(name,value,details=None):
 checks.append(dict(name=name,passed=bool(value),details=details))
for r in m['originals']+m['supplemental_originals']:
 file=A/(r.get('asset')or'base-player.png');source=Path(r['source']);im=Image.open(file);check(r['name']+'-original-byte-identity',file.read_bytes()==source.read_bytes()and sha(file)==r['sha256'],list(im.size));check(r['name']+'-prompt-preserved',(A/r['prompt']).is_file())
c=json.loads((A/'campaign.json').read_text());check('eight-maps-two-boss-rooms',len(c['stages'])==8 and sum('boss'in s for s in c['stages'])==2)
for s in c['stages']:
 for a in [s]+([s['boss']]if 'boss'in s else []):
  reg=a['registration'];f=A/(reg['name']+'-uv.bin');check(reg['name']+'-uv-size',f.stat().st_size==reg['width']*reg['height']*4);check(reg['name']+'-geometry-status-honest',reg['exact_geometry_accepted']is False)
check('rom-unchanged',hashlib.sha1((R.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes()).hexdigest()==c['rom_sha1'])
check('native-core-unchanged',(R/'playtest/jp-core.js').read_bytes()==(R/'build-cache/before-v018/playtest/jp-core.js').read_bytes())
check('v016-archive-preserved',sha(R/'dist/ContraHD-PC-v016.zip')=='1aadd5096c1f60d3dc54221b77ba71577a975f398cfb00d4927d05d60bc66f0c')
handoffs=[R/'HANDOFF.md']+list((R/'docs').glob('*HANDOFF*'))+list((R/'docs').glob('*handoff*'))
for p in set(handoffs):
 if p.is_file():
  t=p.read_text(encoding='utf-8-sig');check('handoff-principles-'+p.name,all(word in t for word in ['难度','规则','障碍点','跳跃点','伏兵']))
out=R/'verification-v018/assets-report.json';out.write_text(json.dumps(dict(passed=all(c['passed']for c in checks),checks=checks),indent=2),encoding='utf-8');print(json.dumps(dict(checks=len(checks),passed=all(c['passed']for c in checks),failures=[c for c in checks if not c['passed']]),ensure_ascii=False))
