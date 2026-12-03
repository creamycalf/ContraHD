"""Inspect source density, alpha, exact contact masks, and tile edge continuity.
No resampling or image mutation. JSON null means unmeasured, never a pass.
"""
import argparse,json,hashlib
from pathlib import Path
from PIL import Image,ImageChops,ImageStat

def inspect(image,native_width,native_height,require_alpha=False,tile=False,floor_mask=None,contact_mask=None):
 p=Path(image);im=Image.open(p);im.load();density=min(im.width/native_width,im.height/native_height)
 out={"image":str(p),"sha256":hashlib.sha256(p.read_bytes()).hexdigest(),"pixels":[im.width,im.height],"native":[native_width,native_height],"density":density,"densityPass":density>=6,"alpha":None,"tile":None,"contact":None}
 if require_alpha:
  alpha=im.getchannel('A') if 'A' in im.getbands() else None
  extrema=alpha.getextrema() if alpha else None
  out['alpha']={"extrema":extrema,"passed":bool(extrema and extrema[0]==0 and extrema[1]>0)}
 if tile:
  rgb=im.convert('RGB');v=ImageStat.Stat(ImageChops.difference(rgb.crop((0,0,1,im.height)),rgb.crop((im.width-1,0,im.width,im.height)))).mean
  h=ImageStat.Stat(ImageChops.difference(rgb.crop((0,0,im.width,1)),rgb.crop((0,im.height-1,im.width,im.height)))).mean
  out['tile']={"edgeMeanRGB":[v,h],"maximumMeanDifference":max(v+h),"threshold":8,"passed":max(v+h)<=8,"scope":"Opposite pixel-edge compatibility; visual tiling review still required."}
 if floor_mask or contact_mask:
  if not floor_mask or not contact_mask:raise ValueError('Both native-size masks required')
  a=Path(floor_mask).read_bytes();b=Path(contact_mask).read_bytes();w=int(native_width);h=int(native_height)
  if len(a)!=w*h or len(b)!=w*h:raise ValueError('Mask dimensions mismatch')
  differences=[];missing=0
  for x in range(w):
   ya=next((y for y in range(h) if a[y*w+x]),None);yb=next((y for y in range(h) if b[y*w+x]),None)
   if ya is None or yb is None:missing+=ya!=yb
   else:differences.append(abs(ya-yb))
  maximum=max(differences,default=0);out['contact']={"maximumNativeOffset":maximum,"missingColumns":missing,"passed":maximum==0 and missing==0}
 out['passed']=out['densityPass'] and all(out[k] is None or out[k]['passed'] for k in ['alpha','tile','contact'])
 return out
if __name__=='__main__':
 a=argparse.ArgumentParser();a.add_argument('image');a.add_argument('--native-width',type=float,required=True);a.add_argument('--native-height',type=float,required=True);a.add_argument('--require-alpha',action='store_true');a.add_argument('--tile',action='store_true');a.add_argument('--floor-mask');a.add_argument('--contact-mask');a.add_argument('--output');s=a.parse_args()
 result=inspect(s.image,s.native_width,s.native_height,s.require_alpha,s.tile,s.floor_mask,s.contact_mask);text=json.dumps(result,ensure_ascii=False,indent=2)
 if s.output:Path(s.output).write_text(text+'\n',encoding='utf8')
 print(text)
 raise SystemExit(0 if result['passed'] else 1)
