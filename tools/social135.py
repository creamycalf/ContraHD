from PIL import Image,ImageDraw,ImageFont,ImageEnhance
from pathlib import Path
import subprocess as sp,json,math,functools
R=Path(__file__).resolve().parents[1]
out=R/'video/social135';out.mkdir(exist_ok=True)
def source(name):
 d=R/f'verification-current/v117-pkg134{name}A-dev'
 return d/'frames',[json.loads(x) for x in (d/'frames.jsonl').read_text().splitlines()]
hd,m=source('film');px,n=source('pixel')
W,H=1600,900
gold='#ffbf58';white='#fff9e9'
@functools.lru_cache(None)
def font(size):return ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc',size)
def txt(d,xy,t,size,col=white,anchor='lm'):
 d.text(xy,t,font=font(size),fill=col,anchor=anchor,stroke_width=1,stroke_fill='#101619')
names='丛林 基地Ⅰ 瀑布 基地Ⅱ 雪原 能源区 机库 异形巢穴'.split()
def shot(i):
 return Image.open(hd/f'{i}.jpg').convert('RGB')
def poster():
 im=shot(130);orig=Image.open(px/'130.png').convert('RGB').resize((W,H),0)
 im.paste(orig.crop((0,0,560,H)));d=ImageDraw.Draw(im,'RGBA');d.line((560,0,560,H),gold,5)
 for y in range(285,H):d.line((0,y,W,y),fill=(2,10,17,min(244,int((y-285)*.43))))
 txt(d,(86,526),'C O N T R A    /    H D      +      8 - B I T',28,gold)
 txt(d,(75,656),'魂斗罗',154);txt(d,(580,666),'八关速通',97,gold)
 txt(d,(87,805),'原版 × 高清版    /    同一条路线，两种画面',40)
 im.save(out/'cover.jpg',quality=97)
 return im
cover=poster()
starts=[next(i for i,v in enumerate(m) if v[1]==k) for k in range(1,9)]+[4460]
def video(short):
 fps=30;path=out/('social.mp4' if short else 'complete.mp4')
 if path.exists():raise ValueError(path)
 cmd=['ffmpeg','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','1600x900','-r','30','-i','-','-stream_loop','-1','-i',str(R/'art/v058-music/stage-1-driven-rock.ogg'),'-stream_loop','-1','-i',str(R/'art/v058-music/stage-7-driven-rock.ogg')]
 cuts=[]
 for stage,(a,b) in enumerate(zip(starts,starts[1:])):
  take=list(range(a,b)) if not short else list(range(a+38,a+146))+list(range(b-108,b-12))
  cuts.append(take)
 length=(78+sum(map(len,cuts))+150)/fps
 switch=(78+sum(map(len,cuts[:4])))/fps
 cmd+=['-filter_complex',f'[1:a]atrim=duration={switch+1},asetpts=PTS-STARTPTS[a];[2:a]atrim=duration={length-switch},asetpts=PTS-STARTPTS[b];[a][b]acrossfade=d=1,afade=t=out:st={length-2}:d=2,volume=0.8[m]','-map','0:v','-map','[m]','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-threads','6','-c:a','aac','-b:a','224k','-movflags','+faststart','-t',str(length),str(path)]
 proc=sp.Popen(cmd,stdin=sp.PIPE)
 def push(im):proc.stdin.write(im.tobytes())
 for j in range(78):
  z=int(j*.45);push(cover.crop((z,z*9//16,W-z,H-z*9//16)).resize((W,H)))
 for k,take in enumerate(cuts):
  print(path.name,k,flush=True)
  for j,i in enumerate(take):
   im=shot(i)
   if j<95:
    p=min(range(max(i-3,0),min(i+3,len(n))),key=lambda l:abs(m[i][0]-n[l][0]))
    if n[p][1]!=m[i][1]:raise ValueError(i)
    w=int(W*(1+math.cos(math.pi*min(1,max(0,(j-23)/71))))/2)
    if w:
     orig=Image.open(px/f'{p}.png').convert('RGB').resize((W,H),0)
     im.paste(orig.crop((0,0,w,H)))
     if w<W:ImageDraw.Draw(im).line((w,0,w,H),gold,4)
   d=ImageDraw.Draw(im,'RGBA')
   d.rounded_rectangle((1165,32,1558,96),12,fill=(3,13,21,220))
   txt(d,(1190,62),f'0{k+1} / 08',25,gold);txt(d,(1324,62),names[k],27)
   if j<104:
    if j<64:txt(d,(49,68),'原版  /  8 BIT',31)
    if j>55:txt(d,(1540,140),'高清版  /  HD',31,gold,'rm')
   if k in [0,1] and 100<=j<min(len(take),276):
    d.rounded_rectangle((226,754,1374,841),13,fill=(6,14,21,226))
    txt(d,(270,795),['剧情模式','闯关模式'][k],37,gold)
    txt(d,(508,795),['打到哪关，就能从哪关重新出发。','三条命出发，耗尽后从第一关重来。'][k],36)
   d.rectangle((0,894,int(W*(k+j/len(take))/8),900),fill=gold)
   push(im)
 for j in range(150):
  im=shot(4462+j).resize((1600,900))
  if j>69:im=ImageEnhance.Brightness(im).enhance(max(.24,1-(j-70)*.035))
  if j>85:
   d=ImageDraw.Draw(im);txt(d,(800,330),'八 关 通 关',83,white,'mm');txt(d,(800,450),'CONTRA HD    /    04 ×    INPUT REPLAY',31,gold,'mm')
   txt(d,(800,585),'个人爱好，非商用  ·  原版归 Konami 所有',27,white,'mm')
  push(im)
 proc.stdin.close();assert proc.wait()==0
video(True);video(False)
