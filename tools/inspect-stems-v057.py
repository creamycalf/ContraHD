exec((__import__('pathlib').Path(__file__).parent/'remix-music-v057.py').read_text(encoding='utf8').split('rows=[];snips=[]')[0])
for stage in range(1,9):
 src=R/f'verification-v0{55 if stage==1 else 56}/stage-{stage}'
 stems={name:load(src/(name+'.wav')) for name in names}
 total=sum(stems.values());mix=load(src/'mix-before-master.wav');at=round(old['tracks'][stage-1]['loopStart']*SR)
 idx=np.r_[np.arange(0,at,31),np.arange(at+SR,len(mix),31)]
 gain=float(np.sum(total[idx]*mix[idx])/np.sum(total[idx]**2));err=rms(mix[idx]/gain-total[idx])/rms(total[idx])
 print(json.dumps(dict(stage=stage,gain=gain,err=err,peaks={k:float(np.max(np.abs(v))) for k,v in stems.items()},saturated={k:int(np.sum(np.abs(v)>.999)) for k,v in stems.items()})),flush=True)
