from pathlib import Path
import sys,json,subprocess,re,hashlib
R=Path(__file__).resolve().parents[1];sys.path[:0]=[str(R/'build-cache/video-python')]
import imageio_ffmpeg
from PIL import Image,ImageDraw,ImageFont
FF=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/visual-review-v060';W=V/'edit';D=R/'dist/video-visual-review-v060'
delivery=json.loads((W/'delivery.json').read_text('utf8'));rows=[]
for spec,T in zip(delivery['outputs'],[90,delivery['fullSeconds']]):
 p=Path(spec['file']);reader=imageio_ffmpeg.read_frames(str(p));meta=next(reader);reader.close()
 assert meta['size']==(1920,1080) and abs(meta['fps']-30)<.001 and abs(meta['duration']-T)<.15
 result=subprocess.run([FF,'-hide_banner','-threads','3','-i',str(p),'-vf','blackdetect=d=0.35:pix_th=.05','-af','volumedetect','-f','null','-'],capture_output=True,text=True,encoding='utf8',errors='replace');(W/(p.stem+'-audit.log')).write_text(result.stderr,encoding='utf8');assert result.returncode==0
 assert not re.search(r'error while decoding|invalid NAL|non-existing PPS|corrupt decoded frame',result.stderr,re.I)
 black=re.findall(r'black_start:([\d.]+) black_end:([\d.]+) black_duration:([\d.]+)',result.stderr);assert not black,black
 peak=float(re.search(r'max_volume: ([\-\d.]+) dB',result.stderr)[1]);assert peak<0
 rows.append(dict(file=str(p),seconds=meta['duration'],resolution=meta['size'],fps=meta['fps'],fullDecode=True,longBlackFrames=black,peakDBFS=peak,sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
 print('Decoded',p.name,flush=True)
def sheet(path,times,name):
 tiles=[]
 for i,t in enumerate(times):
  p=W/f'{name}-{i}.jpg';subprocess.run([FF,'-y','-v','error','-ss',str(t),'-i',str(path),'-frames:v','1','-q:v','2',str(p)],check=True);im=Image.open(p).convert('RGB');im.thumbnail((640,360));tiles.append(im)
 out=Image.new('RGB',(1920,((len(times)+2)//3)*386),'#0c1119');draw=ImageDraw.Draw(out)
 for i,(im,t)in enumerate(zip(tiles,times)):
  x=i%3*640;y=i//3*386;out.paste(im,(x,y));draw.text((x+10,y+360),f'{int(t//60):02}:{t%60:04.1f}',fill='white',font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',16))
 out.save(W/(name+'.jpg'),quality=94)
sheet(delivery['outputs'][0]['file'],[2,15,25,36,46,53,59,64,69,75,81,87],'share-contact')
sheet(delivery['outputs'][1]['file'],[c['start']+min(10,(c['end']-c['start'])*.4)for c in delivery['chapters']],'eight-contact')
recording=json.loads((V/'source/recording.json').read_text('utf8'));assert recording['completed'] and len(recording['stages'])==8
assert all(x['initialLives']==3 and x['originalMismatch']==0 and x['paintChecks']>0 for x in recording['stages'])
report=dict(passed=True,files=rows,synchronizedChecks=sum(x['pairedChecks']for x in recording['stages']),paintReadOnlyChecks=sum(x['paintChecks']for x in recording['stages']),allEightStagesRecorded=True,fullEightStageClear=False,continuousCampaign=False,stage1And2Cleared=True,stages3to8='partial runs ending in actual three-life exhaustion',voiceOnShareOnly=True)
(W/'audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');(D/'视频检查.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(report,ensure_ascii=True),flush=True)
