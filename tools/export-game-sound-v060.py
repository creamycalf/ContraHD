from pathlib import Path
import sys,json,subprocess,hashlib,re
R=Path(__file__).resolve().parents[1];sys.path.insert(0,str(R/'build-cache/video-python'))
from PIL import Image,ImageDraw,ImageFont
import imageio_ffmpeg
V=R/'video/enhanced-v060';W=V/'edit';D=R/'dist/video-enhanced-v060';FF=imageio_ffmpeg.get_ffmpeg_exe()
delivery=json.loads((W/'delivery.json').read_text(encoding='utf8'));T=delivery['results'][1]['seconds']
im=Image.new('RGBA',(1920,1080),(0,0,0,0));draw=ImageDraw.Draw(im)
draw.rectangle((1490,875,1919,1079),fill='#03080d')
draw.multiline_text((1535,905),'PC v060 · 分关实录\n控制器输入回放\n开发版 · 游戏原声',font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',20),fill='#acb8b9',spacing=15)
im.save(W/'game-sound-label.png')
out=D/'从主菜单到第二关-纯游戏原声实录.mp4'
with (W/'game-sound-export.log').open('w',encoding='utf8')as log:
 subprocess.run([FF,'-y','-hide_banner','-i',str(W/'full-picture.mp4'),'-loop','1','-i',str(W/'game-sound-label.png'),'-filter_complex',"[0:v][1:v]overlay=0:0:enable='gte(t,8)'[v];[0:a]volume=0.85,alimiter=limit=0.88:level=false[a]",'-map','[v]','-map','[a]','-t',str(T),'-c:v','libx264','-preset','veryfast','-crf','19','-threads','4','-c:a','aac','-b:a','192k','-ar','48000','-movflags','+faststart',str(out)],stdout=log,stderr=log,check=True)
reader=imageio_ffmpeg.read_frames(str(out));meta=next(reader);reader.close();assert meta['size']==(1920,1080)and abs(meta['fps']-30)<.001 and abs(meta['duration']-T)<.15
check=subprocess.run([FF,'-hide_banner','-i',str(out),'-vf','blackdetect=d=0.35:pix_th=0.05','-af','volumedetect','-f','null','-'],capture_output=True,text=True,encoding='utf8',errors='replace');(W/'game-sound-audit.log').write_text(check.stderr,encoding='utf8')
assert check.returncode==0 and not re.search(r'error while decoding|invalid NAL|non-existing PPS|corrupt decoded frame|black_start:',check.stderr,re.I)
peak=float(re.search(r'max_volume: ([\-\d.]+) dB',check.stderr)[1]);assert peak<0
report=dict(passed=True,file=str(out),seconds=meta['duration'],resolution=meta['size'],fps=meta['fps'],peakDBFS=peak,voice=False,narrationSubtitles=False,source='full-picture.mp4, before voice/subtitle composition; retains game music and effects',entriesRecordedSeparately=True,continuousCampaign=False,sha256=hashlib.sha256(out.read_bytes()).hexdigest())
(W/'game-sound-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8');(D/'纯实录检查.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
delivery['latestFullRecording']=report
(W/'delivery.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf8');(D/'实录说明.json').write_text(json.dumps(delivery,ensure_ascii=False,indent=2),encoding='utf8')
note='2026-11-29 用户最新要求：完整实录不要语音。最新完整片为《从主菜单到第二关-纯游戏原声实录.mp4》，直接采用加旁白之前的游戏混音/画面，去除旁白及对应字幕，修正画面右下角为“开发版·游戏原声”；保留游戏音乐和音效。90秒分享版沿用女声。旧有声完整版保留作历史版本。新片全帧解码、黑帧、峰值与时长检查通过，仍为两关分段录制/输入回放，非连续新建战役通关。其余以下完整原则继续有效。\n\n'
for p in [V/'HANDOFF.md',D/'交接说明.md']:
 s=p.read_text(encoding='utf8');s=s.replace('\n\n','\n\n'+note,1);p.write_text(s,encoding='utf8')
p=R/'HANDOFF.md';p.write_text(p.read_text(encoding='utf8')+'\n\n---\n\n'+(V/'HANDOFF.md').read_text(encoding='utf8'),encoding='utf8')
p=R/'AGENTS.md';p.write_text('2026-11-29 视频最新偏好：完整实录去掉旁白和对应字幕，仅保留游戏音乐/音效；90秒分享版保留温柔女声。新片在dist/video-enhanced-v060/从主菜单到第二关-纯游戏原声实录.mp4。旧版保留；完整原则/来源/检查边界见video/enhanced-v060/HANDOFF.md。\n\n'+p.read_text(encoding='utf8'),encoding='utf8')
(D/'观看说明.txt').write_text('最新版完整实录：从主菜单到第二关-纯游戏原声实录.mp4（无旁白和旁白字幕，仅游戏音乐/音效，约3分46秒）。\n分享版：和AI并肩-画面增强版-90秒.mp4（温柔合成女声）。\n横版1920×1080/30fps；电脑版分关录制、控制器输入回放，非连续新建战役通关。旧有声完整版保留作历史版本。\n',encoding='utf8')
subprocess.run([FF,'-y','-v','error','-ss','30','-i',str(out),'-frames:v','1','-q:v','2',str(W/'game-sound-preview.jpg')],check=True)
print(json.dumps(report,ensure_ascii=True),flush=True)
