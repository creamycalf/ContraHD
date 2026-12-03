from pathlib import Path
import json,shutil,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[1];A=R/'art/v045-corrections';A.mkdir(exist_ok=True)
original=Path('C:/Users/Administrator/.codex/generated_images/01a1fc9e-b06d-7331-b559-518bb41b46d2/exec-5214a7d7-bd83-4d20-90d0-812c4d3acb45.png')
out=A/'stage-3-material-original.png'
if not out.exists():shutil.copy2(original,out)
assert out.read_bytes()==original.read_bytes()
d=dict(tool='image_gen.imagegen',mode='edit from existing stage-3-master.png',original=str(original),file=str(out),dimensions=Image.open(out).size,sha256=hashlib.sha256(out.read_bytes()).hexdigest(),review='Boss bronze and steel improved; whole atlas contains incidental terrain changes. Runtime uses only upper-left guardian region, preserving every other atlas region. Gameplay geometry unchanged; visual acceptance pending.')
(A/'production.json').write_text(json.dumps(d,ensure_ascii=False,indent=2),encoding='utf8')
s=(R/'pc-app/corrections-v045.js').read_text(encoding='utf8').replace('Math.exp(-((phase-.23)/.035)**2)','Math.exp(-Math.pow((phase-.23)/.035,2))')
(R/'pc-app/corrections-v045.js').write_text(s,encoding='utf8')
s=(R/'pc-app/game-surfaces-v044.js').read_text(encoding='utf8').replace('new DetailedCampaignRenderer()','new CorrectedCampaignRenderer()').replace('new ShapeAwareCombatActors()','new StateVisibleCampaignActors()').replace('new AuditedCampaignPresentation()','new CompleteCampaignPresentation()').replace('new CampaignWeatherParticles()','new DreadCampaignParticles()')
(R/'pc-app/game-corrections-v045.js').write_text(s,encoding='utf8')
s=(R/'pc-app/preview-v044.html').read_text(encoding='utf8').replace('v0.44','v0.45').replace('八关材质细节与环境','场景修正与八关过场').replace('<script src="game-surfaces-v044.js">','<script src="corrections-v045.js"></script><script src="game-corrections-v045.js">')
(R/'pc-app/preview-v045.html').write_text(s,encoding='utf8')
p=R/'tools/run-corrections-v045.cjs';s=p.read_text(encoding='utf8').replace('preview-v044.html','preview-v045.html').replace('dist/ContraHD-PC-v044','dist/ContraHD-PC-v045').replace('ui-surface-detail-v044.cjs','ui-corrections-v045.cjs')
s=s.replace("const check=mode==='diagnostics'?", "const check=mode==='checks'?'check-corrections-v045.js':mode==='diagnostics'?")
p.write_text(s,encoding='utf8')
s=(R/'tools/ui-surface-detail-v044.cjs').read_text(encoding='utf8').replace('v0.44','v0.45');(R/'tools/ui-corrections-v045.cjs').write_text(s,encoding='utf8')
print('Assembled isolated v045',d['dimensions'])
