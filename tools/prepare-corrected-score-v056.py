from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/render-music-stage-v055.py').read_text(encoding='utf8')
s=s.replace("Q=R/f'verification-v055/stage-{stage}';D=R/'art/v055-music'","Q=R/f'verification-v056/stage-{stage}';D=R/'art/v056-music'")
s=s.replace('assert 1<=stage<=8','assert 2<=stage<=8')
s=s.replace("assert len(samples)>=16","assert len(samples)>=16\ntuning=json.loads((R/'verification-v056/sample-tuning.json').read_text())")
s=s.replace('x=load(samples[key][rr%len(samples[key])]);ratio=2**((pitch-key)/12)',"sample_path=samples[key][rr%len(samples[key])];x=load(sample_path);ratio=2**((pitch-key)/12-tuning[sample_path.name]['cents']/1200)")
s=s.replace('release=round(.026*SR)','release=round(.008*SR)')
s=s.replace("return level(stereo(amp(dry,10,True),pan),target)","write(Q/f'square-{ch+1}-dry.wav',stereo(dry,0)[:N]*.5/max(.5,float(np.abs(dry).max())))\n return level(stereo(amp(dry,10,True),pan),target)")
s=s.replace("stems['lead']=original_guitar(0,-.05,.078,0)\nstems['harmony']=original_guitar(1,.22,.023,2)","""# Respect original relative voice energy rather than labelling channel 2 a
# permanently quiet harmony. NES scores exchange melody between both channels.
voice_energy=np.sqrt(np.mean(np.where(a[:FRAMES,[0,2]]>7,a[:FRAMES,[1,3]],0).astype(float)**2,axis=0))
voice_targets=voice_energy/np.linalg.norm(voice_energy)*.090
stats['nativeVoiceRMS']=voice_energy.tolist();stats['voiceTargets']=voice_targets.tolist()
stems['lead']=original_guitar(0,-.10,float(voice_targets[0]),0)
stems['harmony']=original_guitar(1,.10,float(voice_targets[1]),2)""")
left=s.index('# Two independently selected recorded takes;');right=s.index('# Bass retains',left)
s=s[:left]+'''# Rhythmic guitars now double actual native bass pitches, including its cents.
# No inferred chord root, added fifth, or guessed major/minor harmony.
for side,pan in [(0,-.82),(1,.82)]:
 dry=np.zeros(N+TAIL);attacks=0;f=0
 while f<FRAMES:
  p,v=a[f,4:6]
  if p<=7 or not v:f+=1;continue
  begin=f;native=69+12*np.log2(1789773/(32*(p+1))/440);key=round(native);f+=1
  while f<FRAMES and a[f,4]>7 and a[f,5]>0 and round(69+12*np.log2(1789773/(32*(a[f,4]+1))/440))==key:f+=1
  body=min((f-begin)*SPF,round(.14*SR));n=body+round(.005*SR)
  native_path=69+12*np.log2(1789773/(32*(a[begin:f,4]+1))/440)
  shift=12*np.floor((51-float(np.median(native_path)))/12)
  pitch=np.interp(np.arange(n)/SPF,np.arange(f-begin),native_path)+shift
  x=guitar(pitch,n,attacks+side,True)+.18*guitar(pitch+12,n,attacks+side+1,True)
  x[-round(.005*SR):]*=np.linspace(1,0,round(.005*SR))
  lo=begin*SPF+round(side*.003*SR);end=min(len(dry),lo+n);dry[lo:end]+=x[:end-lo];attacks+=1
 stems['rhythm-'+str(side)]=level(stereo(amp(dry,14+side),pan),.048)
 stats['rhythm-'+str(side)]=dict(attacks=attacks,pitchSource='native bass unison and octave only; no added fifth or inferred chord')

'''+s[right:]
# Disable the unrelated fixed-time lead echo so fast native notes stay legible.
s=s.replace("for name in ['lead']:\n dry=stems[name].copy();delay=round(.148*SR);stems[name][delay:]+=dry[:-delay,::-1]*.075", "# Two native melodic voices remain dry and centred for pitch clarity.")
s=s.replace("'v054-style-guitar-recorded-drums-v055'","'v056-native-voice-balance-no-guessed-chords'")
s=s.replace("report={**track,", "base={k:v for k,v in track.items() if k not in ['instrumentPrograms','noteAttacks','peakBeforeMaster']}\nreport={**base,")
(R/'tools/render-music-stage-v056.py').write_text(s,encoding='utf8');compile(s,'render-music-stage-v056.py','exec')
print('Prepared corrected seven-stage recipe. Stage 1 is explicitly excluded.')
