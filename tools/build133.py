"""Independent review package: current workspace runtime, no overwrite."""
from pathlib import Path
import shutil,json,sys
version=int(sys.argv[2]) if len(sys.argv)>2 else 133
revision=int(sys.argv[1]) if len(sys.argv)>1 else 1
assert revision>=1
name=f"ContraHD-PC-v{version}-R{revision}-Review"
R=Path(__file__).resolve().parents[1];O=R/'dist'/name;assert not O.exists()
for key in ['1-00900','3-02340','7-00840','5-00840']:
 for ext in ['png','jpg']:
  assert (R/'art/ending-v125'/f'{key}.{ext}').is_file()
for asset in ['hangar.png']:assert (R/'art/scene-v123'/asset).is_file()
old=R/'dist/ContraHD-PC-v127-R1-Review'
if not old.is_dir():old=R/'dist/ContraHD-PC-v134-R1-Review'
shutil.copytree(old,O,ignore=lambda p,n:['game'] if Path(p)==old/'resources/app' else (['RELEASE-VERIFICATION'] if Path(p)==old else []));S=O/'resources/app';G=S/'game';G.mkdir()
shutil.copy2(R/'tools/film-v116.cjs',S/'film-v116.cjs')
shutil.copy2(R/'tools/battle117.cjs',S/'battle117.cjs')
shutil.copy2(R/'tools/live-v117.cjs',S/'live-v117.cjs')
shutil.copy2(R/'tools/check-v117.cjs',S/'check-v117.cjs')
for entry in ['pc-app','art','playtest']:shutil.copytree(R/entry,G/entry,ignore=lambda p,n:['link.png'] if Path(p)==R/'art/scene-v123' else [])
h=(R/'pc-app/preview.html').read_text(encoding='utf8').replace('<head>','<head><script>window.CONTRA_NEW_ART_TRIAL_DEFAULT=true;window.CONTRA_WIDE_LAYOUT_DEFAULT=true;window.CONTRA_PC_FULL_ATLAS=true;</script>',1)
for entry in ['index.html','preview.html']:(G/'pc-app'/entry).write_text(h,encoding='utf8')
p=S/'main.cjs';s=p.read_text(encoding='utf8').replace(old.name,name).replace('v127 雪地机库站位 修复验证',f'v{version} 音量与显示 修复验证');s=s.replace("setWindowOpenHandler(()=>({action:'deny'}))","setWindowOpenHandler(({url})=>{if(url==='https://github.com/creamycalf/ContraHD/issues')require('electron').shell.openExternal(url).catch(console.error);return {action:'deny'}})")
assert "shell.openExternal(url)" in s
p.write_text(s,encoding='utf8');p=S/'package.json' ;j=json.loads(p.read_text(encoding='utf8'));j['version']=f'0.{version}.0-review.{revision}';p.write_text(json.dumps(j,indent=2),encoding='utf8')
shutil.copy2(R/'tools/time-v115.cjs',S/'time-v115.cjs')
for f in ['check-v122.cjs','continuous126.cjs','feet127.cjs']:shutil.copy2(R/'tools'/f,S/f)
shutil.copy2(R/'tools/check127.cjs',S/'widescreen-smoke.cjs');(O/'本次测试说明.txt').write_text(f'v{version} 音量与显示独立验证包，非正式Release。旧版说明及报告仅历史资料，当前验收以本轮交接为准。',encoding='utf8');print(O)
