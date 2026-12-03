from pathlib import Path
R=Path(__file__).resolve().parents[1]
p=R/'tools/finalize-v027.py';s=p.read_text(encoding='utf-8').replace('原版非空接触图案、来源明确的地形材料','来源明确的地形材料').replace('接触格的透明背景像素可显示新远景，RAM 中的碰撞格和触发逻辑始终不改；','碰撞和触发 RAM 始终不写入，完整状态一致性验证规则不变；接触格包含地形和背景余量，后者可显示新远景，不以原版低分辨率像素遮罩覆盖高清地形。旧像素比较覆盖源材料区域、水面、机关实体与原生保留精灵；');p.write_text(s,encoding='utf-8')
for name in ['HANDOFF.md','AGENTS.md']:
 p=R/name;s=p.read_text(encoding='utf-8');head,tail=s.split('## 2026-11-24 v027 立体环境背景预览',1);tail=tail.replace('接触格的非空地形图案、水面与活动机关实体保留','水面、来源明确的地形材料与活动机关实体保留').replace('原版接触面、','原版源坐标与碰撞状态、').replace('接触格内原本透明的背景可以显示远景','接触格中的背景余量可以显示远景，不使用原版像素遮罩覆盖高清地形以免产生锯齿残影');p.write_text(head+'## 2026-11-24 v027 立体环境背景预览'+tail,encoding='utf-8')
print('handoff test boundaries updated')
