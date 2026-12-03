from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];read=lambda p:json.loads(p.read_text(encoding='utf-8'));package=R/'dist/ContraHD-PC-v015';game=package/'resources/app/game';build=read(R/'dist/build-v015.json');load=read(R/'build-cache/v015-packaged-load.json');assert load['passed'],load
reports=[read(R/'verification-v015'/n)for n in ['stage1-report.json','weapon-report.json','weapon-extra-report.json','presentation-report.json','continuity-report.json','art-report.json']];assert all(d['passed']for d in reports)
files=[]
for p in game.rglob('*'):
 if not p.is_file():continue
 rel=p.relative_to(game);assert p.read_bytes()==(R/rel).read_bytes(),str(rel);files.append(str(rel))
assert read(package/'resources/app/package.json')['version']=='0.15.0'
with zipfile.ZipFile(build['zip'])as z:
 assert z.testzip()is None
 for rel in files:assert z.read(package.name+'/resources/app/game/'+rel.replace('\\','/'))==(R/rel).read_bytes(),rel
assert hashlib.sha256(Path(build['zip']).read_bytes()).hexdigest()==build['sha256']
old=read(R/'dist/build-v014.json');assert hashlib.sha256(Path(old['zip']).read_bytes()).hexdigest()==old['sha256']
assert (R/'playtest/jp-core.js').read_bytes()==(R/'build-cache/before-v015/playtest/jp-core.js').read_bytes()
for name in ['stage1-materials-v013.js','stage1-actors-v013.js','combat-actors-v012.js','campaign-actors-v011.js','materials-v010.js','campaign-materials-v011.js','stage1-presentation-v014.js','native-actors.js','world.js']:
 assert (R/'pc-app'/name).read_bytes()==(R/'build-cache/before-v015/pc-app'/name).read_bytes(),name
before=(R/'build-cache/before-v015/pc-app/game.js').read_text(encoding='utf-8');after=(R/'pc-app/game.js').read_text(encoding='utf-8');assert before.replace('renderer=new StageOneMaterialRenderer()','renderer=new UnifiedStageOneRenderer()')==after
handoffs=[R/'HANDOFF.md']+list((R/'docs').glob('*HANDOFF*.md'))+list((R/'build-cache').rglob('HANDOFF*.md'))
for p in handoffs:
 text=p.read_text(encoding='utf-8');assert all(s in text for s in ['只做高清化','障碍点','跳跃点','伏兵']),str(p)
assert 'ContraHD-PC-v015' in (R/'launch-playtest.cmd').read_text(encoding='utf-8')
total=sum(d.get('frames',0)for d in reports);report=dict(passed=True,source_parity_files=len(files),zip_crc_passed=True,old_v014_zip_unchanged=True,native_adapter_unchanged=True,game_change_only_renderer_constructor=True,existing_actors_and_material_renderers_unchanged=True,handoffs_with_principle=len(handoffs),tested_frames=total,stage1_clear=reports[0]['fullStage1Complete'],full_campaign_complete=False,zip_bytes=build['zip_bytes'],sha256=build['sha256'])
(R/'build-cache/v015-package-integrity.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
