from pathlib import Path
import json,hashlib,html
from PIL import Image,ImageDraw,ImageFont
R=Path(__file__).resolve().parents[1];Q=R/'verification-v040';P=R/'dist/ContraHD-PC-v040';G=P/'resources/app/game';B=R/'dist/ContraHD-PC-v039/resources/app/game'
reports={n:json.loads((Q/f'{n}-report.json').read_text(encoding='utf-8')) for n in ['features','routes','focused','ui','package-ui']}
assert all(r['passed'] for r in reports.values())
assert reports['routes']['nativeFrames']==54855
for n in ['features','routes','focused','ui','package-ui']:assert (Q/f'{n}-report.json').stat().st_mtime>=(R/'pc-app/scene-materials-v040.js').stat().st_mtime,n+' stale'
artCount=0
for a in (B/'art').rglob('*'):
    if a.is_file():assert a.read_bytes()==(G/a.relative_to(B)).read_bytes();artCount+=1
for rel in ['playtest/jp-core.js','playtest/vendor/jsnes.js','pc-app/world.js','pc-app/campaign-whole-v020.js','pc-app/unified-preview-v038.js','pc-app/combat-shapes-v039.js','pc-app/native-actors.js','pc-app/practice-ready-v031.js']:
    assert (B/rel).read_bytes()==(G/rel).read_bytes(),rel
for name in ['scene-materials-v040.js','game-scene-v040.js','preview-v040.html']:assert (R/'pc-app'/name).read_bytes()==(G/'pc-app'/name).read_bytes(),name
assert (G/'pc-app/index.html').read_bytes()==(R/'pc-app/preview-v040.html').read_bytes()
font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',25);small=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',19)
stages=[('丛林',1,4500),('基地一',2,180),('瀑布',3,1800),('基地二',4,180),('雪原',5,1800),('能源区',6,780),('机库',7,1800),('异形巢穴',8,780)]
cards=[];sections=[]
for name,stage,f in stages:
    current=Q/f'capture-stage-{stage}-{f}.png';previous=Q/f'capture-previous-stage-{stage}-{f}.png'
    assert current.is_file() and previous.is_file()
    c=Image.new('RGB',(1024,550),'#10171b');d=ImageDraw.Draw(c)
    for x,p in [(0,previous),(512,current)]:c.paste(Image.open(p).convert('RGB').resize((512,480)),(x,0))
    d.text((12,490),f'第 {stage} 关 {name} · v039',font=font,fill='#c2c5c7');d.text((525,490),'v040 材质光照',font=font,fill='#e1bb85')
    file=f'comparison-stage-{stage}.jpg';c.save(Q/file,quality=93)
    cards.append(c)
    sections.append(f'<section><h2>第 {stage} 关 {html.escape(name)} · 真实输入第 {f} 帧</h2><img src="{file}"><p><a href="{previous.name}">v039 原尺寸</a> / <a href="{current.name}">v040 原尺寸</a></p></section>')
contact=Image.new('RGB',(1536,824),'#10171b')
for i,c in enumerate(cards):
    thumb=c.crop((512,0,1024,550)).resize((384,412));contact.paste(thumb,(i%4*384,i//4*412))
    x,y=i%4*384,i//4*412;d=ImageDraw.Draw(contact);d.rectangle((x,y+360,x+384,y+412),fill='#10171b');d.text((x+8,y+371),f'第 {i+1} 关 · {stages[i][0]}',font=small,fill='#e1bb85')
contact.save(Q/'eight-stage-materials.jpg',quality=94)
issues='<section><h2>仍待修复的旧拼接</h2><p>第七关 f4500 左下角棕色矩形纹理，第八关 f780 异形嘴部与眼状机关的矩形拼接，v039 与 v040 都存在，本轮材质光照没有修复。原版一致性通过不能当作这些画面已修好。</p><p><a href="capture-previous-stage-7-4500.png">第七关 v039 原图</a> / <a href="capture-stage-7-4500.png">第七关 v040 原图</a></p><img src="capture-stage-7-4500.png"></section>'
(Q/'review.html').write_text('<!doctype html><meta charset="utf-8"><title>八关材质光照 v040</title><style>body{background:#11191f;color:#ddd;font:17px sans-serif;max-width:1100px;margin:30px auto}img{width:100%}a{color:#f1c58b}section{margin:35px 0}</style><h1>八关同状态画面对照</h1><p>左侧 v039，右侧 v040。真实输入回放抽帧；不是八关连续通关。新增的是基于既有画稿的实时材质受光，未新增独立背景或几何体。</p>'+''.join(sections)+issues,encoding='utf-8')
candidate=[reports[n] for n in ['features','routes','focused']]
delivery=dict(passed=True,version='v040',stages=8,materialProfiles=reports['features']['stages'],nativeFrames=sum(x['nativeFrames'] for x in candidate),pairedCheckpoints=sum(x.get('pairedCheckpoints',0) for x in candidate),featureEveryFrameComparisons=reports['features']['nativeFrames'],nativeMismatch=sum(x['nativeMismatch'] for x in candidate),paintMutations=sum(x['paintMutations'] for x in candidate),glErrors=sum(x['glErrors'] for x in candidate),artFilesUnchanged=artCount,sourceUIStartPassed=reports['ui']['passed'],packageUIStartPassed=reports['package-ui']['passed'],fullCampaignClear=False,physicalAndroidTested=False,androidBuilt=False,userArtAccepted=False,visualReviewPending=True)
delivery['knownVisualIssues']=['Existing stage-7 f4500 lower-left brown rectangular state texture remains visible in v039 and v040.','Existing stage-8 f780 alien jaw and eye-column rectangular compositing remains visible in v039 and v040.','Native sprite scanline capacity still slices dense crowds.']
(Q/'delivery.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({k:delivery[k] for k in ['passed','nativeFrames','pairedCheckpoints','nativeMismatch','paintMutations','glErrors','artFilesUnchanged']}))
