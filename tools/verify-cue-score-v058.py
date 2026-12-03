from music_dsp_v058 import *
import hashlib,json
from scipy.signal import correlate
Q=R/'verification-v058';D=R/'art/v058-music';rows=[]
def estimate(x,expected):
 x=x-x.mean();w=np.hanning(len(x));x=x*w;c=correlate(x,x,mode='full',method='fft')[len(x)-1:]
 c/=np.maximum(correlate(w,w,mode='full',method='fft')[len(w)-1:],1e-10)
 lo=max(2,round(SR/expected/1.12));hi=min(len(c)-1,round(SR/expected*1.12));lag=lo+int(np.argmax(c[lo:hi]))
 frac=.5*(c[lag-1]-c[lag+1])/(c[lag-1]-2*c[lag]+c[lag+1]);return SR/(lag+frac)
for tr in json.loads((Q/'cue-score.json').read_text())['tracks']:
 src=R/tr['source'];assert hashlib.sha256(src.read_bytes()).hexdigest()==tr['sourceSHA256']
 d=json.loads(src.read_text());a=np.zeros((d['frames'],8),int)
 for i,e in enumerate(d['events']):a[e[0]:d['events'][i+1][0] if i+1<len(d['events']) else len(a)]=e[1:]
 events=json.loads((Q/tr['id']/'melody-events.json').read_text());gates=[];measures=[]
 for ch,name in [(0,'lead'),(1,'harmony')]:
  coverage=np.zeros(tr['frames'],bool)
  for ev in events:
   if ev['channel']==ch:coverage[ev['beginFrame']:ev['endFrame']]=True
  wanted=(a[:tr['frames'],ch*2]>7)&(a[:tr['frames'],ch*2+1]>0)
  gates.append(dict(channel=ch,missing=int(np.sum(wanted&~coverage)),extra=int(np.sum(coverage&~wanted))))
  dry=read(Q/tr['id']/f'square-{ch+1}-dry.wav').mean(axis=1);wet=read(Q/tr['id']/(name+'.wav')).mean(axis=1)
  for ev in [e for e in events if e['channel']==ch and e['endFrame']-e['beginFrame']>=9][:35]:
   beg=ev['beginFrame']+2;end=min(ev['endFrame']-1,beg+9);hz=1789773/(16*(a[beg:end,ch*2]+1))
   if 1200*np.log2(hz.max()/hz.min())>3:continue
   expected=float(np.median(hz));lo=beg*735;hi=end*735
   measures.append(dict(channel=ch,beginFrame=beg,expectedHz=expected,dryCents=float(1200*np.log2(estimate(dry[lo:hi],expected)/expected)),wetCents=float(1200*np.log2(estimate(wet[lo:hi],expected)/expected))))
 row=dict(id=tr['id'],gates=gates,measurements=measures,medianDryCents=float(np.median([abs(m['dryCents']) for m in measures])) if measures else None,medianWetCents=float(np.median([abs(m['wetCents']) for m in measures])) if measures else None)
 row['passed']=all(not g['missing'] and not g['extra'] for g in gates) and bool(measures) and row['medianDryCents']<15 and row['medianWetCents']<20
 rows.append(row);print(json.dumps({k:v for k,v in row.items() if k not in ['measurements','gates']}),flush=True)
report=dict(passed=all(r['passed'] for r in rows),rows=rows,listeningApproved=False)
(Q/'cue-pitch-check.json').write_text(json.dumps(report,indent=2),encoding='utf8');assert report['passed']
