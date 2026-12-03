"""Offline PyTorch-format LSTM inference for GuitarML Chameleon's Red model.

The upstream processor adds the input to the network output. We retain that
residual and its 44.1 kHz operating rate. Weights stay unmodified in build-cache.
"""
from pathlib import Path
import json,time
import numpy as np
from numba import njit
from scipy.io import wavfile
from scipy.signal import fftconvolve,butter,sosfilt

R=Path(__file__).resolve().parents[1];SR=44100
weights=json.loads((R/'build-cache/music-v052/Chameleon/models/red.json').read_text())['state_dict']
WI=np.asarray(weights['rec.weight_ih_l0'],np.float64).reshape(-1)
WH=np.asarray(weights['rec.weight_hh_l0'],np.float64)
BIAS=np.asarray(weights['rec.bias_ih_l0'])+np.asarray(weights['rec.bias_hh_l0'])
WO=np.asarray(weights['lin.weight'],np.float64).reshape(-1)
BO=float(weights['lin.bias'][0]);H=len(WO)
assert H==32 and WH.shape==(4*H,H) and WI.shape==(4*H,)

@njit(cache=True,fastmath=True)
def network(x,wi,wh,bias,wo,bo):
 h=np.zeros(len(wo));c=np.zeros(len(wo));g=np.zeros(len(wi));y=np.zeros(len(x));size=len(wo)
 for s in range(len(x)):
  for row in range(len(wi)):
   value=bias[row]+wi[row]*x[s]
   for col in range(size):value+=wh[row,col]*h[col]
   g[row]=value
  for j in range(size):
   i=1/(1+np.exp(-g[j]));f=1/(1+np.exp(-g[size+j]));z=np.tanh(g[2*size+j]);o=1/(1+np.exp(-g[3*size+j]))
   c[j]=f*c[j]+i*z;h[j]=o*np.tanh(c[j])
  value=bo+x[s]
  for j in range(size):value+=wo[j]*h[j]
  y[s]=value
 return y

def reference(x):
 """Independent straightforward implementation used for a short parity check."""
 h=np.zeros(H);c=np.zeros(H);y=[]
 for value in x:
  g=WI*value+WH@h+BIAS
  i=1/(1+np.exp(-g[:H]));f=1/(1+np.exp(-g[H:2*H]));z=np.tanh(g[2*H:3*H]);o=1/(1+np.exp(-g[3*H:]))
  c=f*c+i*z;h=o*np.tanh(c);y.append(WO@h+BO+value)
 return np.array(y)

def cabinet(name):
 sr,x=wavfile.read(R/'build-cache/music-v052/0xFX/resources/ir/bundled'/name)
 assert sr==SR
 if x.dtype.kind in 'iu':x=x.astype(float)/2**(np.iinfo(x.dtype).bits-1)
 if x.ndim>1:x=x.mean(axis=1)
 assert np.isfinite(x).all() and np.max(np.abs(x))>0
 return x.astype(float)

def process(x,bright=False,side=0):
 start=time.perf_counter()
 x=sosfilt(butter(2,70,btype='highpass',fs=SR,output='sos'),x)
 x=x*(.055 if bright else .047)/max(1e-8,np.sqrt(np.mean(x*x)))
 # Let the recurrent state settle on silence before the first musical attack.
 padding=8192;y=network(np.r_[np.zeros(padding),x],WI,WH,BIAS,WO,BO)[padding:]
 ir=cabinet('4x12_slant.wav' if side else '4x12_straight.wav')
 y=fftconvolve(y,ir)[:len(x)]
 y=sosfilt(butter(2,80,btype='highpass',fs=SR,output='sos'),y)
 y=sosfilt(butter(2,7500 if bright else 6800,fs=SR,output='sos'),y)
 # Suppress the static learned noise floor between musical phrases.
 envelope=np.sqrt(np.maximum(0,np.convolve(x*x,np.ones(441)/441,mode='same')))
 y*=np.minimum(1,envelope/.003)
 assert np.isfinite(y).all()
 print(f'Neural amp {len(x)/SR:.1f}s rendered in {time.perf_counter()-start:.1f}s',flush=True)
 return y

if __name__=='__main__':
 rng=np.random.default_rng(52);x=rng.normal(0,.05,512)
 fast=network(x,WI,WH,BIAS,WO,BO);slow=reference(x)
 error=float(np.max(np.abs(fast-slow)));assert error<1e-9,error
 print(json.dumps(dict(modelHiddenSize=H,maxAbsoluteError=error,passed=True)))
