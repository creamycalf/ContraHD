from pathlib import Path
import json,shutil,hashlib,html
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];Q=R/'verification-v039';P=R/'dist/ContraHD-PC-v039'
reports={n:json.loads((Q/f'{n}-report.json').read_text(encoding='utf-8')) for n in ['routes','effects','targets','focused','ui','package-ui']}
assert all(r['passed'] for r in reports.values())
assert reports['routes']['nativeFrames']==54855
assert reports['effects']['nativeFrames']==6035 and reports['targets']['nativeFrames']==9350 and reports['focused']['nativeFrames']==320
shapes=reports['effects']['effectShapes']
assert all(r['old']['leaks']==r['soft']['leaks']==0 for r in shapes)
rings=[r for r in shapes if r['code']==58]
assert rings and all(r['old']['visible']==0 and r['soft']['visible']>0 for r in rings)
assert all(r['old']==r['soft'] for r in shapes if r['code'] in (53,56))
base=R/'dist/ContraHD-PC-v038/resources/app/game';game=P/'resources/app/game'
art_count=0
for p in (base/'art').rglob('*'):
    if not p.is_file():continue
    rel=p.relative_to(base);assert hashlib.sha256(p.read_bytes()).digest()==hashlib.sha256((game/rel).read_bytes()).digest(),rel;art_count+=1
for rel in ['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/world.js','pc-app/campaign-whole-v020.js','pc-app/unified-preview-v038.js','pc-app/combat-soft-v038.js','pc-app/native-actors.js','pc-app/campaign-actors-v011.js','pc-app/practice-ready-v031.js']:
    assert (base/rel).read_bytes()==(game/rel).read_bytes(),rel
for n in ['combat-shapes-v039.js','game-combat-v039.js','preview-v039.html']:
    assert (R/'pc-app'/n).read_bytes()==(game/'pc-app'/n).read_bytes(),n
assert (game/'pc-app/index.html').read_bytes()==(R/'pc-app/preview-v039.html').read_bytes()
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',25);small=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',21)
rows=[]
for f,title in [(4902,'爆炸扩散圆环'),(4908,'消散圆环'),(4980,'实体火团保持柔边')]:
    old=Q/f'capture-previous-effects-{f}.png';new=Q/f'capture-effects-{f}.png';assert old.is_file() and new.is_file()
    im=Image.new('RGB',(2048,1024),'#0b1317');d=ImageDraw.Draw(im);im.paste(Image.open(old).convert('RGB'),(0,64));im.paste(Image.open(new).convert('RGB'),(1024,64));d.text((20,14),'v038 · '+title,font=font,fill='#d7dace');d.text((1044,14),'v039 · 同一存档 / 输入 / 帧',font=font,fill='#e9c18a');im.save(Q/f'comparison-{f}.jpg',quality=93)
    rows.append(dict(f=f,title=title,old=old.name,new=new.name,pair=f'comparison-{f}.jpg'))
# Show the small effect on a neutral checker background at a labelled 4x crop.
zoom=Image.new('RGB',(1440,920),'#0b1317');d=ImageDraw.Draw(zoom)
for i,f in enumerate([4890,4902,4908]):
    row=next(x for x in shapes if x['f']==f);x,y,w,h=row['bounds'];box=(x*4-8,y*4-8,(x+w)*4+8,(y+h)*4+8)
    d.text((20,i*300+15),f'原生帧 {f} / 代码 {row["code"]} · 局部放大',font=small,fill='#debc8e')
    for j,label in enumerate(['old','soft']):
        src=Image.open(Q/f'capture-effect-{f}-{label}.png').convert('RGBA').crop(box);src.thumbnail((300,240),Image.Resampling.NEAREST)
        tile=Image.new('RGBA',src.size,'#27363a');tile.alpha_composite(src);zoom.paste(tile.convert('RGB'),(360+j*520,i*300+50))
        d.text((360+j*520,i*300+12),'v038' if j==0 else 'v039',font=small,fill='#ddd')
zoom.save(Q/'effect-shape-comparison.jpg',quality=95)
# One honest contact frame for each stage, including unchanged stage identities.
contact=Image.new('RGB',(1600,920),'#0b1317');d=ImageDraw.Draw(contact)
for stage in range(1,9):
    name='capture-effects-4980.png' if stage==1 else next((p.name for p in sorted(Q.glob(f'capture-stage-{stage}-*.png')) if p.stem.endswith('-180')),None)
    assert name,stage
    x=(stage-1)%4*400;y=(stage-1)//4*460;im=Image.open(Q/name).convert('RGB').resize((400,375));contact.paste(im,(x,y));d.text((x+10,y+386),f'第 {stage} 关 · 实测节选',font=small,fill='#debc8e')
contact.save(Q/'eight-stage-reviewed.jpg',quality=93)
body=''
for row in rows:body+=f'<h2>{html.escape(row["title"])}</h2><img src="{row["pair"]}" alt="同一真实帧前后对照">'
page=f'''<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>v039 扩散形状与八关回查</title><style>body{{background:#0b1317;color:#dbe2db;max-width:1200px;margin:32px auto;padding:0 20px;font:17px/1.75 system-ui}}h1,h2,a{{color:#dfbe8b}}img{{max-width:100%;height:auto}}h2{{margin-top:42px}}</style><h1>v039 · 爆炸扩散与屏幕边缘修整</h1><p>分开处理实体火团和扩散圆环，保留原版动画帧与持续时间。第一关上一轮的连续场景、Boss 和机械内腔继续保留。</p><p><a href="../launch-combat-v039.cmd">启动 v039 电脑版</a> · <a href="HANDOFF.md">交接与全部原则</a> · <a href="delivery.json">实际检查结果</a></p><h2>局部放大：末帧圆环恢复可见</h2><p>同一真实 Boss 爆炸帧，透明底置于统一暗底。代码 58 在 v038 中没有 alpha 超过 32 的像素，新版保留了 651 个；没有改变出现／消失时间，也没有扩大原生矩形。火团仍使用柔边。</p><img src="effect-shape-comparison.jpg" alt="火团与圆环同帧局部放大">{body}<h2>八关回查</h2><img src="eight-stage-reviewed.jpg" alt="八关真实运行片段抽帧"><p>v038 基线共检查 54,855 帧输入；v039 针对性复测 15,705 帧输入及真实机关检查点，原生核心在同输入下同步推进，在报告记录的检查点对照状态。不是逐帧全量状态比对，也不是八关连续通关验收。密集人群的原版精灵容量分片仍存在，本轮没有扩大人物补绘。</p><p>本轮为电脑版修整；没有新安卓包或荣耀 WIN 真机验证。画面仍待用户试看。</p>'''
(Q/'review.html').write_text(page,encoding='utf-8')
result=dict(passed=True,version='v039',package=str(P),artFilesUnchanged=art_count,newGameArt=False,nativeCoreUnchanged=True,baseline=dict(inputFrames=reports['routes']['nativeFrames'],pairedCheckpoints=reports['routes']['pairedCheckpoints'],stages=reports['routes']['stages']),candidate=dict(inputFrames=sum(reports[n]['nativeFrames'] for n in ['effects','targets','focused']),pairedCheckpoints=sum(reports[n]['pairedCheckpoints'] for n in ['effects','targets','focused']),nativeMismatch=sum(reports[n]['nativeMismatch'] for n in ['effects','targets','focused']),paintMutations=sum(reports[n]['paintMutations'] for n in ['effects','targets','focused']),glErrors=sum(reports[n]['glErrors'] for n in ['effects','targets','focused']),effectShapes=shapes),uiStartPassed=reports['ui']['passed'],packageUIStartPassed=reports['package-ui']['passed'],userArtAccepted=False,fullCampaignClear=False,physicalAndroidTested=False,androidBuilt=False)
(Q/'delivery.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'passed':True,'candidateFrames':result['candidate']['inputFrames'],'pairedCheckpoints':result['candidate']['pairedCheckpoints'],'artFilesUnchanged':art_count,'packageUI':result['packageUIStartPassed']}),flush=True)
