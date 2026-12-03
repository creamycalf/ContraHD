from pathlib import Path
import hashlib,json,zipfile
R=Path(__file__).resolve().parents[1];package=R/'dist/ContraHD-PC-v014';game=package/'resources/app/game';build=json.loads((R/'dist/build-v014.json').read_text(encoding='utf-8'));load=json.loads((R/'build-cache/v014-packaged-load.json').read_text(encoding='utf-8'));assert load['passed'],load
reports=[json.loads((R/'verification-v014'/n).read_text(encoding='utf-8'))for n in ['stage1-report.json','weapon-report.json','weapon-extra-report.json','presentation-report.json','visual-report.json']];assert all(d['passed']for d in reports)
files=[]
for p in game.rglob('*'):
 if not p.is_file():continue
 rel=p.relative_to(game);assert p.read_bytes()==(R/rel).read_bytes(),str(rel);files.append(str(rel))
assert json.loads((package/'resources/app/package.json').read_text(encoding='utf-8'))['version']=='0.14.0'
with zipfile.ZipFile(build['zip'])as z:
 assert z.testzip()is None
 for rel in files:assert z.read(package.name+'/resources/app/game/'+rel.replace('\\','/'))==(R/rel).read_bytes(),rel
assert hashlib.sha256(Path(build['zip']).read_bytes()).hexdigest()==build['sha256']
old=json.loads((R/'dist/build-v013.json').read_text(encoding='utf-8'));assert hashlib.sha256(Path(old['zip']).read_bytes()).hexdigest()==old['sha256']
previous=(R/'build-cache/before-v014/playtest/jp-core.js').read_text(encoding='utf-8');current=(R/'playtest/jp-core.js').read_text(encoding='utf-8');old_line='      for(let i=0;i<64;i++)if(entities.has(this.entityOwners?.[i])){const o=i*4;hide.add(`${a[o]},${a[o+1]},${a[o+2]},${a[o+3]}`)}';new_line='      const indices=this.hdSpriteIndices?this.hdSpriteIndices():new Set();\n      for(let i=0;i<64;i++)if(entities.has(this.entityOwners?.[i])||indices.has(i)){const o=i*4;hide.add(`${a[o]},${a[o+1]},${a[o+2]},${a[o+3]}`)}';assert previous.replace(old_line,new_line)==current,'Core changes exceeded presentation filter'
for name in ['stage1-materials-v013.js','stage1-actors-v013.js','combat-actors-v012.js','campaign-actors-v011.js','materials-v010.js','campaign-materials-v011.js']:
 assert (R/'pc-app'/name).read_bytes()==(R/'build-cache/before-v014/pc-app'/name).read_bytes(),name
handoffs=[R/'HANDOFF.md']+list((R/'docs').glob('*HANDOFF*.md'))+list((R/'build-cache').rglob('HANDOFF*.md'))
for p in handoffs:
 t=p.read_text(encoding='utf-8');assert all(s in t for s in ['只做高清化','障碍点','跳跃点','伏兵']),str(p)
total=sum(d.get('frames',0)for d in reports[:4]);report=dict(passed=True,source_parity_files=len(files),zip_crc_passed=True,old_v013_zip_unchanged=True,core_change_only_presentation_filter=True,world_renderers_unchanged=True,handoffs_with_principle=len(handoffs),tested_frames=total,stage1_clear=reports[0]['fullStage1Complete'],full_campaign_complete=False,zip_bytes=build['zip_bytes'],sha256=build['sha256'])
(R/'build-cache/v014-package-integrity.json').write_text(json.dumps(report,indent=2));print(json.dumps(report))
