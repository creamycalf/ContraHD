from music_dsp_v058 import *
import hashlib,json
Q=R/'verification-v058';D=R/'art/v058-music';L=R/'art/v058-listening';L.mkdir(exist_ok=True)
base=json.loads((R/'art/v057-music/manifest.json').read_text(encoding='utf8'))
tracks=json.loads((Q/'stage-mix.json').read_text(encoding='utf8'))['tracks']
for tr in tracks:
 tr['stemsRMS']={**tr['stemsRMS'],'drums':tr['stemsRMS']['drums']*10**(1.2/20)}
cues={t['id']:json.loads((D/(t['id']+'.json')).read_text(encoding='utf8')) for t in json.loads((Q/'cue-score.json').read_text())['tracks']}
assert len(cues)==6
# Menu: native opening fanfare followed by the existing stage-one theme. This
# is an intentional menu arrangement, independent of every gameplay timeline.
fanfare=read(Q/'title-fanfare/master.wav');first=read(Q/'stage-1/master.wav')
menu=np.concatenate([fanfare,first]);menu_at=len(fanfare)+round(tracks[0]['loopStart']*SR)
write(Q/'title.wav',menu);encode(Q/'title.wav',D/'title.ogg')
cues['title']=dict(id='title',file='title.ogg',loop=True,loopStart=menu_at/SR,loopEnd=len(menu)/SR,duration=len(menu)/SR,sampleRate=SR,source='Native title fanfare, followed by the original first-stage theme; menu-only arrangement')
native=decode(Q/'cue-3f-native.wav')[:len(fanfare)]
# Match the original menu fanfare to the game's native audio scale, without
# replacing the APU when original mode is selected during actual gameplay.
write(Q/'title-original.wav',native);encode(Q/'title-original.wav',D/'title-original.ogg')
cues['title-original']=dict(id='title-original',file='title-original.ogg',loop=False,loopStart=0,loopEnd=len(native)/SR,duration=len(native)/SR,sampleRate=SR,source='Unmodified original Japan-ROM title fanfare recording')
rows=[]
for key,tr in cues.items():
 p=D/tr['file'];x=decode(p);at=round(tr['loopStart']*SR)
 row=dict(id=key,duration=len(x)/SR,peak=float(np.abs(x).max()),nonfinite=int((~np.isfinite(x)).sum()),loop=tr['loop'])
 if tr['loop']:row['loopJump']=float(np.abs(x[-1]-x[at]).max())
 row['passed']=row['peak']<1 and not row['nonfinite'] and abs(row['duration']-tr['duration'])<.001 and (not tr['loop'] or row['loopJump']<.02)
 assert row['passed'],row
 tr.update(sha256=hashlib.sha256(p.read_bytes()).hexdigest(),bytes=p.stat().st_size)
 (D/(key+'.json')).write_text(json.dumps(tr,ensure_ascii=False,indent=2),encoding='utf8');rows.append(row)
 names={'title':'初始界面','victory':'过关胜利','final-victory':'最终胜利','failure':'失败提示','ending':'结尾字幕曲','base-boss':'第二四关Boss'}
 if key in names:
  y=x.copy();fade=min(round(.3*SR),len(y)//10);y[-fade:]*=np.linspace(1,0,fade)[:,None]
  write(L/(key+'.wav'),y);encode(L/(key+'.wav'),L/(names[key]+'-新版摇滚-v058.mp3'))
# One compact preview, with a machine-readable cue list for review.
pieces=[];timeline=[];at=0
for key,seconds in [('title',11),('base-boss',14),('victory',4),('failure',6),('ending',16),('final-victory',8)]:
 x=decode(D/cues[key]['file']);x=x[:round(seconds*SR)].copy();fade=min(round(.06*SR),len(x)//10)
 x[:fade]*=np.linspace(0,1,fade)[:,None];x[-fade:]*=np.linspace(1,0,fade)[:,None]
 if pieces:pieces.append(np.zeros((round(.4*SR),2)));at+=.4
 timeline.append(dict(id=key,name=names[key],begin=at,duration=len(x)/SR));pieces.append(x);at+=len(x)/SR
write(L/'special-cues-brief.wav',np.concatenate(pieces));encode(L/'special-cues-brief.wav',L/'特殊场景音乐-串听-v058.mp3')
first_preview=first[:36*SR].copy();first_preview[-round(.3*SR):]*=np.linspace(1,0,round(.3*SR))[:,None]
write(L/'first-stage.wav',first_preview);encode(L/'first-stage.wav',L/'第一关-鼓组再加强-v058.mp3')
manifest={**base,'version':7,'style':'v057 softened guitar tone retained; drums further forward; native title, victory, failure, credits and base Boss cues arranged',
 'tracks':tracks,'cues':cues,'styleApproved':'v057 direction described by user as improved; v058 additional drum and special-cue listening pending'}
(D/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf8')
(L/'listening.json').write_text(json.dumps(dict(timeline=timeline,duration=at),ensure_ascii=False,indent=2),encoding='utf8')
(Q/'audio-check.json').write_text(json.dumps(dict(passed=True,stageTracks=8,cues=rows,gameplayAPUUnmodified=True,listeningApproved=False),ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(dict(passed=True,cues=rows,previewSeconds=at),ensure_ascii=False),flush=True)
