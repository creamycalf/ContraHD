"""Expand the accepted v052/v054 recipes into a concrete per-stage renderer.

Old audition tools stay unchanged. The generated renderer is an ordinary,
inspectable Python file; no template evaluation occurs in the game runtime.
"""
from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'tools/render-music-preview-v052.py').read_text(encoding='utf8')
def swap(a,b):
 global s
 assert a in s,a[:90]
 s=s.replace(a,b)
swap('import functools,hashlib,json,re,shutil,subprocess,sys,wave','import argparse,functools,hashlib,json,re,shutil,subprocess,sys,wave')
swap('SR=44100;SPF=735;SECONDS=36;FRAMES=SECONDS*60;N=SR*SECONDS;TAIL=SR',"""SR=44100;SPF=735;TAIL=SR
parser=argparse.ArgumentParser();parser.add_argument('--stage',type=int,required=True);args=parser.parse_args();stage=args.stage
assert 1<=stage<=8
previous=json.loads((R/'art/v050-music/manifest.json').read_text(encoding='utf8'))
track=previous['tracks'][stage-1];FRAMES=round(track['loopEnd']*60);intro=round(track['loopStart']*60)
SECONDS=FRAMES/60;N=FRAMES*SPF;unit=track['subdivisionFrames'];quarter=unit*4;bar=unit*16;half=unit*8""")
swap("Q=R/'verification-v052-music';D=R/'art/v052-music-preview';Q.mkdir(exist_ok=True);D.mkdir(exist_ok=True)","Q=R/f'verification-v055/stage-{stage}';D=R/'art/v055-music';Q.mkdir(parents=True,exist_ok=True);D.mkdir(exist_ok=True)")
swap("source=R/'verification-v048/state-music-1.json'","source=R/f'verification-v048/state-music-{stage}.json'")
swap('quarter=24;bar=96;intro=round(4.983333333333333*60)','assert FRAMES>intro and FRAMES-intro==track[\'cycleFrames\']')
left=s.index('for side,pan in [(0,-.88),(1,.88)]:');right=s.index('# Bass retains',left)
rhythm=s[left:right].replace('range(start,stop,6)','range(start,stop,unit)').replace('//6','//unit').replace('//96','//bar').replace('//48)*48','//half)*half').replace('anchor+48','anchor+half')
s=s[:left]+rhythm+s[right:]
accepted=(R/'tools/render-music-preview-v054.py').read_text(encoding='utf8')
drum=accepted[accepted.index('@functools.lru_cache(maxsize=90)'):accepted.index('stems={}')]
drum=drum.replace('p=B/path;used.add(path)','p=B/path;used.add(str(p.relative_to(R)))')
drum=drum.replace('if not 0<=f<2160:return','f=int(round(f))\n if not 0<=f<FRAMES:return')
drum=drum.replace('intro=299\n','').replace('(intro,2160)','(intro,FRAMES)').replace('range(start,stop,96)','range(start,stop,16*unit)')
drum=drum.replace('base+step','base+step*unit/6').replace('base+66','base+11*unit').replace('base+60','base+10*unit')
drum=drum.replace("hit(kind,step,.85,p,duration=.48)","hit(kind,step*unit/6,.85,p,duration=.48)")
drum=drum.replace('drums=drums[:N]\nbuild=np.ones(N)','build=np.ones(N+TAIL)').replace('range(intro,2160,96)','range(intro,FRAMES,16*unit)').replace('(base+96)*SPF','(base+16*unit)*SPF')
drum=drum.replace('drums=level(drums,.145)','drums*=.145/max(1e-9,rms(drums[:N]))').replace("write(Q/'drums.wav',drums)","write(Q/'drums.wav',drums[:N])")
drum=drum.replace('pan(x[:end-pos],p)','stereo(x[:end-pos],p)')
drum="provenance=json.loads((B.parent/'drum-provenance.json').read_text());mapping=provenance['mapping'];events=[];counter={};scheduled=set()\n"+drum
drum+='''
# The accepted v054 mix creates a short pocket for each kick in the rhythm pair.
for name in ['rhythm-0','rhythm-1']:
 duck=np.ones(N+TAIL)
 for event in events:
  if event['kind']!='kick':continue
  lo=event['frame']*SPF;n=min(round(.055*SR),len(duck)-lo)
  duck[lo:lo+n]=np.minimum(duck[lo:lo+n],1-.085*np.exp(-np.arange(n)/(SR*.017)))
 stems[name]*=duck[:,None]*1.045
stems['drums']=drums;stats['drumHits']=counter
'''
left=s.index('# Multi-take recorded acoustic drums');right=s.index('# Small cross-channel lead reflections',left)
s=s[:left]+drum+'\n'+s[right:]
swap('mix=sum(stems.values())[:N]',"mix=sum(stems.values());mix[intro*SPF:intro*SPF+TAIL]+=mix[N:N+TAIL];mix=mix[:N]")
swap('highpass=f=35,equalizer=f=250:t=q:w=0.8:g=-1.5,acompressor=threshold=0.30:ratio=1.8:attack=25:release=100,loudnorm=I=-14:TP=-2:LRA=9','highpass=f=35,equalizer=f=250:t=q:w=0.8:g=-1,acompressor=threshold=0.34:ratio=1.5:attack=30:release=90,loudnorm=I=-14:TP=-2:LRA=9')
left=s.index('# This is a standalone audition:');right=s.index('shutil.copy2(G/',left)
s=s[:left]+'''# Keep native loop points and wrap recorded releases into their next iteration.
# A brief de-click ramp prevents a PCM edge at the loop; no whole-track fade.
ramp=round(.008*SR);at=intro*SPF
master[at:at+ramp]*=np.linspace(0,1,ramp)[:,None];master[-ramp:]*=np.linspace(1,0,ramp)[:,None]
dest=D/f'stage-{stage}-driven-rock.ogg';wav=Q/'master.wav';write(wav,master)
subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(wav),'-c:a','libvorbis','-q:a','6',str(dest)],check=True)
if stage==1:
 subprocess.run([FF,'-y','-hide_banner','-loglevel','error','-i',str(wav),'-t','36','-af','afade=t=out:st=35.6:d=0.4','-c:a','libmp3lame','-q:a','1',str(D/'第一关-正式摇滚版试听-v055.mp3')],check=True)
''' +s[right:]
left=s.index('report=dict(version=');s=s[:left]+'''
base={k:v for k,v in track.items() if k not in ['instrumentPrograms','noteAttacks','peakBeforeMaster']}
report={**base,'file':dest.name,'sha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'bytes':dest.stat().st_size,'arrangement':'v054-style-guitar-recorded-drums-v055','stemsRMS':{name:rms(x[:N]) for name,x in stems.items()},'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'stats':stats,'referenceRecordingsUsed':False,'peak':float(np.abs(master).max()),'nonfinite':int((~np.isfinite(master)).sum())}
(D/f'stage-{stage}.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
(Q/'melody-events.json').write_text(json.dumps(new_pitches,indent=2),encoding='utf8')
(Q/'drum-events.json').write_text(json.dumps(events,indent=2),encoding='utf8')
(Q/'used-samples.json').write_text(json.dumps([dict(file=p,sha256=hashlib.sha256((R/p).read_bytes()).hexdigest()) for p in sorted(used)],indent=2),encoding='utf8')
print(json.dumps(dict(stage=stage,duration=SECONDS,peak=report['peak'],bytes=report['bytes'])),flush=True)
'''
s=s.replace('"""First-stage audition: GuitarML captured amp, cab IR, and revised rock groove.','"""Full-stage v054-style recorded guitar/amp/drums arrangement.')
(R/'tools/render-music-stage-v055.py').write_text(s,encoding='utf8')
compile(s,'render-music-stage-v055.py','exec')
print('Prepared concrete renderer for eight native stage scores.')
