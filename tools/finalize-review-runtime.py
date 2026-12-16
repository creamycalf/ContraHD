"""Publish same-frame screenshots without treating them as full acceptance."""
from pathlib import Path
import json
from PIL import Image,ImageDraw,ImageStat
R=Path(__file__).resolve().parents[1]
p=R/'docs/REVIEW_SUMMARY.md';text=p.read_text(encoding='utf8')
reports=[]
config_file=R/'art/structure-redraw/review-candidates.json'
config=json.loads(config_file.read_text(encoding='utf8')) if config_file.exists() else {}
for s in [7,6,3,2,4,5]:
    chosen=config.get(str(s),{})
    q=R/chosen.get('captureDirectory',f'verification-current/structure-redraw/stage-{s}/screens/mobile-v075')
    report=json.loads((q/'report.json').read_text(encoding='utf8'))
    assert report['captured'] and len(report['frames'])==6
    for f in report['frames']:
        for name in f['files']:
            sample=Image.open(q/name).convert('RGB').crop((170,0,674,475))
            assert max(ImageStat.Stat(sample).stddev)>=2,f'Blank screenshot: {q/name}'
    if chosen.get('atlas'):
        thumb=Image.open(R/chosen['atlas']).convert('RGB');thumb.thumbnail((960,960))
        thumb.save(R/f'verification-current/review-summary/stage-{s}-overview.jpg',quality=88)
    for n,i in enumerate(chosen.get('displayFrames',[0,1,3]),1):
        f=report['frames'][i];canvas=Image.new('RGB',(1688,499),'#181818');draw=ImageDraw.Draw(canvas)
        for col,name in enumerate(f['files']):
            im=Image.open(q/name).convert('RGB');assert im.size==(844,475)
            canvas.paste(im,(col*844,24))
        draw.text((8,6),f'v075 / frame {f["target"]}',fill='white');draw.text((852,6),'New candidate / same frame',fill='white')
        canvas.save(R/f'verification-current/review-summary/stage-{s}-runtime-{n}.jpg',quality=94)
        text=text.replace(f'stage-{s}-compare-{n}.jpg',f'stage-{s}-runtime-{n}.jpg')
    reports.append(dict(stage=s,captured=True,frames=[f['target'] for f in report['frames']],entry=report['entry'],viewport=[844,475],captureDirectory=str(q.relative_to(R)).replace('\\','/'),candidateAtlas=chosen.get('atlas'),blankScreenCheckPassed=True,defaultOff=True,installed=False))
text=text.replace('以下为手机16:9画布上的离线画稿对比，保留画稿比例；不是手机实际游戏截图。人物、固定物状态及Boss三状态截图待统一接入补齐。','以下对比来自现有v075渲染路径、844×475手机16:9视口的同帧截图，每关截6组、展示3组；在电脑隔离浏览器采集，并非手机硬件验收。整关缩略图来自离线画稿。固定物摧毁/Boss三状态、指定接缝和平台边缘覆盖仍待补。')
text=text.replace('平台遮挡人物原因待统一接入查清','3000帧原图与新图同样仅露头手，既有v075路径可复现，非新图独有；根因仍待查')
p.write_text(text,encoding='utf8')
(R/'docs/ART_REVIEW_CAPTURE.json').write_text(json.dumps(reports,ensure_ascii=False,indent=2),encoding='utf8')
print('Six stages x six screenshot pairs captured; 18 pairs published')
