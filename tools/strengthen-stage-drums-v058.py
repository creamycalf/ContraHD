from music_dsp_v058 import *
import hashlib,json,shutil
Q=R/'verification-v058';D=R/'art/v058-music';D.mkdir(exist_ok=True)
old=json.loads((R/'art/v057-music/manifest.json').read_text(encoding='utf8'));tracks=[]
for tr in old['tracks']:
 stage=tr['stage'];src=R/f'verification-v057/stage-{stage}';q=Q/f'stage-{stage}';q.mkdir(exist_ok=True)
 stems={k:read(src/(k+'.wav')) for k in ['lead','harmony','rhythm-0','rhythm-1','bass','drums']}
 premix=read(src/'mix-before-master.wav');summed=sum(stems.values());at=round(tr['loopStart']*SR)
 indices=np.r_[np.arange(0,at,31),np.arange(at+SR,len(premix),31)]
 gain=float(np.sum(premix[indices]*summed[indices])/np.sum(summed[indices]**2))
 error=rms(premix[indices]/gain-summed[indices])/rms(summed[indices]);assert error<.002
 mix=premix/gain+stems['drums']*(10**(1.2/20)-1)
 y=master(mix,loop=True,at=at);write(q/'master.wav',y);encode(q/'master.wav',D/tr['file'])
 x=decode(D/tr['file']);row=dict(stage=stage,peak=float(np.abs(x).max()),loopJump=float(np.abs(x[-1]-x[at]).max()),nonfinite=int((~np.isfinite(x)).sum()),duration=len(x)/SR,drumsAdditionalDB=1.2,preMasterReconstructionError=error)
 row['passed']=row['peak']<1 and row['loopJump']<.02 and not row['nonfinite'] and len(x)==len(premix);assert row['passed']
 new={**tr,'sha256':hashlib.sha256((D/tr['file']).read_bytes()).hexdigest(),'bytes':(D/tr['file']).stat().st_size,'arrangement':'v058-accepted-v057-guitars-unchanged-drum-stem-plus-1.2dB','drumCheck058':row}
 (D/f'stage-{stage}.json').write_text(json.dumps(new,ensure_ascii=False,indent=2),encoding='utf8');tracks.append(new);print(json.dumps(row),flush=True)
for p in (R/'art/v057-music').iterdir():
 if p.is_file() and p.suffix not in ['.ogg','.mp3'] and p.name!='manifest.json' and not p.name.startswith('stage-'):shutil.copy2(p,D/p.name)
(Q/'stage-mix.json').write_text(json.dumps(dict(passed=True,tracks=tracks,guitarStemsUnchanged=True),ensure_ascii=False,indent=2),encoding='utf8')
