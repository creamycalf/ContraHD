from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
p=R/'pc-app/index.html';s=p.read_text(encoding='utf-8').replace('v0.14 · 第一关高清联调','v0.15 · 第一关地图与机关修订').replace('<script src="audio.js">','<script src="stage1-continuity-v015.js"></script><script src="audio.js">');p.write_text(s,encoding='utf-8')
p=R/'pc-app/game.js';s=p.read_text(encoding='utf-8').replace('renderer=new StageOneMaterialRenderer()','renderer=new UnifiedStageOneRenderer()');p.write_text(s,encoding='utf-8')
p=R/'pc-shell/package.json';d=json.loads(p.read_text(encoding='utf-8'));d['version']='0.15.0';p.write_text(json.dumps(d,indent=2),encoding='utf-8')
p=R/'tools/run-v015-stage1.cjs';s=(R/'tools/run-v014-stage1.cjs').read_text(encoding='utf-8').replace("out=path.join(root,'verification-v014')","out=path.join(root,'verification-v015')").replace("'build-cache/v014-profile-'","'build-cache/v015-profile-'");p.write_text(s,encoding='utf-8')
print('v015 source and runner configured')
