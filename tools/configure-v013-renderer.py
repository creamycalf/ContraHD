from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'pc-app/index.html';s=p.read_text(encoding='utf-8');s=s.replace('v0.12','v0.13').replace('<script src="audio.js">','<script src="stage1-materials-v013.js"></script><script src="audio.js">');p.write_text(s,encoding='utf-8')
p=ROOT/'pc-app/game.js';s=p.read_text(encoding='utf-8').replace('renderer=new CampaignMaterialRenderer()','renderer=new StageOneMaterialRenderer()');p.write_text(s,encoding='utf-8')
p=ROOT/'tools/route-v013-stage1.cjs';s=p.read_text(encoding='utf-8')
s=s.replace("'route-48-7.json'","'climb-21.json'").replace("let inputs=[],milestones=[],lastScreen", "let inputs=[],milestones=[],lastScreen")
s=s.replace('const dir of [1]','const dir of [1,0,-1]').replace('f<90','f<120').replace('f<45','f<30').replace("'climb-'+iteration","'finish-'+iteration").replace("'climb-inputs.json'","'finish-inputs.json'").replace("seed:'route-48-7'","seed:'climb-21'")
(ROOT/'tools/finish-v013-stage1.cjs').write_text(s,encoding='utf-8')
