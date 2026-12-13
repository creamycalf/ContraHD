from pathlib import Path
import sys,json,collections
def read(s):return json.loads(Path(s).read_text(encoding='utf8'))
stages=read('art/v018-worlds/campaign.json')['stages']
tiles={(r['config'],r['id']):r['tiles'] for r in read('art/v018-worlds/source-topology.json')}
def cells(s):
 for i,page in enumerate(s['screens']):
  for j,id in enumerate(page['supertiles']):
   for q in [0,2,8,10]:
    x=j%8*32+q%4*8
    y=j//8*32+q//8*16
    if s['kind']=='vertical':
     if y>=240:continue
     y+=(len(s['screens'])-1-i)*240
    else:
     x+=256*i;y+=16
    yield (x,y),tiles[page['config'],id][q]
d=Path('verification-current')/sys.argv[1]
a=read(d/'report.json')
from PIL import Image,ImageDraw
edges=read(d/'edges117.json')
summary={}
for s in stages:
 level=s['stage']
 if s['kind']=='rooms':
  summary[level]=dict(method='perspective');continue
 m=dict(cells(s))
 # Native top tile IDs are stage-specific. Exclude state-dependent spans
 # rather than snapping to an adjacent static row.
 ids={1:[1,2,4],3:[1],5:[1,2,3,4,5,6],6:[1,2,3],7:[3,8,9,11,13],8:[1,2]}[level]
 valid={(x,y) for (x,y),tile in m.items() if tile in ids}
 if level==3:
  # The guardian has its own nametable, with first grass row at 208.
  valid={(x,y if y>=240 else y+16) for x,y in valid}
 lines=[]
 for x,y in sorted(valid,key=lambda p:(p[1],p[0])):
  if lines and lines[-1][1]==y and lines[-1][2]==x:lines[-1][2]+=16
  else:lines.append([x,y,x+16])
 samples=[];missing=[];errors=[];art=[];overlays=[]
 for st,at,f,r,mem,label,x,o in a['feet']:
  if st!=level or not r.get('target'):continue
  xx=x+o['x'];yy=r['foot']+o['y'];key='%d-%05d'%(level,at)
  match=[(l,y,h) for l,y,h in lines if l<=xx<h and abs(y-yy)<8]
  if len(match)!=1:missing.append([key,xx,yy]);continue
  l,y,h=match[0];errors.append(abs(yy-y))
  top=edges.get(key,[None])[-1]
  if top is not None:art.append(abs(o['y']+top-y))
  samples.append([key,xx,yy,l,y,h,top+o['y'] if top!=None else None])
  if key not in edges:continue
  b=Image.open(d/(key+'.jpg'));g=ImageDraw.Draw(b)
  for p,q,v in lines:
   Y=(q-o['y'])*2.25
   if Y<0 or Y>540:continue
   A=(p-o['x'])*3.75;B=(v-o['x'])*3.75
   g.line((A,Y,B,Y),'cyan',1)
   for j in [A,B]:g.line((j,Y-4,j,Y+4),'cyan',2)
  g.line(((x-8)*3.75,r['foot']*2.25,(x+8)*3.75,r['foot']*2.25),'orange',2)
  if top!=None:g.line(((x-18)*3.75,top*2.25,(x-9)*3.75,top*2.25),'magenta',2)
  g.text((10,490),key+'  x='+str(xx)+'  y='+str(y),'white')
  b.save(d/('lines-'+key+'.jpg'),quality=94)
  overlays.append(key)
 summary[level]=dict(lines=lines,measured=len(errors),maxFoot=max(errors,default=None),caps=len(art),maxColor=max(art,default=None),unmatched=missing,measurements=samples,overlays=overlays)
 print(level,len(lines),len(errors),max(errors,default=None),len(art),max(art,default=None),len(missing),missing[:2])
(d/'lines117.json').write_text(json.dumps(summary,indent=2))
