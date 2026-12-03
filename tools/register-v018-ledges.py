"""Source ledge landmarks -> continuous painting UV mesh; no PNG editing.
This replaces the rejected generic optical-flow trial with explicit native
floor/corner landmarks. Collision/game data are read only and remain native.
"""
from pathlib import Path
from PIL import Image
import numpy as np,cv2,json,math
R=Path(__file__).resolve().parents[1];A=R/'art/v018-worlds';layout=json.loads((A/'campaign.json').read_text(encoding='utf-8'));records={(r['config'],r['id']):r for r in json.loads((A/'source-topology.json').read_text(encoding='utf-8'))};reports=[]
def feature(rgb,stage):
 r,g,b=[rgb[:,:,i].astype(np.float32)/255 for i in range(3)];l=.2126*r+.7152*g+.0722*b
 if stage in [1,3,6]:value=np.maximum(0,2*g-r-b)
 elif stage==8:value=np.maximum(0,r+b-2*g)
 elif stage==7:value=np.maximum(0,r+g-2*b)
 else:value=l
 return cv2.GaussianBlur(value,(0,0),.8)
def collision(s):
 w,h=s['dimensions'];raw=np.zeros((h,w),np.uint8);limits=s['header'][9:12]
 for sc in s['screens']:
  for k,id in enumerate(sc['supertiles']):
   r=records[sc['config'],id];ox=(sc['index']*256 if s['kind']=='horizontal'else 0)+k%8*32;oy=(16 if s['kind']=='horizontal'else(s['screen_count']-1-sc['index'])*256)+k//8*32
   for qy in range(2):
    for qx in range(2):
     id=r['tiles'][qy*8+qx*2];code=0 if id==0 else 1 if id<limits[0]else 0 if id<limits[1]else 2 if id<limits[2]else 3
     raw[oy+qy*16:min(h,oy+qy*16+16),ox+qx*16:ox+qx*16+16]=code
 p=s['packing'];fold=np.zeros((s['reference_dimensions'][1],s['reference_dimensions'][0]),np.uint8)
 if p['kind']=='rows':
  for row,start in enumerate(p['world_starts']):
   xx=np.clip(np.arange(p['width'])+start-p['overlap'],0,w-1);fold[row*240:(row+1)*240]=raw[:,xx]
 else:
  for col,start in enumerate(p['world_starts']):
   yy=np.clip(np.arange(p['height'])+start-p['overlap'],0,h-1);fold[:,col*256:(col+1)*256]=raw[yy,:]
 return fold
def peak(f,x,y,yrange):
 x=round(x);left=max(0,x-3);right=min(f.shape[1],x+4);lo=max(0,round(y)-yrange);hi=min(f.shape[0],round(y)+yrange+1);profile=f[lo:hi,left:right].mean(axis=1)
 if not len(profile):return y,0
 score=profile+np.maximum(0,np.diff(profile,prepend=profile[0]))*.45-np.abs(np.arange(lo,hi)-y)*.003
 i=int(np.argmax(score));return lo+i,float(profile[i])
def field(s,name,boss=False):
 ref=Image.open(A/'reference'/(f"stage-{s['stage']}-boss-layout.png"if boss else f"stage-{s['stage']}-layout.png")).convert('RGB');master=Image.open(A/(name+'.png')).convert('RGB');native=np.asarray(ref);painting=np.asarray(master.resize(ref.size,Image.Resampling.BILINEAR));w,h=ref.size;controls=[];targets=[];ledger=[]
 p={'kind':'single'}if boss else s['packing']
 if not boss and s['kind']!='rooms':
  codes=collision(s);occupied=np.isin(codes,[1,3]);upper=occupied&~np.roll(occupied,1,axis=0);nf=feature(native,s['stage']);gf=feature(painting,s['stage'])
  for x in range(8,w-4,16):
   for y in np.flatnonzero(upper[:,x]):
    # An edge between folded rows is a packing boundary, never a new floor.
    if p['kind']=='rows'and y%240<12:continue
    if p['kind']=='columns'and(x%256<4 or x%256>=252):continue
    sy,ns=peak(nf,x,y+4,7);ty,gs=peak(gf,x,sy,12)
    if ns<.08 or gs<.08 or abs(ty-sy)>12:continue
    controls.append([x,sy]);targets.append([x,ty]);ledger.append(dict(x=x,native_y=sy,painting_y=ty,collision_y=int(y),native_strength=ns,painting_strength=gs))
 # Boundary anchors keep every folded row/column within its original cell.
 if p['kind']=='rows':segments=[(0,row*240,w,240)for row in range(p['rows'])]
 elif p['kind']=='columns':segments=[(col*256,0,256,h)for col in range(p['columns'])]
 elif p['kind']=='views':segments=[(col*256,row*240,256,240)for row in range(p['rows'])for col in range(p['columns'])]
 else:segments=[(0,0,w,h)]
 gw=math.ceil(w/8)+1;gh=math.ceil(h/8)+1;xx,yy=np.meshgrid(np.linspace(0,w-1,gw),np.linspace(0,h-1,gh));flat=np.stack([xx.ravel(),yy.ravel()],axis=1);mapped=flat.copy()
 for ox,oy,sw,sh in segments:
  points=[];deltas=[]
  for q,t in zip(controls,targets):
   if ox+1<q[0]<ox+sw-2 and oy+1<q[1]<oy+sh-2:points.append(q);deltas.append(np.array(t)-q)
  for bx in np.linspace(ox+.5,ox+sw-.5,9):
   for by in [oy+.5,oy+sh-.5]:points.append([bx,by]);deltas.append([0,0])
  for by in np.linspace(oy+.5,oy+sh-.5,7):
   for bx in [ox+.5,ox+sw-.5]:points.append([bx,by]);deltas.append([0,0])
  points=np.asarray(points,dtype=np.float64)/240;deltas=np.asarray(deltas,dtype=np.float64)
  # Thin-plate spline interpolates sparse whole-scene landmarks continuously.
  dist=((points[:,None]-points[None,:])**2).sum(axis=2);kernel=dist*np.log(dist+1e-10);n=len(points);poly=np.column_stack([np.ones(n),points]);system=np.block([[kernel+np.eye(n)*1e-5,poly],[poly.T,np.zeros((3,3))]]);rhs=np.vstack([deltas,np.zeros((3,2))]);weights=np.linalg.solve(system,rhs)
  chosen=(flat[:,0]>=ox)&(flat[:,0]<=ox+sw)&(flat[:,1]>=oy)&(flat[:,1]<=oy+sh);q=flat[chosen]/240;d=((q[:,None]-points[None,:])**2).sum(axis=2);basis=np.column_stack([d*np.log(d+1e-10),np.ones(len(q)),q]);delta=np.clip(basis@weights,-12,12);mapped[chosen]+=delta
  mapped[chosen,0]=np.clip(mapped[chosen,0],ox+.5,ox+sw-.5);mapped[chosen,1]=np.clip(mapped[chosen,1],oy+.5,oy+sh-.5)
 displacement=(mapped-flat).reshape(gh,gw,2);encoded=np.round((displacement+32)/64*65535).clip(0,65535).astype(np.uint16);out=np.empty((gh,gw,4),np.uint8);out[:,:,0]=encoded[:,:,0]>>8;out[:,:,1]=encoded[:,:,0]&255;out[:,:,2]=encoded[:,:,1]>>8;out[:,:,3]=encoded[:,:,1]&255;(A/(name+'-uv.bin')).write_bytes(out.tobytes())
 info=dict(name=name,width=gw,height=gh,reference=[w,h],range=32,method='native-ledge-landmarks-continuous-TPS',anchors=len(ledger),maximum_displacement=float(np.abs(displacement).max()),exact_geometry_accepted=False,landmarks=ledger);reports.append(info)
 return {k:v for k,v in info.items()if k!='landmarks'}
for s in layout['stages']:
 s['registration']=field(s,f"stage-{s['stage']}-master")
 if 'boss'in s:s['boss']['registration']=field(s,f"stage-{s['stage']}-boss",True)
(A/'campaign.json').write_text(json.dumps(layout,separators=(',',':')),encoding='utf-8');(A/'ledge-registration.json').write_text(json.dumps(reports,indent=2),encoding='utf-8');print(json.dumps([{k:v for k,v in r.items()if k!='landmarks'}for r in reports],indent=2))
