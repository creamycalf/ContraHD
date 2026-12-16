"""Independent review package: current workspace runtime, no overwrite."""
from pathlib import Path
import shutil,json
name="ContraHD-PC-v112-R2-Review"
R=Path(__file__).resolve().parents[1];O=R/'dist'/name;assert not O.exists()
old=R/'dist/ContraHD-PC-v107-Full';shutil.copytree(old,O,ignore=lambda p,n:['game'] if Path(p)==old/'resources/app' else (['RELEASE-VERIFICATION'] if Path(p)==old else []));S=O/'resources/app';G=S/'game';G.mkdir()
for name in ['pc-app','art','playtest']:shutil.copytree(R/name,G/name)
h=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<head>','<head><script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script>',1)
for name in ['index.html','preview.html']:(G/'pc-app'/name).write_text(h,encoding='utf8')
p=S/'main.cjs';s=p.read_text(encoding='utf8').replace('ContraHD-PC-v107-Full',name).replace('v107 PC 完整版','v112 场景与植被 修复验证');p.write_text(s,encoding='utf8');p=S/'package.json';j=json.loads(p.read_text(encoding='utf8'));j['version']='0.112.0-review.2';p.write_text(json.dumps(j,indent=2),encoding='utf8')
shutil.copy2(R/'tools/time-v111.cjs',S/'time-v111.cjs')
shutil.copy2(R/'tools/check-v112.cjs',S/'widescreen-smoke.cjs');(O/'本次测试说明.txt').write_text('v112 场景与植被修复独立验证包，非正式Release。旧版说明及报告仅历史资料，当前验收以本轮交接为准。',encoding='utf8');print(O)
