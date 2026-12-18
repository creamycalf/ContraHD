from trailer137 import *
SR=48000
def samples(s):return round(s*SR)
mix=np.zeros((samples(59.2),2))
def add(t,data,fade=.008):
 start=samples(t)
 data=data[:len(mix)-start].copy()
 m=min(samples(fade),len(data)//2)
 if m:
  g=np.linspace(0,1,m)[:,None]
  data[:m]*=g;data[-m:]*=g[::-1]
 mix[start:start+len(data)]+=data
def track(name):
 path=R/'art/v058-music'/(name+'.ogg')
 data=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(path),'-ar','48000','-ac','2','-f','f32le','-']),np.float32).reshape(-1,2)
 return data*(.142/np.std(data))
def clip(a,k,p=0):
 i=idx(a,0,p)
 return sound[p][offset[p][i]:offset[p][i+k]]
rock=track('stage-1-driven-rock')
# Leave room for the original APU and let the remaster take over on the downbeat.
add(0,clip(104,96,1)*1.36,.03)
add(3.2,rock[samples(.18):samples(20.18)],.025)
add(23.2,clip(3532,36,1)*1.25,.02)
add(24.4,rock[samples(21.38):samples(48.98)],.08)
add(55.2,track('victory'),.03)
t=0
for m,b,a in shots:
 if m in ('palms','river','cascade'):continue
 if a and m!='escape':
  skip={'bridge':96,'snow':29,'music':36}.get(m,0)
  seq=clip(a,b*12)[skip*1600:]
  add(t+skip/30,seq*.83,.014)
 t+=.4*b
rng=np.random.default_rng(136)
def noise(t,span,rate):
 x=np.arange(samples(span))/SR
 return x,np.interp(x,np.linspace(0,span,int(span*rate)),rng.normal(0,1,int(span*rate)))
def boom(t,vol):
 x,n=noise(t,1.35,3600)
 lo=np.sin(2*np.pi*(43*x+6*(1-np.exp(-19*x))))*np.exp(-4.1*x)
 a=(lo+.42*n*np.exp(-7*x))*vol
 add(t,np.stack((a,a),axis=1),.002)
def sweep(t,length=.37):
 x,n=noise(t,length,5500);u=x/length
 a=.103*n*u**3*np.sin(np.pi*u)*3
 add(t-length,np.stack((a*(1-u),a*u),axis=1))
for t in [3.2,6.4,11.2,19.2,24.4,32,42.4,49.6,51.3,55.2]:
 boom(t,.38 if t in (3.2,11.2,49.6,55.2) else .22)
for t in [3.2,8,11.2,14.4,16,21.6,24.4,28.8,32,35.2,38.4,40.8,46.4,49.6,55.2]:sweep(t)
x,n=noise(52,3.28,1150)
rotor=(.13*n+.11*np.sin(2*np.pi*x*53))*(.6+.4*np.cos(2*np.pi*(16*x+1.3*x*x)))**2
add(52,np.stack((rotor,np.roll(rotor,340)),axis=1),.35)
add(51.9,track('ending')[:samples(3.4)]*.42,.25)
mix[-samples(.28):]*=np.linspace(1,0,samples(.28))[:,None]
# Repeat whole phrases so the original comparison cues stay on beat.
def ambience(start,length):
 section=rock[samples(start):samples(start+length)].copy()
 x,n=noise(0,length,9800)
 bed=.031*n*(.8+.2*np.sin(x*4))
 section=section*.83+np.stack((bed,np.roll(bed,542)),axis=1)
 fade=np.linspace(0,1,samples(.025))[:,None]
 section[:len(fade)]*=fade
 section[-len(fade):]*=fade[::-1]
 return section
intro=mix[:samples(17.6)]
if not short_intro:intro=np.concatenate([intro[:samples(8)],ambience(4.98,6.4),intro[samples(8):]])
mix=np.concatenate([intro,ambience(11.38,3.2),mix[samples(17.6):]])
assert len(mix)==sum(b*12*1600 for _,b,_ in shots)
audio=(.89*np.tanh(mix*1.34)).astype('float32')
print('peak',abs(audio).max(),'rms',np.std(audio))
sp.run(['ffmpeg','-v','error','-n','-i',str(OUT/'master.mp4'),'-f','f32le','-ar','48000','-ac','2','-i','-','-c:v','copy','-c:a','aac','-b:a','256k','-movflags','+faststart',str(OUT/'ContraHD-1080p.mp4')],input=audio.tobytes(),check=True)
