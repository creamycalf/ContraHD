"""Build the reviewed v075 route captures into a provisional per-stage A/B map."""
from pathlib import Path
import json
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];A=R/'verification-current/v075-ab-overview'
rows=[(1,'丛林','A','整幅岩岸、植物与水面已有精绘体积'),(2,'基地一','B','纵深结构清楚，边框与金属仍偏图块增强'),(3,'瀑布','B','重复石块、草沿仍明显，需升级结构体积'),(4,'基地二','B','走廊与边框偏图块，保纵深布局重绘'),(5,'雪原','B','冰岩与重复树列偏规则图块，保落脚重绘'),(6,'能源区','B','规则管道、平台仍为原版图块增强'),(7,'机库','B','规则平台与管件像素感明显；第一优先'),(8,'异形巢穴','A','生物组织、背景及大结构已有精绘体积')]
f=lambda n:ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',n)
c=Image.new('RGB',(1120,1630),'#101821');d=ImageDraw.Draw(c)
d.text((18,12),'v075 八关同类行进画面 · A/B 分流总览',font=f(28),fill='white')
d.text((18,54),'A 保构图超分  /  B 保结构重绘为次世代2.5D  ·  先第7关，再第6关',font=f(18),fill='#b9cadd')
for i,(stage,name,kind,reason) in enumerate(rows):
 x=i%2*560;y=94+i//2*380;d.rectangle((x+4,y,x+555,y+373),fill='#172330')
 d.text((x+12,y+3),f'第{stage}关 {name}  ·  {kind} '+('保构图超分' if kind=='A' else '保结构重绘'),font=f(21),fill='#77deb1' if kind=='A' else '#ffbf70')
 im=Image.open(A/f'stage-{stage}.png').convert('RGB').resize((560,315),Image.Resampling.LANCZOS);c.paste(im,(x,y+29));d.text((x+12,y+350),reason,font=f(15),fill='#d3dce8')
d.text((18,1615),'分类依据可见美术风格；用户后续纠正优先。普通实战行进画面，保原比例置于手机16:9。',font=f(12),fill='#9eacbc')
c.save(A/'overview.jpg',quality=94)
report=json.loads((A/'report.json').read_text());recap=json.loads((A/'recapture-report.json').read_text())
for row in recap['stages']:report['stages']=[row if r['stage']==row['stage'] else r for r in report['stages']]
report['scope']='Actual v075 ordinary traversal, all frame1200 except stage2 frame960 to avoid transition/black room. Mobile16:9 letterbox preserves native aspect. Provisional art judgment, user corrections take priority.'
report['classification']=[dict(stage=s,name=n,method=k,status='候选',reason=r) for s,n,k,r in rows]
(A/'classification.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
