"""B-style structural check: native landings and long structural edges, no SSIM."""
from pathlib import Path
import json,argparse
import numpy as np
from PIL import Image,ImageFilter,ImageDraw

def edge(im):
 g=np.array(im.convert('L').filter(ImageFilter.GaussianBlur(.8)),float);dy,dx=np.gradient(g);return g,dy,dx
def long(a,axis,n=24):
 a=np.swapaxes(a,axis,1);p=np.pad(a.astype(float),((0,0),(n//2,n//2)));c=np.pad(p,((0,0),(1,0))).cumsum(1);v=(c[:,n:]-c[:,:-n])[:,:a.shape[1]]>=n*.7
 return np.swapaxes(v,axis,1)
def major(im):
 _,dy,dx=edge(im);m=long((abs(dy)>12)&(abs(dy)>abs(dx)*1.5),1)|long((abs(dx)>12)&(abs(dx)>abs(dy)*1.5),0);m[:4]=False;m[-4:]=False;m[:,:4]=False;m[:,-4:]=False;return m
def covered(a,b,tol):
 h,w=a.shape;result=np.zeros_like(a)
 for dy in range(-int(np.ceil(tol)),int(np.ceil(tol))+1):
  for dx in range(-int(np.ceil(tol)),int(np.ceil(tol))+1):
   if dx*dx+dy*dy>tol*tol:continue
   ya,yb=max(0,dy),min(h,h+dy);xa,xb=max(0,dx),min(w,w+dx);result[ya:yb,xa:xb]|=b[ya-dy:yb-dy,xa-dx:xb-dx]
 return float((a&result).sum()/max(1,a.sum()))
def main():
 p=argparse.ArgumentParser();p.add_argument('directory');p.add_argument('--output',required=True);p.add_argument('--tile',default='platform');p.add_argument('--round',type=int,default=1);s=p.parse_args();a=Path(s.directory);out=Path(s.output);out.mkdir(parents=True,exist_ok=True)
 plan=json.loads((a/f'{s.tile}-plan.json').read_text());lines=json.loads((a/'rom-landing-lines.json').read_text())['lines'];src=Image.open(a/f'{s.tile}-source.png').convert('RGB');sx=1335/1088;sy=1178/960;box=plan['box'];guides=[]
 for row in range(4):
  for line in lines:
   x0=(line['x0']-row*960+64)*sx-box[0];x1=(line['x1']-row*960+64)*sx-box[0];y=(row*240+line['y'])*sy-box[1]
   if 8<y<src.height-8 and x1>8 and x0<src.width-8 and line['x1']-line['x0']>=32:guides.append(dict(x0=max(4,x0+6*sx),x1=min(src.width-4,x1-6*sx),y=y,nativeY=line['y']))
 def feet(im):
  _,dy,dx=edge(im);rows=[]
  for line in guides:
   xs=np.arange(int(np.ceil(line['x0'])),int(line['x1']),3);offsets=[];missing=0
   for x in xs:
    lo=max(1,int(line['y']-6));hi=min(src.height-1,int(line['y']+7));v=abs(dy[lo:hi,max(0,x-2):min(src.width,x+3)]).mean(1);y=lo+int(v.argmax())
    if v.max()<12:missing+=1
    else:offsets.append((y-line['y'])/sy)
   rows.append(dict(**line,measured=len(offsets),missing=missing,maximumNativeOffset=max(map(abs,offsets),default=None),medianSignedNativeOffset=float(np.median(offsets)) if offsets else None))
  return rows
 ref=major(src);reports=[];sheet=Image.new('RGB',(src.width*5,src.height+28),'#101821');sheet.paste(src,(0,28));d=ImageDraw.Draw(sheet);d.text((6,6),'v075 source',fill='white')
 for i in range(4):
  candidate=Image.open(a/f'{s.tile}-round{s.round}-{i}.png').convert('RGB');small=candidate.resize(src.size,Image.Resampling.LANCZOS);best=None
  for scale in [.99,1,1.01]:
   for y in range(-3,4):
    for x in range(-3,4):
     n=src.width;at=small.transform(src.size,Image.Transform.AFFINE,(1/scale,0,n/2-(n/2+x)/scale,0,1/scale,n/2-(n/2+y)/scale),Image.Resampling.BICUBIC)
     e=major(at);forward=covered(ref,e,min(sx,sy));reverse=covered(e,ref,min(sx,sy));score=(forward+reverse)/2
     if best is None or score>best[0]:best=(score,scale,x,y,at,forward,reverse)
  score,scale,x,y,at,forward,reverse=best;foot=feet(at);maximum=max((l['maximumNativeOffset'] or 999 for l in foot),default=999);missing=sum(l['missing'] for l in foot)
  # Apply the measured global transform to original generated pixels, not a
  # downsampled image. Original raw candidates always remain available.
  n=candidate.width;rx=n/src.width;ry=candidate.height/src.height
  aligned=candidate.transform(candidate.size,Image.Transform.AFFINE,(1/scale,0,n/2-(n/2+x*rx)/scale,0,1/scale,candidate.height/2-(candidate.height/2+y*ry)/scale),Image.Resampling.BICUBIC);aligned.save(a/f'{s.tile}-round{s.round}-{i}-aligned.png')
  report=dict(candidate=i,status='候选',density=plan['nativeSourceDensity']*min(rx,ry),alignment=dict(scale=scale,sourceShift=[x,y]),majorEdges=dict(sourceRecall=forward,candidatePrecision=reverse,required=.90,sourcePixels=int(ref.sum())),rawGradientDiagnostic=dict(romLandings=foot,maximumFootOffset=maximum,missingLandingSamples=missing),footStatus='未开始',platformInventoryStatus='未开始',platformInventoryReason='Explicit platform-like silhouette review is still required; long-line overlap alone is insufficient',majorStructurePassed=forward>=.90 and reverse>=.90,structurePassed=False)
  if not report['majorStructurePassed']:report['status']='否定'
  reports.append(report);sheet.paste(at,((i+1)*src.width,28));d.text(((i+1)*src.width+6,6),f'B{i} edge {forward:.2f}/{reverse:.2f} raw gradient {maximum:.2f}',fill='white')
 (out/'report.json').write_text(json.dumps(dict(method='B',usesSSIM=False,sourceFootBaseline=feet(src),candidates=reports),ensure_ascii=False,indent=2),encoding='utf8');sheet.save(out/'comparison.png');print(json.dumps(reports,ensure_ascii=False))
if __name__=='__main__':main()
