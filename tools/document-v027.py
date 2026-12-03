from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
p=R/'art/v027-depth/production-manifest.json';v=json.loads(p.read_text(encoding='utf-8'));v['prompt']=(p.parent/'generation-prompt.txt').read_text(encoding='utf-8').strip();v['requested_dimensions']=[3072,2048];v['delivered_dimensions']=[1536,1024];v['resolution_note']='Actual original is 1536x1024; each quadrant 768x512. Runtime filtered sampling, not native 4K. No programmatically upscaled asset is represented as original HD.';p.write_text(json.dumps(v,ensure_ascii=False,indent=2),encoding='utf-8')
for name in ['HANDOFF.md','AGENTS.md']:
 p=R/name;s=p.read_text(encoding='utf-8');head,tail=s.split('## 2026-11-24 v027 立体环境背景预览',1)
 tail=tail.replace('原版碰撞及 6 像素保护范围、动态机关、原生保留精灵和 HUD 不改','原版接触面、来源明确的地形材料、动态机关实体、原生保留精灵和 HUD 不改').replace('原版碰撞、整列首个接触面以下地形主体、动态机关、原生保留精灵和 HUD 不改；接触面前保留 2 像素间隔，近处树冠、树干、草叶用完整材质轮廓保留','原版接触面、来源明确的地形材料、动态机关实体、原生保留精灵和 HUD 不改；按完整材质轮廓保留树冠、树干、草叶、冰雪、钢板和有机平台。不得用整列遮挡伪造平台下方矩形墙，动态机关黑底区域透出同一连续背景，其真实金属轮廓仍由原版图块驱动').replace('第一关从原版自然地形记录判断背景区，机器/BOSS 配置排除','第一关从原版自然地形记录判断背景区，机器/BOSS 机械配置排除，关底原始森林记录可继续显示背景')
 p.write_text(head+'## 2026-11-24 v027 立体环境背景预览'+tail,encoding='utf-8')
for name in ['HANDOFF.md','AGENTS.md']:
 p=R/name;s=p.read_text(encoding='utf-8');head,tail=s.split('## 2026-11-24 v027 立体环境背景预览',1)
 tail=tail.replace('雪地近景白色树冠保留','雪地装饰雪松改为独立透明高清原件，在 config 4 原森林顶块 5/24/68 的世界坐标绘制，根部接原可视地面；先画树再画角色/敌人，不增加碰撞。接触格的非空地形图案、水面与活动机关实体保留，格内原本透明的背景可以显示远景；原版碰撞 RAM 和触发逻辑不变。雪松原件为 1024×1536 RGBA、alpha 0–254；原件逐字节保留，仅运行时裁切透明余量')
 p.write_text(head+'## 2026-11-24 v027 立体环境背景预览'+tail,encoding='utf-8')
print('v027 source provenance and principles updated')
