"""One local landing-band correction using generated pixels only."""
from pathlib import Path
from PIL import Image
import numpy as np
R=Path(__file__).resolve().parents[1];A=R/'art/composition-upscale/stage-1/v100-row-crops'
im=Image.open(A/'r3-c1-detail.png').convert('RGB');rgb=np.asarray(im,float);h,w=rgb.shape[:2];sx=w/352;sy=h/313
yy,xx=np.mgrid[:h,:w];x=xx/sx;y=yy/sy
# Independent source-defined grass lip around the measured x53 sample.
# Smooth support stays within +/-4 native pixels; no original RGB is mixed.
wx=np.exp(-.5*((x-56)/5)**2);wy=np.cos(np.minimum(abs(y-188.75)/(4*1.30625),1)*np.pi/2)**2
shift=.85*sy*wx*wy;at=np.clip(yy+shift,0,h-1);lo=np.floor(at).astype(int);hi=np.minimum(lo+1,h-1);t=at-lo
out=rgb[lo,xx]*(1-t[:,:,None])+rgb[hi,xx]*t[:,:,None]
Image.fromarray(np.rint(out).clip(0,255).astype('uint8')).save(A/'r3-c1-aligned.png')
