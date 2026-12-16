"""Small declared registration corrections; no game coordinates are modified."""
import numpy as np

def shift_top_band(pixels,native_shift):
    height=pixels.shape[0];density=height/240
    y=np.arange(height,dtype=np.float32)
    fade=np.clip((y/density-64)/32,0,1);fade=fade*fade*(3-2*fade)
    source=np.clip(y-native_shift*density*(1-fade),0,height-1)
    low=np.floor(source).astype(int);high=np.minimum(low+1,height-1)
    fraction=(source-low)[:,None,None]
    return pixels[low]*(1-fraction)+pixels[high]*fraction
