"""Archive integrity and packaged/source parity only; never launches gameplay."""
from pathlib import Path
import hashlib,json,zipfile
ROOT=Path(__file__).resolve().parents[1];dist=ROOT/'dist';package=dist/'ContraHD-PC-v012'
game=package/'resources/app/game';build=json.loads((dist/'build-v012.json').read_text())
files=['pc-app/index.html','pc-app/game.js','pc-app/campaign-actors-v011.js','pc-app/combat-actors-v012.js','playtest/jp-core.js','art/v012-combat/combat-0.png','art/v012-combat/combat-1.png','art/v012-combat/reference/actor-sheets.json']
for name in files:assert (game/name).read_bytes()==(ROOT/name).read_bytes(),name
assert json.loads((package/'resources/app/package.json').read_text())['version']=='0.12.0'
archive=Path(build['zip']);assert hashlib.sha256(archive.read_bytes()).hexdigest()==build['sha256']
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for name in files:assert z.read(package.name+'/resources/app/game/'+name)==(ROOT/name).read_bytes(),name
old=json.loads((dist/'build-v011.json').read_text());assert hashlib.sha256(Path(old['zip']).read_bytes()).hexdigest()==old['sha256']
handoffs=[ROOT/'HANDOFF.md']+list((ROOT/'docs').glob('*HANDOFF*.md'))+list((ROOT/'build-cache').rglob('HANDOFF*.md'))
for file in handoffs:
    s=file.read_text(encoding='utf-8');assert '只做高清化' in s and '障碍点' in s and '跳跃点' in s and '伏兵' in s,file
report={'kind':'package-integrity-only','gameplayTests':'deferred','passed':True,'zip_crc_passed':True,'source_parity_files':files,'version':'0.12.0','old_v011_zip_unchanged':True,'handoffs_with_principle':len(handoffs),'zip_bytes':archive.stat().st_size,'sha256':build['sha256']}
(ROOT/'build-cache/v012-package-integrity.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False))
