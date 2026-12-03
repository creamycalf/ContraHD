from pathlib import Path
import shutil,json,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[1];Q=R/'verification-v044';Q.mkdir(exist_ok=True)
assert not (Q/'delivery.json').exists(),'v044 already reviewed; preserve it and prepare a new version'
A=R/'art/v044-surfaces';A.mkdir(exist_ok=True)
original=Path('C:/Users/Administrator/.codex/generated_images/01a1fc9e-b06d-7331-b559-518bb41b46d2/exec-8d70018d-f5e3-4685-86a1-4af7133a1fc5.png')
out=A/'material-detail-atlas.png'
if not out.exists():shutil.copy2(original,out)
assert original.read_bytes()==out.read_bytes()
print('Original atlas',Image.open(out).size,hashlib.sha256(out.read_bytes()).hexdigest())
s=(R/'pc-app/preview-v043.html').read_text(encoding='utf-8').replace('game-atmosphere-v043.js','game-surfaces-v044.js').replace('v0.43','v0.44').replace('八关环境与立体场景','八关材质细节与环境')
s=s.replace('<script src="campaign-atmosphere-v043.js"></script>','<script src="campaign-atmosphere-v043.js"></script><script src="surface-detail-v044.js"></script>')
s=s.replace('<label><input id="far-scenery"','<label><input id="surface-detail" type="checkbox" checked> 岩石、金属与冰雪细节</label><label><input id="far-scenery"')
(R/'pc-app/preview-v044.html').write_text(s,encoding='utf-8')
s=(R/'pc-app/game-atmosphere-v043.js').read_text(encoding='utf-8').replace('new CinematicCampaignRenderer()','new DetailedCampaignRenderer()')
(R/'pc-app/game-surfaces-v044.js').write_text(s,encoding='utf-8')
s=(R/'tools/run-campaign-atmosphere-v043.cjs').read_text(encoding='utf-8').replace('v043','v044').replace('campaign-atmosphere','surface-detail')
s=s.replace("if(mode==='fallback'&&u.pathname.startsWith('/art/v041-atmosphere/'))","if(mode==='fallback'&&(u.pathname.startsWith('/art/v041-atmosphere/')||u.pathname.startsWith('/art/v044-surfaces/')))")
(R/'tools/run-surface-detail-v044.cjs').write_text(s,encoding='utf-8')
s=(R/'tools/ui-campaign-atmosphere-v043.cjs').read_text(encoding='utf-8').replace('v0.43','v0.44')
s=s.replace(" await click('campaign-weather');checks.weatherOff", " if(mode!=='fallback'){await click('surface-detail');checks.detailOff=await win.webContents.executeJavaScript('renderer.detailEnabled===false');await click('surface-detail');checks.detailOn=await win.webContents.executeJavaScript('renderer.detailEnabled===true');}\n await click('campaign-weather');checks.weatherOff")
(R/'tools/ui-surface-detail-v044.cjs').write_text(s,encoding='utf-8')
s=(R/'tools/audit-campaign-atmosphere-v043.js').read_text(encoding='utf-8').replace('v043 eight-stage atmosphere / fixed geometry','v044 material surfaces / fixed geometry').replace('renderer.cinematicEnabled=false','renderer.detailEnabled=false').replace('renderer.cinematicEnabled=true','renderer.detailEnabled=true')
(R/'tools/audit-surface-detail-v044.js').write_text(s,encoding='utf-8')
print('Prepared isolated v044 entry and runners')
