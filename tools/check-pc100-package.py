from pathlib import Path
import json,hashlib
R=Path(__file__).resolve().parents[1];P=R/'dist/ContraHD-PC-v100-NewArt-Test/resources/app';G=P/'game'
digest=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
checked=[];mismatch=[]
for p in (R/'pc-app').iterdir():
 if p.is_file() and p.suffix in ['.js','.css']:
  q=G/'pc-app'/p.name;checked.append(str(p.relative_to(R)))
  if not q.exists() or digest(p)!=digest(q):mismatch.append(str(p.relative_to(R)))
manifest=json.loads((R/'art/new-art-trial/manifest.json').read_text(encoding='utf8'))
actor_manifest=R/'art/actor-density-candidate/player-manifest.json'
actor_files=[actor_manifest]+[(R/'pc-app'/item['image']).resolve() for item in json.loads(actor_manifest.read_text(encoding='utf8'))]
for p in actor_files:
 q=G/p.relative_to(R);checked.append(str(p.relative_to(R)))
 if not q.exists() or digest(p)!=digest(q):mismatch.append(str(p.relative_to(R)))
for s in manifest['stages']:
 for c in s['chunks']:
  p=R/'art/new-art-trial'/c['file'];q=G/'art/new-art-trial'/c['file'];checked.append(str(p.relative_to(R)))
  if not q.exists() or digest(p)!=digest(q):mismatch.append(str(p.relative_to(R)))
main=(P/'main.cjs').read_text(encoding='utf8');html=(G/'pc-app/index.html').read_text(encoding='utf8')
report=dict(status='候选',checkedFiles=len(checked),mismatches=mismatch,newArtDefault='window.CONTRA_NEW_ART_TRIAL_DEFAULT=true' in html,independentProfile='ContraHD-NewArt-PC-v100' in main,sceneIntegrationSHA256=digest(R/'pc-app/scene-integration-v062.js'),oldV099SceneIntegrationSHA256=digest(R/'dist/ContraHD-PC-v099-NewArt-Test/resources/app/game/pc-app/scene-integration-v062.js'),sourceStages=[dict(stage=s['stage'],source=s['source'])for s in manifest['stages']])
report['passed']=not mismatch and report['newArtDefault'] and report['independentProfile']
(R/'docs/PC_V100_PACKAGE_CHECK.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=False));assert report['passed']
