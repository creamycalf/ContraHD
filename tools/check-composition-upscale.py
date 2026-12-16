"""Downsample only for measurement. Never warp/blend a failed redraw into a pass."""
from pathlib import Path
import argparse,json,hashlib
import numpy as np
from PIL import Image,ImageFilter,ImageDraw

def box(a,n=7):
 r=n//2;p=np.pad(a,((r,r),(r,r),(0,0)),mode='reflect');c=np.pad(p,((1,0),(1,0),(0,0))).cumsum(0).cumsum(1)
 return (c[n:,n:]-c[:-n,n:]-c[n:,:-n]+c[:-n,:-n])/(n*n)
def ssim(a,b):
 u,v=box(a),box(b);va=(box(a*a)-u*u)*49/48;vb=(box(b*b)-v*v)*49/48;cov=(box(a*b)-u*v)*49/48
 score=((2*u*v+6.5025)*(2*cov+58.5225))/((u*u+v*v+6.5025)*(va+vb+58.5225))
 return float(score[3:-3,3:-3].mean())
def lab(a):
 rgb=a/255;rgb=np.where(rgb<=.04045,rgb/12.92,((rgb+.055)/1.055)**2.4)
 xyz=rgb@np.array([[.4124564,.2126729,.0193339],[.3575761,.7151522,.1191920],[.1804375,.0721750,.9503041]])/np.array([.95047,1,1.08883])
 f=np.where(xyz>(6/29)**3,np.cbrt(xyz),xyz/(3*(6/29)**2)+4/29)
 return np.stack([116*f[:,:,1]-16,500*(f[:,:,0]-f[:,:,1]),200*(f[:,:,1]-f[:,:,2])],axis=2)
def edges(im):
 g=np.array(im.convert('L').filter(ImageFilter.GaussianBlur(1.2)),float);dy,dx=np.gradient(g)
 e=np.hypot(dx,dy)>=20;e[:4]=False;e[-4:]=False;e[:,:4]=False;e[:,-4:]=False;return e
def distances(a,b,radius=16):
 yy,xx=np.where(a);best=np.full(len(xx),np.inf)
 for d,dy,dx in sorted((dy*dy+dx*dx,dy,dx) for dy in range(-radius,radius+1) for dx in range(-radius,radius+1)):
  pending=best==np.inf
  if not pending.any():break
  ids=np.flatnonzero(pending);y=yy[ids]+dy;x=xx[ids]+dx;valid=(y>=0)&(y<b.shape[0])&(x>=0)&(x<b.shape[1]);ids=ids[valid];y=y[valid];x=x[valid];best[ids[b[y,x]]]=np.sqrt(d)
 return best
def inspect(source,candidate,pixels_per_native,output):
 src=Image.open(source).convert('RGB');dst=Image.open(candidate).convert('RGB');scale=[dst.width/src.width,dst.height/src.height]
 small=dst.resize(src.size,Image.Resampling.LANCZOS);a=np.array(src,float);b=np.array(small,float);score=ssim(a,b);delta=np.linalg.norm(lab(a)-lab(b),axis=2)
 ea,eb=edges(src),edges(small);d=np.concatenate([distances(ea,eb),distances(eb,ea)]);missing=int(np.count_nonzero(~np.isfinite(d)));maximum=float(d.max()/pixels_per_native) if len(d) and not missing else None
 report=dict(status='候选',source=str(source),candidate=str(candidate),sourceSHA256=hashlib.sha256(Path(source).read_bytes()).hexdigest(),candidateSHA256=hashlib.sha256(Path(candidate).read_bytes()).hexdigest(),scale=scale,ssim=score,ssimMinimum=.90,color=dict(method='CIELAB DeltaE76 D65',mean=float(delta.mean()),p95=float(np.percentile(delta,95)),meanMaximum=5,p95Maximum=12),edges=dict(method='Bidirectional strong-edge nearest distances, grayscale Gaussian sigma1.2, gradient>=20, ignore four-pixel outside border',sourcePixelsPerNative=pixels_per_native,sourceCount=int(ea.sum()),candidateCount=int(eb.sum()),maximumNativeOffset=maximum,maximumAllowed=1,unmatchedBeyond16Pixels=missing),foot=dict(status='未开始',reason='Separate ROM/native landing-line correspondence required before whole-scene acceptance'))
 report['nativeDetailDensity']=min(scale)*pixels_per_native;report['nativeDetailDensityMinimum']=4.5
 report['consistencyPassed']=report['nativeDetailDensity']>=4.5 and score>=.90 and delta.mean()<=5 and np.percentile(delta,95)<=12 and maximum is not None and maximum<=1
 report['status']='候选' if report['consistencyPassed'] else '否定';report['action']='Keep original block until independent landing/whole-scene validation' if report['consistencyPassed'] else 'Keep original block; never install failed redraw'
 out=Path(output);out.mkdir(parents=True,exist_ok=True);small.save(out/'downsampled.png')
 sheet=Image.new('RGB',(src.width*3,src.height+24),'#202020');sheet.paste(src,(0,24));sheet.paste(small,(src.width,24));diff=np.clip(abs(a-b)*4,0,255).astype('uint8');sheet.paste(Image.fromarray(diff),(src.width*2,24));draw=ImageDraw.Draw(sheet);draw.text((8,4),'v075 source',fill='white');draw.text((src.width+8,4),'redraw reduced to source size',fill='white');draw.text((src.width*2+8,4),'absolute difference x4',fill='white');sheet.save(out/'comparison.png');(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');return report
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('candidate');p.add_argument('--source-pixels-per-native',type=float,required=True);p.add_argument('--output',required=True);s=p.parse_args();r=inspect(s.source,s.candidate,s.source_pixels_per_native,s.output);print(json.dumps(r,ensure_ascii=False));raise SystemExit(0 if r['consistencyPassed'] else 1)
