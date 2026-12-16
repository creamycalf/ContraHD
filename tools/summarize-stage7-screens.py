"""Local contact sheets and compact batch status; no artwork approval inferred."""
from pathlib import Path
import json,hashlib,argparse
from PIL import Image,ImageDraw
ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser();p.add_argument('--stage',type=int,default=7);args=p.parse_args()
A=ROOT/f'art/structure-redraw/stage-{args.stage}/screens'
Q=ROOT/f'verification-current/structure-redraw/stage-{args.stage}/screens'
Q.mkdir(parents=True,exist_ok=True)
plan=json.loads((A/'plan.json').read_text(encoding='utf8'))
rows=[]
for row in sorted({int(s['id'][3]) for s in plan['segments']}):
    columns=[s for s in plan['segments'] if s['id'].startswith(f'row{row}-')]
    sheet=Image.new('RGB',(1062,318*len(columns)),'#101821')
    draw=ImageDraw.Draw(sheet)
    for col in range(len(columns)):
        name=f'row{row}-screen{col}'
        candidates=[]
        for n,suffix in enumerate(['source','round1-0','round1-1']):
            file=A/f'{name}-{suffix}.png'
            draw.text((n*354+4,col*318+4),f'{name} {suffix}',fill='white')
            if not file.exists():
                draw.text((n*354+30,col*318+140),'NOT GENERATED',fill='#ffb050')
                continue
            im=Image.open(file).convert('RGB')
            if n:
                segment=next(x for x in plan['segments'] if x['id']==name)
                box=segment['box']
                scale=segment.get('nativeSourceDensity',plan.get('nativeSourceDensity',1335/1088))
                density=min(im.width/(box[2]-box[0]),im.height/(box[3]-box[1]))*scale
                candidates.append(dict(candidate=n-1,dimensions=list(im.size),density=density,densityPassed=density>=4.5,
                                       sha256=hashlib.sha256(file.read_bytes()).hexdigest()))
            sheet.paste(im.resize((354,294),Image.Resampling.LANCZOS),(n*354,col*318+24))
        rows.append(dict(segment=name,status='候选' if candidates else '未开始',candidates=candidates,
                         inventoryStatus='未开始',silhouetteStatus='未开始',fixedObjectsStatus='未开始',installed=False))
    sheet.save(Q/f'row{row}-contact-sheet.jpg',quality=93)
report=dict(status='候选',generatedCandidates=sum(len(x['candidates']) for x in rows),expectedFirstRound=2*len(plan['segments']),
            densityThreshold=4.5,segments=rows,wholeStageComplete=False,defaultOff=True,
            scope='Offline saved-file inventory and same-size art contact sheets only; no runtime/whole-stage acceptance')
(Q/'batch-summary.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
for segment,summary in zip(plan['segments'],rows):
    count=len(summary['candidates'])
    segment.update(status=summary['status'],generatedCandidates=count,generationComplete=count==2,installed=False)
    segment['rounds']=max(segment['rounds'],2 if list(A.glob(segment['id']+'-round2-*.png')) else 1 if count else 0)
(A/'plan.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(generatedCandidates=report['generatedCandidates'],densityFailures=sum(not c['densityPassed'] for r in rows for c in r['candidates'])),ensure_ascii=False))
