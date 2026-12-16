"""Build honest offline 16:9 artwork comparisons; never claim runtime captures."""
from pathlib import Path
import json, hashlib
from PIL import Image, ImageDraw
ROOT=Path(__file__).resolve().parents[1]
out=ROOT/'verification-current/review-summary';out.mkdir(parents=True,exist_ok=True)
rows=[]
for stage in [7,6,3,2,4,5]:
    a=ROOT/f'art/structure-redraw/stage-{stage}/screens'
    plan=json.loads((a/'plan.json').read_text(encoding='utf8'))
    segments=plan['segments']
    pairs=[]
    for s in segments:
        files=sorted(a.glob(s['id']+'-round1-*.png'))
        assert files,s['id']
        pairs.append((ROOT/s['source'],files[-1]))
    draft=a/f'stage-{stage}-draft.webp'
    if draft.exists():
        thumb=Image.open(draft).convert('RGB');thumb.thumbnail((960,960))
    else:
        thumb=Image.new('RGB',(960,320*((len(pairs)+2)//3)), '#171717')
        for i,(_,f) in enumerate(pairs):
            im=Image.open(f).convert('RGB');im.thumbnail((320,320));thumb.paste(im,((i%3)*320,(i//3)*320))
    thumb.save(out/f'stage-{stage}-overview.jpg',quality=88)
    links=[]
    for n,i in enumerate([0,len(pairs)//2,len(pairs)-1],1):
        canvas=Image.new('RGB',(1280,384),'#161616');d=ImageDraw.Draw(canvas)
        for col,f in enumerate(pairs[i]):
            im=Image.open(f).convert('RGB');im.thumbnail((640,360))
            canvas.paste(im,(col*640+(640-im.width)//2,24+(360-im.height)//2))
        d.text((8,6),'v075 - offline 16:9',fill='white');d.text((648,6),'New draft - offline 16:9',fill='white')
        name=f'stage-{stage}-compare-{n}.jpg';canvas.save(out/name,quality=92)
        links.append(f'[对比{n}](../verification-current/review-summary/{name})')
    note={7:'上部管线部分保留原图；平台遮挡人物原因待统一接入查清',6:'缺3变体；跨行轮廓偏1.5原生像素待处理',3:'Boss背衬暗洞保留；水流动态待统一接入',2:'六视图画稿齐；门墙及枪炮独立状态层保留',4:'六视图画稿齐；门墙及枪炮独立状态层保留',5:'24段48图；冰桥条带统一调色时增加自然变化'}[stage]
    rows.append(f'| {stage} | 候选：整屏画稿完成，未安装 | ![整关缩略图](../verification-current/review-summary/stage-{stage}-overview.jpg) | '+ ' · '.join(links)+f' | {note} |')
text='# 美术审看总览\n更新：2026-12-05\n\n新美术默认关闭。以下为手机16:9画布上的离线画稿对比，保留画稿比例；不是手机实际游戏截图。人物、固定物状态及Boss三状态截图待统一接入补齐。\n\n| 关卡 | 状态 | 整关画稿 | v075 / 新版 | 待办 |\n|---|---|---|---|---|\n'+'\n'.join(rows)+'\n| 8 | 未开始：A类超分 | 待生成 | 待检查 | 先第8关，再第1关；每关2小时 |\n| 1 | 候选：前两块原始输出已保留 | 待检查 | 待检查 | 堡垒三状态不能共同对齐就保留Boss区域 |\n\n踩坑清单：已核对任务约束；上述画稿尚未完成逐图与运行验收，不能视为踩坑检查通过。沿用原渲染、Boss状态和爆炸修整；不烘焙动态部件。\n'
(ROOT/'docs/REVIEW_SUMMARY.md').write_text(text,encoding='utf8')
print('Review rebuilt: six overview thumbnails and 18 offline comparisons')
