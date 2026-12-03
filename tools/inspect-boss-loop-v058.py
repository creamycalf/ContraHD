exec((__import__('pathlib').Path(__file__).parent/'prepare-cue-score-v058.py').read_text(encoding='utf8').split('for name,code,unit,loop in defs:')[0])
d=json.loads((Q/'cue-5e.json').read_text());a=np.zeros((d['frames'],8),int)
for i,e in enumerate(d['events']):a[e[0]:d['events'][i+1][0] if i+1<len(d['events']) else len(a)]=e[1:]
k=a[:,[0,2,4]].copy();k[a[:,[1,3,5]]==0]=0
scores=[]
for lag in range(240,6601):scores.append((float(np.all(k[60:-lag]==k[60+lag:],axis=1).mean()),lag))
print('best',sorted(scores,reverse=True)[:12])
for lag in [2100,4200,6300]:
 bad=np.flatnonzero(np.any(k[:-lag]!=k[lag:],axis=1));print(lag,len(bad),bad[:40].tolist(),bad[-10:].tolist())
 for f in bad[:12]:print(f,k[f].tolist(),k[f+lag].tolist())
