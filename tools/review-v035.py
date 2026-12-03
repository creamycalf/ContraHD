from pathlib import Path
from html import escape
import json
R=Path(__file__).resolve().parents[1];W=R/'verification-v035'
d=json.loads((R/'verification-v035-mobile/delivery.json').read_text(encoding='utf-8'))
layout=d['tests']['layouts']
parts=['''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>魂斗罗 HD v035 检查记录</title><style>
body{margin:0;background:#10161d;color:#dce5ee;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif}main{max-width:1120px;margin:auto;padding:30px 24px}h1,h2{color:#fff;line-height:1.3}h2{margin-top:40px}a{color:#86cffc}p{max-width:960px}.pair,.grid{display:grid;gap:16px;grid-template-columns:repeat(2,minmax(0,1fr))}.grid{grid-template-columns:repeat(4,minmax(0,1fr))}figure{margin:0;background:#19222d;border-radius:10px;overflow:hidden}figure img{display:block;width:100%;height:auto}figcaption{padding:10px 14px;font-size:14px}.note{background:#233127;border-left:4px solid #90d6a3;padding:16px 20px}.limits{background:#302a20;padding:16px 20px;border-radius:8px}details{margin:15px 0}summary{cursor:pointer;color:#b7d9f5}.actions img{max-width:100%}@media(max-width:650px){.pair{grid-template-columns:1fr}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}main{padding:20px 14px}}
</style><main><h1>魂斗罗 HD · v035 整体复查</h1>
<p class="note">本轮修正大型固定 BOSS 的方块缺口、第八关血管混入旧图、第三关岩沿临时调色漏替换、第二/四关机关状态漏图及金属细节被旧遮罩裁掉、第七关后段斜射士兵漏替换。基地新素材按原始透明度合成，避免透明边角变成黑底方块。</p>''']
parts.append(f'<p>本轮累计 <strong>{d["nativePairedFrames"]:,} 帧</strong>原版状态对照通过：完整复查 {d["fullAuditBeforeAlphaFrames"]:,} 帧，最后调整基地透明合成后，最终资源再测受影响的基地路线、动作、真实检查点及画面开关 {d["finalAlphaPairedFrames"]:,} 帧。最终资源另查了 96 个解码布局、192 个全部/局部擦除用例，以及 10 种基地新状态的透明合成。抽样覆盖中未再报告漏图、旧图回退或人物边界异常。</p>')
parts.append('''<p class="limits">检查范围：新增 217 个真实检查点来自仅按键探索。布局截图使用原版 ROM 解码的独立绘制样本，不能代替实际击杀 BOSS。没有荣耀 WIN 实机测试，没有八关完整通关，尚未覆盖全部后期 BOSS 动态阶段；不宣称所有贴图错误已消除。</p>
<p><a href="../dist/ContraHD-Android-v035-99Lives.apk">Android v035 APK</a> · <a href="../dist/ContraHD-PC-v035-Windows.zip">Windows v035 ZIP</a> · <a href="HANDOFF.md">完整交接与不可变原则</a> · <a href="../verification-v035-mobile/delivery.json">机器检查记录</a></p>
<h2>相同布局的修改前后</h2><p>以下两组均为离线布局对照；用于看方块缺口和血管拼合，不表示已经实战通关。</p>''')
for title,name in [('第三关大型固定 BOSS','layout-stage-3-page-8'),('第八关心脏与血管','layout-stage-8-page-10')]:
    parts.append('<h3>'+title+'</h3><div class="pair">')
    for label,src in [('v034 修改前','../verification-v034/release/layouts/'+name+'.png'),('v035 修改后','final-alpha/layouts/'+name+'.png')]:
        parts.append(f'<figure><a href="{src}"><img loading="lazy" src="{src}" alt="{escape(title+label)}"></a><figcaption>{label}</figcaption></figure>')
    parts.append('</div>')
parts.append('<h2>真实状态截图</h2><div class="pair">')
for title,name in [('基地固定炮口：高清金属细节','fix-missing-background-2-0-hd'),('第七关后段：斜射士兵高清姿态','fix-missing-actor-1-0-hd')]:
    src='final-alpha/focused/'+name+'.png';parts.append(f'<figure><a href="{src}"><img loading="lazy" src="{src}" alt="{title}"></a><figcaption>{title}</figcaption></figure>')
parts.append('</div><h2>八关动作截图</h2><p>同一原版状态，左为原版、右为高清。第四关入口截图处于原版隐藏/死亡阶段，因此改用仅按键探索取得的第 451 帧真实检查点再操作、截取，未改人物状态或动画。</p>')
for stage in range(1,9):
    src=f'action-review/stage-{stage}.jpg';parts.append(f'<details class="actions"><summary>第 {stage} 关 · 方向、斜射与跳跃</summary><a href="{src}"><img loading="lazy" src="{src}" alt="第{stage}关原版高清动作对照"></a></details>')
parts.append('<h2>96 个布局检查截图</h2><p>点击原图查看。离线布局不包含全部动态敌人与 BOSS 动作。</p>')
for stage in range(1,9):
    parts.append(f'<details><summary>第 {stage} 关</summary><div class="grid">')
    for c in layout['cases']:
        if c['stage']!=stage:continue
        name=c['name'];src='final-alpha/layouts/'+name+'.png'
        parts.append(f'<figure><a href="{src}"><img loading="lazy" src="{src}" alt="{name}"></a><figcaption>{escape(name)}</figcaption></figure>')
    parts.append('</div></details>')
parts.append('''<h2>素材与原则</h2><p>新增基地画稿采用此前已授权的内置生图备用方式，原始 PNG 为 1811×868 RGBA，文件逐字节保留。<a href="../art/v035-audit/base-states.png">原始画稿</a> · <a href="../art/v035-audit/prompt.txt">完整提示词</a> · <a href="../art/v035-audit/production-manifest.json">来源、尺寸和哈希</a>。</p><p>游戏内容、难度、规则、人物/敌人/BOSS 动作、障碍与跳跃点、伏兵位置及机关时机继续遵循原版。第七关叉子等机关由原版状态驱动。保持撤回新增远景后的方案。唯一玩法例外为已授权的新战役/练习开局一次给予 99 总生命；旧存档不补满。</p></main></html>''')
(W/'review.html').write_text('\n'.join(parts),encoding='utf-8')
print('Saved verification-v035/review.html')
