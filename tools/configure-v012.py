"""Version production integration without touching independently retained builds."""
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
def edit(file,a,b):
    p=ROOT/file;s=p.read_text(encoding='utf-8');assert a in s,(file,a);p.write_text(s.replace(a,b),encoding='utf-8')
edit('pc-app/index.html','v0.11','v0.12')
edit('pc-app/index.html','<script src="particles.js">','<script src="combat-actors-v012.js"></script><script src="particles.js">')
edit('pc-app/index.html','高清人物</label>','高清人物与战斗特效</label>')
edit('pc-app/game.js','actors=new CampaignActorPresenter()','actors=new CombatActorPresenter()')
edit('tools/build_pc.py','ContraHD-PC-v011','ContraHD-PC-v012')
edit('tools/build_pc.py','build-v011.json','build-v012.json')
edit('tools/build_pc.py',"'campaign-actors-v011.js','audio.js'","'campaign-actors-v011.js','combat-actors-v012.js','audio.js'")
edit('tools/build_pc.py','# Fixtures retained for the later concentrated acceptance run.',
     "# New combat artwork and exact source-state index.\ncombat=ROOT/'art/v012-combat'\nfor name in ['combat-0.png','combat-1.png','reference/actor-sheets.json']:\n    target=GAME/'art/v012-combat'/name;target.parent.mkdir(parents=True,exist_ok=True)\n    shutil.copy2(combat/name,target)\n# Fixtures retained for the later concentrated acceptance run.")
edit('launch-playtest.cmd','ContraHD-PC-v011','ContraHD-PC-v012')
check=(ROOT/'tools/inspect-v011-assets.cjs').read_text(encoding='utf-8')
check=check.replace('v011-asset-load.json','v012-asset-load.json').replace("'campaign-actors-v011.js','game.js'","'campaign-actors-v011.js','combat-actors-v012.js','game.js'")
check=check.replace('playerPoses:actors.frames.size','combatPoses:actors.combatFrames.length,combatSources:actors.combatFrames.map(r=>({index:r.index,code:r.code,source:r.source,x:r.sx,y:r.sy,w:r.sw,h:r.sh})),playerPoses:actors.frames.size')
check=check.replace('data.enemyPoses===150','data.combatPoses===30&&data.combatSources.every(r=>r.w>0&&r.h>0)')
(ROOT/'tools/inspect-v012-assets.cjs').write_text(check,encoding='utf-8')
