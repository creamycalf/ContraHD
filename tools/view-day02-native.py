from pathlib import Path
import sys,json,numpy as np
from PIL import Image,ImageDraw
O=Path(__file__).resolve().parents[1]/'video/day02/source'
files=[O/f'probe-{v}.u32' for v in sys.argv[1:]] if len(sys.argv)>1 else list(O.glob('probe-*.u32'))[-8:]
im=Image.new('RGB',(768*min(3,len(files)),750*((len(files)+2)//3)))
for i,p in enumerate(files):
 if p.with_suffix('.json').exists():
  s=json.loads(p.with_suffix('.json').read_text(encoding='utf-8'));m=s.get('cpu',s.get('state',{}).get('cpu',{})).get('mem')
  if m is not None:print(json.dumps({'frame':p.stem,'enemies':[{'i':j,'type':m[0x528+j],'r':m[0x4b8+j],'hp':m[0x578+j],'x':m[0x33e+j],'y':m[0x324+j]} for j in range(16) if m[0x4b8+j]]}))
 a=np.fromfile(p,dtype=np.uint32).reshape(240,256)
 v=Image.fromarray(np.stack([a&255,(a>>8)&255,(a>>16)&255],axis=-1).astype('uint8')).resize((768,720))
 im.paste(v,((i%3)*768,(i//3)*750));ImageDraw.Draw(im).text(((i%3)*768,(i//3)*750+720),p.stem,fill='white')
im.save(O/'probe-contact.jpg')
