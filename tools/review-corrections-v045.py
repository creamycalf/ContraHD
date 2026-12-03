from pathlib import Path
import html
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];Q=R/'verification-v045'
pairs=[('第一关堡垒与破损','1-4872'),('第三关整段水流','3-1800'),('第五关宽平台落脚面','5-3000'),('第八关张嘴状态','8-780')]
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',24)
canvas=Image.new('RGB',(1320,2700),'#10151d');d=ImageDraw.Draw(canvas);d.text((24,12),'v045 问题场景回放对照（相邻原生帧）',font=font,fill='white')
sections=[]
for index,(label,name) in enumerate(pairs):
 y=60+index*650;d.text((24,y),label,font=font,fill='#b8dae2')
 for column,prefix in enumerate(['before','after']):
  p=Q/f'capture-{prefix}-{name}.png';im=Image.open(p).convert('RGB').resize((640,600),Image.Resampling.LANCZOS);canvas.paste(im,(16+column*656,y+38))
 sections.append(f'<section><h2>{html.escape(label)}</h2><div class="pair"><figure><img src="capture-before-{name}.png"><figcaption>v044 回放记录</figcaption></figure><figure><img src="capture-after-{name}.png"><figcaption>v045 相邻原生帧；人物位置可能有一帧变化</figcaption></figure></div></section>')
canvas.save(Q/'scene-corrections-review.jpg',quality=94)
extras=[('第三关 Boss 入口电光：ROM 布局绘制检查，非完整 Boss 战实录','guardian-entrance'),('蓝核心调色板变体：隔离绘制检查','core-variant-8'),('B 道具无敌轮廓：隔离计时检查，非自然拾取实录','barrier-timer-fixture')]
for label,name in extras:sections.append(f'<section><h2>{html.escape(label)}</h2><img src="capture-{name}.png"></section>')
sections.append('<section><h2>八关原生入口时序中的新过场</h2><div class="pair">'+''.join(f'<figure><img src="capture-intro-{i}.png"><figcaption>第 {i} 关</figcaption></figure>'for i in range(1,9))+'</div></section>')
page='''<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>v045 画面检查</title><style>body{margin:32px auto;max-width:1280px;background:#10151d;color:#d9e6eb;font:16px/1.7 "Microsoft YaHei",sans-serif}h1,h2{color:#fff}h2{font-size:22px}p{max-width:1000px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}figure{margin:0}img{display:block;width:100%;height:auto}section{margin:45px 0}figcaption{color:#9fb2bd;margin-top:8px}@media(max-width:700px){body{margin:20px}.pair{grid-template-columns:1fr}}</style><h1>v045 场景修正检查</h1><p>上方为既有状态回放的相邻原生帧对照；下方部件、无敌与 Boss 登场效果另列为绘制检查。不是全八关连续通关视频。</p><p>仍待打磨：异形头部与下颌的材质衔接、雪地窄台和部分崖边；第三关完整 Boss 战未在本轮打通。原版规则、动作与机关时序保持，99 条生命仍只在开局赋予一次。</p>'''+''.join(sections)+'</html>'
(Q/'review.html').write_text(page,encoding='utf8')
s=(R/'tools/package-zip-v044.py').read_text(encoding='utf8').replace('v044','v045').replace('surface-detail-v045.js','corrections-v045.js');(R/'tools/package-zip-v045.py').write_text(s,encoding='utf8')
print('Created review and ZIP packager')
