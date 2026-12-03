from pathlib import Path
import sys,subprocess
R=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(R/'build-cache/music-v052/python'));sys.path.insert(1,str(R/'build-cache/music-python'));sys.path.insert(2,str(R/'build-cache/video-python'))
import numpy as np,imageio_ffmpeg
from scipy.io import wavfile
from scipy.signal import butter,sosfiltfilt
SR=44100;FF=imageio_ffmpeg.get_ffmpeg_exe()
def rms(x):return float(np.sqrt(np.mean(x*x)))
def bell(f,q,db):
 a=10**(db/40);w=2*np.pi*f/SR;alpha=np.sin(w)/(2*q);c=np.cos(w)
 b=np.array([1+alpha*a,-2*c,1-alpha*a]);den=np.array([1+alpha/a,-2*c,1-alpha/a])
 return np.r_[b/den[0],den/den[0]][None,:]
def soften(x,rhythm=False):
 sos=np.vstack([butter(2,95 if rhythm else 85,btype='highpass',fs=SR,output='sos'),bell(2900,.9,-1.25),bell(4600,.85,-1.75),butter(2,5100 if rhythm else 5500,fs=SR,output='sos')])
 return sosfiltfilt(sos,x,axis=0)
def read(p):
 sr,x=wavfile.read(p);assert sr==SR
 return x.astype(float)/(32768 if x.dtype==np.int16 else 1)
def write(p,x):
 assert np.isfinite(x).all();wavfile.write(p,SR,x.astype(np.float32))
def master(x,loop=False,at=0):
 x=x*.88/max(.88,float(np.abs(x).max()))
 raw=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','2','-i','pipe:0','-af',
 'highpass=f=35,equalizer=f=250:t=q:w=0.8:g=-1,acompressor=threshold=0.34:ratio=1.5:attack=30:release=90,loudnorm=I=-14:TP=-2:LRA=9','-ar',str(SR),'-f','f32le','-'],input=x.astype('<f4').tobytes())
 y=np.frombuffer(raw,'<f4').reshape(-1,2).copy();assert len(y)==len(x)
 ramp=round(.008*SR);y[at:at+ramp]*=np.linspace(0,1,ramp)[:,None]
 y[-ramp:]*=np.linspace(1,0,ramp)[:,None]
 assert np.isfinite(y).all() and np.max(np.abs(y))<1;return y
def encode(wav,dest):subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(wav),'-c:a','libvorbis' if dest.suffix=='.ogg' else 'libmp3lame','-q:a','6' if dest.suffix=='.ogg' else '1',str(dest)],check=True)
def decode(p):
 raw=subprocess.check_output([FF,'-hide_banner','-loglevel','error','-i',str(p),'-ar',str(SR),'-ac','2','-f','f32le','-'])
 return np.frombuffer(raw,'<f4').reshape(-1,2).copy()
