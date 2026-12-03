"""Archive/source parity, source replay integrity and retained-build checks."""
from pathlib import Path
import json,hashlib,zipfile
ROOT=Path(__file__).resolve().parents[1];package=ROOT/'dist/ContraHD-PC-v013';game=package/'resources/app/game';build=json.loads((ROOT/'dist/build-v013.json').read_text())
main=json.loads((ROOT/'verification-v013/stage1-report.json').read_text());weapons=json.loads((ROOT/'verification-v013/weapon-report.json').read_text());extra=json.loads((ROOT/'verification-v013/weapon-extra-report.json').read_text())
assert main['passed'] and main['fullStage1Complete'] and weapons['passed'] and extra['passed']
files=[]
for p in game.rglob('*'):
    if not p.is_file():continue
    rel=p.relative_to(game);source=ROOT/rel;assert source.is_file(),str(rel);assert p.read_bytes()==source.read_bytes(),str(rel);files.append(str(rel))
assert json.loads((package/'resources/app/package.json').read_text())['version']=='0.13.0'
archive=Path(build['zip']);assert hashlib.sha256(archive.read_bytes()).hexdigest()==build['sha256']
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    for name in ['pc-app/game.js','pc-app/stage1-materials-v013.js','pc-app/stage1-actors-v013.js','art/v013-stage1/reference/player-sheets.json']:
        assert z.read(package.name+'/resources/app/game/'+name)==(ROOT/name).read_bytes()
old=json.loads((ROOT/'dist/build-v012.json').read_text());assert hashlib.sha256(Path(old['zip']).read_bytes()).hexdigest()==old['sha256']
assert hashlib.sha256((ROOT/'playtest/jp-core.js').read_bytes()).hexdigest()=='e519fa8f7798a38b7e40d5c50a2bf54cd457c7a122de475e5fd4e76026284708'
handoffs=[ROOT/'HANDOFF.md']+list((ROOT/'docs').glob('*HANDOFF*.md'))+list((ROOT/'build-cache').rglob('HANDOFF*.md'))
for p in handoffs:
    text=p.read_text(encoding='utf-8');assert '只做高清化' in text and '障碍点' in text and '跳跃点' in text and '伏兵' in text,p
report=dict(passed=True,kind='package-integrity-and-recorded-acceptance',source_parity_files=len(files),zip_crc_passed=True,old_v012_zip_unchanged=True,native_adapter_unchanged=True,handoffs_with_principle=len(handoffs),main_frames=main['frames'],weapon_probe_frames=weapons['frames']+extra['frames'],first_stage_clear=True,full_campaign_complete=False,sha256=build['sha256'],zip_bytes=archive.stat().st_size)
(ROOT/'build-cache/v013-package-integrity.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps(report))
