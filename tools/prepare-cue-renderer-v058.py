from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/render-music-stage-v056.py').read_text(encoding='utf8')
left=s.index('parser=argparse.ArgumentParser()');right=s.index("G=R/'build-cache/music-v051/Emilyguitar'")
s=s[:left]+'''parser=argparse.ArgumentParser();parser.add_argument('--cue',required=True);args=parser.parse_args()
track=next(t for t in json.loads((R/'verification-v058/cue-score.json').read_text())['tracks'] if t['id']==args.cue)
stage=track['id'];FRAMES=track['frames'];intro=round(track['loopStart']*60)
SECONDS=FRAMES/60;N=FRAMES*SPF;unit=track['subdivisionFrames'];quarter=unit*4;bar=unit*16;half=unit*8
Q=R/f'verification-v058/{stage}';D=R/'art/v058-music';Q.mkdir(parents=True,exist_ok=True);D.mkdir(exist_ok=True)
from music_dsp_v058 import soften
'''+s[right:]
s=s.replace("source=R/f'verification-v048/state-music-{stage}.json'","source=R/track['source']")
left=s.index('def write(path,x):');right=s.index('\ndef rms(x):',left)
s=s[:left]+'''def write(path,x):
 assert np.isfinite(x).all();wavfile.write(path,SR,x.astype(np.float32))
'''+s[right:]
s=s.replace('return captured_amp(x,bright=bright,side=0 if bright else int(drive)%2)','return soften(captured_amp(x,bright=bright,side=0 if bright else int(drive)%2),rhythm=not bright)')
s=s.replace('* .090','* .090') # No inferred harmony or alternate score.
s=s.replace('*.090','*.090*10**(-1.8/20)')
s=s.replace('),.048)', '),.048*10**(-3/20))')
s=s.replace('drums*=.145/max(1e-9,rms(drums[:N]))','drums*=.145*10**(2.5/20)/max(1e-9,rms(drums[:N]))')
s=s.replace("mix=sum(stems.values());mix[intro*SPF:intro*SPF+TAIL]+=mix[N:N+TAIL];mix=mix[:N]", "mix=sum(stems.values())\nif track['loop']:mix[intro*SPF:intro*SPF+TAIL]+=mix[N:N+TAIL]\nmix=mix[:N]")
s=s.replace("dest=D/f'stage-{stage}-driven-rock.ogg'", "dest=D/track['file']")
left=s.index('if stage==1:');right=s.index('shutil.copy2(G/',left)
s=s[:left]+s[right:]
s=s.replace("'v056-native-voice-balance-no-guessed-chords'","'v058-native-special-cue-softened-guitars-prominent-acoustic-drums'")
s=s.replace("(D/f'stage-{stage}.json')", "(D/f'{stage}.json')")
s=s.replace("write(Q/(name+'.wav'),x[:N])","write(Q/(name+'.wav'),x[:N])")
(R/'tools/render-cue-v058.py').write_text(s,encoding='utf8')
