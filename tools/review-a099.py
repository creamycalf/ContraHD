from PIL import Image,ImageDraw
from pathlib import Path
import numpy as np,json
R=Path(__file__).resolve().parents[1];Q=R/'verification-current/a099'
r=json.loads((Q/'report.json').read_text(encoding='utf8'))
canvas=Image.new('RGB',(1266,1515),'#08121a');d=ImageDraw.Draw(canvas)
for n,s in enumerate(r['stages']):
 p=Q/f"stage-{s['stage']}-frame-{s['frame']}"
 a=Image.open(str(p)+'-original.png').convert('RGB');b=Image.open(str(p)+'-new.png').convert('RGB');c=Image.open(str(p)+'-restored.png').convert('RGB')
 diff=np.max(np.abs(np.array(a).astype(int)-np.array(b).astype(int)),axis=2)
 s.update(changedPixels=int((diff>0).sum()),restoredExact=bool(np.array_equal(np.array(a),np.array(c))))
 x=n%3*422;y=n//3*505;d.text((x+4,y+3),f"Stage{s['stage']} frame{s['frame']} old / new",fill='white')
 canvas.paste(a.resize((422,237)),(x,y+24));canvas.paste(b.resize((422,237)),(x,y+266))
canvas.save(Q/'a099-contact.jpg')
r['scope']='Nine frozen native-controller prefix views, actual A image selected, mobile paging <=4096; source partial tiles only, original Boss assets retained'
(R/'docs/A099_CHECK.json').write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf8')
print([(s['stage'],s['frame'],s['changedPixels'],s['restoredExact']) for s in r['stages']])
