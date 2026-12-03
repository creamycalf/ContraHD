from pathlib import Path
import sys,json,subprocess,statistics,hashlib
R=Path(__file__).resolve().parents[1];sys.path[:0]=[str(R/'build-cache/video-python')]
import imageio_ffmpeg
from PIL import Image,ImageDraw,ImageFont
FF=imageio_ffmpeg.get_ffmpeg_exe();V=R/'video/foliage-study-v061';cached='--cached' in sys.argv;S=V/('cached-source' if cached else 'source');W=V/('cached-edit' if cached else 'edit');D=R/'dist/video-visual-review-v060';W.mkdir(exist_ok=True);D.mkdir(exist_ok=True)
r=json.loads((S/'stage1-recording.json').read_text('utf8'));stats=r['foliageStats'];assert not r['originalMismatch'];assert max(x['fronds']for x in stats)>0
im=Image.new('RGBA',(1920,1080),(0,0,0,0));d=ImageDraw.Draw(im)
d.rectangle((0,0,1920,1080),fill='#07121b')
def t(x,y,s,n=26,c='#b9c6cb'):d.text((x,y),s,font=ImageFont.truetype('C:/Windows/Fonts/msyh.ttc',n),fill=c)
t(32,25,'树梢局部摆动试样 · v060 场景 / v061 独立效果预览',34,'#e5c99a')
t(32,90,'当前画面',27);t(992,90,'局部独立叶片 · 树干和地图保持固定',27)
t(32,725,'同一位置放大观察',24);t(32,1040,'相同游戏帧 · 原生输入运行 · 试样尚未并入正式游戏',23)
im.save(W/'overlay.png');out=D/('树梢摆动-局部试样-8秒-缓存版.mp4' if cached else '树梢摆动-局部试样-8秒.mp4')
filt=('[0:v]split[a][az];[1:v]split[b][bz];[a]scale=624:585[a0];[b]scale=624:585[b0];'
 '[az]crop=640:152:64:290,scale=896:213[za];[bz]crop=640:152:64:290,scale=896:213[zb];'
 '[2:v][a0]overlay=168:132[c];[c][b0]overlay=1128:132[e];[e][za]overlay=32:786[f];[f][zb]overlay=992:786,format=yuv420p[v]')
with (W/'compose.log').open('w') as log:subprocess.run([FF,'-y','-i',str(S/'stage1-original.mp4'),'-i',str(S/'stage1-hd.mp4'),'-loop','1','-i',str(W/'overlay.png'),'-filter_complex',filt,'-map','[v]','-t','8','-an','-c:v','libx264','-preset','veryfast','-crf','18','-threads','2','-movflags','+faststart',str(out)],stdout=log,stderr=log,check=True)
subprocess.run([FF,'-y','-v','error','-ss','2','-i',str(out),'-frames:v','1',str(W/'preview.jpg')],check=True)
summary=dict(previewOnly=True,notMergedIntoGame=True,nativeWrites=False,sourceUVDisplacement=0,nativeStatePairChecks=r['pairedChecks'],paintReadOnlyChecks=r['paintChecks'],maxFronds=max(x['fronds']for x in stats),maxLeaflets=max(x['leaflets']for x in stats),medianPaintMs=statistics.median(x.get('ms',0)for x in stats),p95PaintMs=sorted(x.get('ms',0)for x in stats)[int(len(stats)*.95)],scope='additional anchored frond geometry on stage1 canopy; does not animate every original painted leaf; no background repaint or UV warp',output=str(out),sha256=hashlib.sha256(out.read_bytes()).hexdigest())
(W/'summary.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf8');print(json.dumps(summary),flush=True)
