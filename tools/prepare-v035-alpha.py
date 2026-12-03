from pathlib import Path
import json,shutil,hashlib,subprocess
R=Path(__file__).resolve().parents[1];V=R/'verification-v035-mobile';W=R/'verification-v035'
evidence=W/'pre-alpha-reports';evidence.mkdir(exist_ok=True)
for p in (W/'release').glob('*/*-report.json'):shutil.copy2(p,evidence/(p.parent.name+'-report.json'))
shutil.copy2(V/'asset-manifest.json',evidence/'asset-manifest.json')
for name in ['campaign-whole-v020.js','campaign-actors-v020.js']:
    shutil.copy2(R/'dist/ContraHD-PC-v035/resources/app/game/pc-app'/name,evidence/name)
note='''\n\n## v035 基地透明边缘补充

最后复看发现，新增基地素材的半透明边缘曾被黑底压实。现保留原 PNG alpha，在原生当前图块内与连续干净墙面混合；黑色凹槽仍按素材原始透明度保留。十种状态的半透明边缘另作逐像素混合检查；它是独立绘制样本，不修改游戏核心、生命、敌人或受击规则。

此前完整复查报告和当时资源清单保存在 verification-v035/pre-alpha-reports。最终透明合成调整只影响第二、四关的新增机关状态，重新执行这些关的路线、动作、真实检查点，以及全部布局/擦除/透明用例、画面开关、手机选关触控存档及 PC 包入口；未把旧报告冒充调整后的同一资源回放。完整八关检查与最终针对性检查的计数分别记录。
'''
for p in [R/'tools/NOTE_V035.md',R/'AGENTS.md',R/'HANDOFF.md']:
    s=p.read_text(encoding='utf-8')
    if '## v035 基地透明边缘补充' not in s:p.write_text(s+note,encoding='utf-8')
subprocess.run([str(Path(__import__('sys').executable)),'tools/prepare-v035.py'],cwd=R,check=True)
print('Preserved complete prior audit and prepared final alpha composition assets.',flush=True)
