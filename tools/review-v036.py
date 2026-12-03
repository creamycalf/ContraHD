from pathlib import Path
from html import escape
from PIL import Image,ImageDraw
import json,re
R=Path(__file__).resolve().parents[1];W=R/'verification-v036';d=json.loads((R/'verification-v036-mobile/delivery.json').read_text(encoding='utf-8'))
# Contact compositions are QA artifacts only; all game art remains untouched.
sheet=Image.new('RGB',(1536,400),'#131b23');draw=ImageDraw.Draw(sheet)
for i,(label,path) in enumerate([('v035 - distorted',R/'verification-v035/final-alpha/layouts/layout-stage-7-page-0.png'),('v036 - direct source sampling',W/'release/layouts/layout-stage-7-page-0.png')]):
 im=Image.open(path).convert('RGB').crop((0,448,1024,960)).resize((768,384),Image.Resampling.LANCZOS);sheet.paste(im,(i*768,16));draw.text((i*768+12,0),label,fill='white')
sheet.save(W/'stage7-before-after.jpg',quality=94)
parts=['''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>魂斗罗 HD v036 地图扭曲修正</title><style>body{margin:0;background:#111820;color:#e0e8f0;font:16px/1.7 system-ui,"Microsoft YaHei",sans-serif}main{max-width:1160px;margin:auto;padding:28px}h1,h2{color:white;line-height:1.3}h2{margin-top:32px}a{color:#90d3ff}img{width:100%;height:auto;display:block}.pair,.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:15px}.grid{grid-template-columns:repeat(4,minmax(0,1fr))}figure{margin:0;background:#1d2733;border-radius:8px;overflow:hidden}figcaption{padding:10px}.notice{background:#303025;padding:16px}details{margin:16px 0}summary{cursor:pointer;color:#a9d8fa}@media(max-width:650px){main{padding:16px}.pair{grid-template-columns:1fr}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}}</style><main><h1>v036 · 全关地图扭曲修正</h1><p>共用的 TPS 局部位移把完整高清画稿拉弯，造成平台、栏杆、墙板呈波浪。v036 去掉该位移，保持原来的世界坐标、画稿、机关和人物状态，直接采样整图。没有重新生成或修改任何游戏 PNG。</p><p class="notice">此前状态一致、漏图为零和擦除检查，不能证明画面几何正确。新增 GPU 横竖线校准能在旧版复现扭曲；96 个布局的新版检查通过。这证明采样层不再局部弯折，不能替代全部画稿地形边界的美术验收、八关实战通关或荣耀 WIN 真机验证。</p>''']
parts.append(f'<p>旧版第七关网格最大弯曲 {d["oldGridMaxBendPixels"]:.2f} 个输出像素，新版 96 个布局最大 {d["newGridMaxBendPixels"]:.4f}。最终资源另有 {d["nativePairedFrames"]:,} 帧原版状态对照、217 个真实检查点、192 个擦除及 10 个基地透明用例通过。</p>')
parts.append('''<p><a href="../dist/ContraHD-Android-v036-99Lives.apk">安卓 v036 APK</a> · <a href="../dist/ContraHD-PC-v036-Windows.zip">电脑 v036 ZIP</a> · <a href="HANDOFF.md">交接与完整原则</a> · <a href="../verification-v036-mobile/delivery.json">检查结果</a></p><h2>同一第七关平台</h2><a href="stage7-before-after.jpg"><img src="stage7-before-after.jpg" alt="左为v035弯曲平台，右为v036直线平台"></a><p>左：v035。右：v036。以下是同一原版布局、同一画稿的完整截图。</p><div class="pair">''')
for label,path in [('v035 修改前','../verification-v035/final-alpha/layouts/layout-stage-7-page-0.png'),('v036 修改后','release/layouts/layout-stage-7-page-0.png')]:parts.append(f'<figure><a href="{path}"><img loading="lazy" src="{path}" alt="{label}"></a><figcaption>{label}</figcaption></figure>')
parts.append('</div><h2>真实游戏检查点与机关</h2><div class="pair">')
for label,path in [('原版真实检查点','release/deep/deep-7-179-0-original.png'),('同状态高清画面','release/deep/deep-7-179-0-hd.png')]:parts.append(f'<figure><a href="{path}"><img loading="lazy" src="{path}" alt="{label}"></a><figcaption>{label}</figcaption></figure>')
parts.append('</div><h2>八关布局截图</h2><p>以下是解码 ROM 的离线绘制夹具，不冒充实际击败 BOSS。</p>')
for stage in range(1,9):
 parts.append(f'<details><summary>第 {stage} 关</summary><div class="grid">')
 for c in d['tests']['layouts']['cases']:
  if c['stage']!=stage:continue
  path='release/layouts/'+c['name']+'.png';parts.append(f'<figure><a href="{path}"><img loading="lazy" src="{path}" alt="{escape(c["name"])}"></a><figcaption>{escape(c["name"])}</figcaption></figure>')
 parts.append('</div></details>')
parts.append('<p>原版游戏内容、难度、规则、动作、障碍/跳跃/伏兵点及机关时机不改；第七关叉子仍由原版状态驱动。不重新加入已撤回的远景。唯一玩法例外仍为新战役/练习开局一次赋予 99 总生命，旧存档不补满。旧包、视频和存档保留。完整不可变原则载于交接文档。</p></main></html>')
p=W/'review.html';p.write_text('\n'.join(parts),encoding='utf-8')
for link in re.findall(r'(?:href|src)="([^"]+)"',p.read_text(encoding='utf-8')):assert (p.parent/link).resolve().is_file(),link
print('Review and all local links verified.',flush=True)
