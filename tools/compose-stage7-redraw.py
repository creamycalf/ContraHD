"""Feather an accepted structural test block into a separate scene copy.
Unchanged source regions are resampled only to share atlas coordinates; they
are explicitly NOT counted as new high-resolution detail.
"""
from pathlib import Path
import json
import numpy as np
from PIL import Image
R=Path(__file__).resolve().parents[1];A=R/'art/structure-redraw/stage-7';plan=json.loads((A/'platform-plan.json').read_text());edges=json.loads((R/'verification-current/structure-redraw/stage-7/platform-round1/report.json').read_text())['candidates'][0];land=json.loads((R/'verification-current/structure-redraw/stage-7/platform-round1/landing-line-report.json').read_text())['candidates'][0]
assert edges['majorEdges']['sourceRecall']>=.9 and edges['majorEdges']['candidatePrecision']>=.9 and land['passed']
source=Image.open(R/plan['source']).convert('RGB');patch=Image.open(A/'platform-round1-0-aligned.png').convert('RGB');scale=patch.width/256;size=(round(source.width*scale),round(source.height*scale));out=source.resize(size,Image.Resampling.LANCZOS);x,y=round(plan['box'][0]*scale),round(plan['box'][1]*scale)
yy,xx=np.indices((patch.height,patch.width));d=np.minimum.reduce([xx,yy,patch.width-1-xx,patch.height-1-yy]);alpha=np.clip(d/(32*scale),0,1);alpha=alpha*alpha*(3-2*alpha);out.paste(patch,(x,y),Image.fromarray((alpha*255).astype('uint8')));out.save(A/'stage-7-platform-test.webp',quality=95)
report=dict(status='候选',method='B',source=plan['source'],candidate='art/structure-redraw/stage-7/stage-7-platform-test.webp',dimensions=size,changedSourceBox=plan['box'],featherSourcePixels=32,newDetailSourceCore=[plan['box'][0]+32,plan['box'][1]+32,plan['box'][2]-32,plan['box'][3]-32],densityCore=plan['nativeSourceDensity']*scale,unchangedRegions='Original pixels resampled for common atlas coordinates; no added detail or full-scene density claim.',majorStructureRecall=edges['majorEdges']['sourceRecall'],majorStructurePrecision=edges['majorEdges']['candidatePrecision'],maximumFittedROMLandingDeviation=land['maximumFittedLandingOffset'],platformInventory=dict(status='候选',sameTwoRaisedPlatformsAndBottomFloor=True,newPlatformLikeStructures=False,scope='Visual review of this crop only, whole-stage review remains required'),wholeStageComplete=False,defaultOff=True)
(A/'composition-report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps(report,ensure_ascii=False))
