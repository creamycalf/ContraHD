"""Independent review package: current workspace runtime, no overwrite."""
from pathlib import Path
import shutil,json
name="ContraHD-PC-v117-R4-Review"
R=Path(__file__).resolve().parents[1];O=R/'dist'/name;assert not O.exists()
assert (R/'art/ending-v116/jungle-reference.png').is_file()
for key in ['1-00900','3-03540','7-04920','8-03600']:
 for variant in ['before','after']:
  assert (R/'art/ending-v116'/f'{key}-{variant}.jpg').is_file()
old=R/'dist/ContraHD-PC-v116-R6-Review';shutil.copytree(old,O,ignore=lambda p,n:['game'] if Path(p)==old/'resources/app' else (['RELEASE-VERIFICATION'] if Path(p)==old else []));S=O/'resources/app';G=S/'game';G.mkdir()
shutil.copy2(R/'tools/film-v116.cjs',S/'film-v116.cjs')
shutil.copy2(R/'tools/battle117.cjs',S/'battle117.cjs')
shutil.copy2(R/'tools/live-v117.cjs',S/'live-v117.cjs')
for entry in ['pc-app','art','playtest']:shutil.copytree(R/entry,G/entry)
h=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<head>','<head><script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script>',1)
for entry in ['index.html','preview.html']:(G/'pc-app'/entry).write_text(h,encoding='utf8')
p=S/'main.cjs';s=p.read_text(encoding='utf8').replace('ContraHD-PC-v116-R6-Review',name).replace('v116 高清片尾与实战 修复验证','v117 地形与风动 修复验证');p.write_text(s,encoding='utf8');p=S/'package.json';j=json.loads(p.read_text(encoding='utf8'));j['version']='0.117.0-review.4';p.write_text(json.dumps(j,indent=2),encoding='utf8')
shutil.copy2(R/'tools/time-v115.cjs',S/'time-v115.cjs')
shutil.copy2(R/'tools/check-v117.cjs',S/'widescreen-smoke.cjs');(O/'本次测试说明.txt').write_text('v117 地形与风动独立验证包，非正式Release。旧版说明及报告仅历史资料，当前验收以本轮交接为准。',encoding='utf8');print(O)
