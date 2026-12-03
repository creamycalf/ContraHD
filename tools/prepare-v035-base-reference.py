from pathlib import Path
from PIL import Image,ImageDraw
import json
R=Path(__file__).resolve().parents[1];A=R/'art/v035-audit';A.mkdir(exist_ok=True)
patch=json.loads((R/'art/v018-worlds/reference/base-patches.json').read_text());extra=json.loads((R/'verification-v035/base-native-extra.json').read_text());frames=[]
specs=[(0,40,56,'small-core'),(1,40,56,'core-broken'),(2,16,56,'empty-frame'),(3,16,56,'fixed-gun')]
for cell,x,y,name in specs:
 p=patch[cell];parts=sorted([t for t in p['tiles'] if x<=t['x']<x+16 and y<=t['y']<y+16],key=lambda t:(t['y'],t['x']));frames.append({'cell':len(frames),'name':name,'patterns':[t['pattern'] for t in parts],'ids':[t['id'] for t in parts],'colors':p['referencePalette'],'pal':12})
for i,e in enumerate(extra):frames.append({'cell':len(frames),'name':'fixed-gun-'+str(i+1),**e,'pal':12})
for cell,name in [(3,'big-core'),(4,'big-core-cracked'),(5,'big-core-broken')]:
 p=patch[cell];parts=sorted([t for t in p['tiles'] if 40<=t['x']<56 and 56<=t['y']<72],key=lambda t:(t['y'],t['x']));frames.append({'cell':len(frames),'name':name,'patterns':[t['pattern'] for t in parts],'ids':[t['id'] for t in parts],'colors':p['referencePalette'],'pal':12})
im=Image.new('RGB',(1000,480),'#20252b');draw=ImageDraw.Draw(im)
for f in frames:
 if isinstance(f['colors'],dict):f['colors']=[f['colors'].get(str(i),0) for i in range(16)]
 x=f['cell']%5*200;y=f['cell']//5*240;small=Image.new('RGB',(16,16));px=small.load()
 for k,p in enumerate(f['patterns']):
  for i,v in enumerate(p):
   c=f['colors'][f['pal']+v];px[k%2*8+i%8,k//2*8+i//8]=(c&255,c>>8&255,c>>16&255)
 im.paste(small.resize((160,160),Image.Resampling.NEAREST),(x+20,y+44));draw.text((x+8,y+12),str(f['cell'])+' '+f['name'],fill='white')
 def h(p):
  n=2166136261
  for v in p:n=((n^v)*16777619)&0xffffffff
  return n
 f['keys']=[str(h(p))+'/12' for p in f['patterns']]
 assert len(f['patterns'])==4
im.save(A/'native-reference.png');(A/'frames.json').write_text(json.dumps({'columns':5,'rows':2,'frames':frames},indent=2),encoding='utf-8')
(A/'actor-aliases.json').write_bytes((R/'verification-v035/actor-aliases.json').read_bytes())
print('Prepared ten exact native mechanism states and a source-pose soldier alias.')
