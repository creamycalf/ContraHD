"""Edit original two-pass game recordings into a beat-cut 1080p launch trailer."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance,ImageOps
import numpy as np, subprocess as sp, math,sys,functools,json,bisect
R=Path(__file__).resolve().parents[1]
V=R/'verification-current'
short_intro='--v138' in sys.argv
OUT=R/('video/trailer138' if short_intro else 'video/trailer137-final');OUT.mkdir(exist_ok=True)
W,H=1920,1080
gold='#ffd77e';white='#fff5df';red='#ef3921'
def folder(s):return V/f'v117-{s}-dev'
def rows(d):return [json.loads(l) for l in (d/'frames.jsonl').read_text().splitlines()]
ref=rows(folder('pkg134filmA'))
dirs=[folder('pkg134'+x+'136') for x in ('film','pixel')]
dirs[0]=folder("pkg134film137")
meta=list(map(rows,dirs))
times=[[x[1] for x in m] for m in meta]
sound=[np.fromfile(d/'pcm.f32',np.float32).reshape(-1,2) for d in dirs]
offset=[np.cumsum([0]+[x[0]//2 for x in m]) for m in meta]
def idx(a,j,p=0):
 t=ref[a][0]+2*j
 i=bisect.bisect_left(times[p],t)
 assert i<len(times[p]) and abs(times[p][i]-t)<=3,(a,j,p,t)
 return i
def frame(a,j,p=0):
 i=idx(a,j,p);im=Image.open(dirs[p]/'frames'/(str(i)+('.png' if p else '.jpg'))).convert('RGB')
 if im.size!=(W,H):im=im.resize((W,H),0 if p else 1)
 return im
def zoom(im,k=1,x=.5,y=.5,size=(W,H)):
 w,h=im.size;u=w/k;v=h/k
 l=min(w-u,max(0,w*x-u/2));t=min(h-v,max(0,h*y-v/2))
 return im.resize(size,Image.Resampling.BILINEAR,box=(l,t,min(w,l+u),min(h,t+v)))
def smooth(x):
 x=min(1,max(0,x));return x*x*(3-2*x)
def font(n,eng=False):return ImageFont.truetype('C:/Windows/Fonts/'+('impact.ttf' if eng else 'msyhbd.ttc'),n)
@functools.lru_cache(100)
def typeface(t,n,col=white,eng=False,slant=.15):
 f=font(n,eng);box=f.getbbox(t);w,h=box[2]-box[0]+16,box[3]-box[1]+16
 mask=Image.new('L',(w,h));ImageDraw.Draw(mask).text((8-box[0],8-box[1]),t,font=f,fill=255,stroke_width=max(0,n//100) if not eng else 0)
 mask=mask.transform((w+int(slant*h),h),Image.Transform.AFFINE,(1,slant,-slant*h,0,1,0),Image.Resampling.BICUBIC)
 if col=='metal':
  data=np.array([[255,253,221],[255,218,133],[231,137,32],[255,221,125],[234,128,28]])
  c=np.stack([np.interp(np.linspace(0,1,h),[0,.48,.5,.52,1],v) for v in data.T],1)
  out=Image.fromarray(c.astype('uint8')[:,None,:]).resize(mask.size)
 else:out=Image.new('RGB',mask.size,col)
 out.putalpha(mask);return out
def paste(im,x,y,a,anchor='l',shade=True):
 x=int(x-({'l':0,'c':.5,'r':1}[anchor])*a.width);y=int(y-a.height/2)
 if shade:im.paste((7,8,13),(x+2,y+4,x+a.width+2,y+a.height+4),a.getchannel('A'))
 im.paste(a,(x,y),a)
def text(im,x,y,t,n,col=white,eng=False,anchor='l',slant=.15):
 paste(im,x,y,typeface(t,n,col,eng,slant),anchor)
def slash(d,x,y,w,h,color):
 d.polygon([(x,y+h),(x+int(h*.22),y),(x+w,y),(x+w-int(h*.22),y+h)],color)
def flash(im,j):
 if 0<=j<5:return Image.blend(im,Image.new('RGB',im.size,'#fff2cb'),[.82,.44,.22,.10,.04][j])
 return im
def grad(stops):
 m=np.interp(np.linspace(0,1,H),[s[0] for s in stops],[s[1] for s in stops])
 return Image.fromarray(m.astype('uint8')[:,None]).resize((W,H))
bottom=grad([(0,0),(.54,0),(.8,122),(1,237)])
top=ImageOps.flip(bottom)
def dark(im,mask):
 im.paste((3,8,15),(0,0,W,H),mask)
faces=Image.open(R/'art/v001/accepted/faces-v109-r2.png').convert('RGB')
portraits=[faces.crop((i*768,0,i*768+768,1024)) for i in range(2)]
def duo(u):
 im=Image.new('RGB',(W,H),'black')
 for i in range(2):
  a=portraits[i]
  a=zoom(a,1.07+.09*u,.5,.45,(1024,1365))
  
  im.paste(a,(i*960-32,-60-int(35*u)))
 dark(im,grad([(0,24),(.31,0),(.56,23),(.8,195),(1,252)]))
 return im
def logo(im,y,n=1):
 t=typeface('魂斗罗',int(206*n),'metal')
 hd=typeface('HD',int(180*n),white,True)
 l=(W-t.width-int(n*286))//2
 d=ImageDraw.Draw(im)
 for k in range(14,1,-3):im.paste('#50171a',(l-k,y-t.height//2+k,l-k+t.width,y-t.height//2+k+t.height),t.getchannel('A'))
 paste(im,l,y,t,shade=False)
 x=l+t.width+int(n*10)
 slash(d,x,y-int(83*n),int(260*n),int(176*n),'#cb2015')
 paste(im,x+int(129*n),y+3,hd,'c')
def poster():
 im=duo(.38);d=ImageDraw.Draw(im)
 logo(im,735,1.28)
 text(im,960,944,'从像素到高清     /     八关重制',41,white,False,'c',0)
 return im
def sparks(im,t,count=56):
 d=ImageDraw.Draw(im,'RGBA')
 for i in range(count):
  x=(i*313+t*(5+i%4))%2050-80;y=(i*i*17-t*(7+i%6))%1300-60
  d.line((x,y,x+3+i%11,y-7-i%10),fill=(255,151+i%90,64,60+i*43%175),width=1+i%4)
def label(im,j,title,subtitle,small=''):
 dark(im,bottom)
 x=100-int((1-smooth(j/9))*820)
 d=ImageDraw.Draw(im);slash(d,x,768,50,161,red)
 text(im,x+58,819,title,86)
 text(im,x+55,926,subtitle,46,gold,slant=0)
 if small:text(im,W-103,915,small,46,white,True,'r')
def phone(im,u):
 k=round(1430+130*u);h=round(k*.45)
 x=(W-k)//2;y=round(210-24*u);d=ImageDraw.Draw(im)
 d.rounded_rectangle((x-22,y-22,x+k+22,y+h+22),75,fill='#080b0f',outline='#99afbf',width=4)
 d.rounded_rectangle((x-17,y-17,x+k+17,y+h+17),70,outline='#324452',width=3)
 mm=Image.new('L',(k,h));ImageDraw.Draw(mm).rounded_rectangle((0,0,k,h),56,fill=255)
 a=Image.open(folder('mob136screensB')/f'play{int(u*94)}.jpg').resize((k,h),1)
 im.paste(a,(x,y),mm)
def split(im,old,u,captions=True):
 edge=int(W*(1.14-1.28*u))
 p=[(0,0),(edge+170,0),(edge-170,H),(0,H)]
 mask=Image.new('L',(W,H));ImageDraw.Draw(mask).polygon(p,255);im.paste(old,(0,0),mask)
 d=ImageDraw.Draw(im);d.line(p[1:3],fill=gold,width=5)
 if .18<u<.82 and captions:
  dark(im,bottom);text(im,103,925,'原版',53);text(im,1815,925,'高清重制',53,gold,False,'r')
def cut(a,j,z=1,focus=(.5,.5)):
 return zoom(frame(a,j),z,*focus)
# 12 frames per quarter note. Each action clip references the native frame clock.
shots=[
 ('bridge',16,104),('impact',4,428),('palms',8,0),('river',8,0),('jungle',8,15),
 ('faces',8,0),('water',8,1000),('cascade',8,0),('base',4,521),('wall',4,630),('snow',6,2280),
 ('music',8,3532),('flame',4,3080),('factory',2,3274),
 ('story',8,2039),('challenge',8,1246),
 ('device',8,0),('hardware',6,0),
 ('turret',4,1904),('burst',4,1341),('alien',2,4009),('press',4,3697),
 ('dash',2,3472),('fall',2,1076),('red',2,1523),('laser',2,4241),
 ('final',6,4345),('escape',8,4472),('end',10,0)]

if short_intro:
 shots=[shot for shot in shots if shot[0] not in ('palms','river')]

def render(mode,j,n,a):
 u=j/n;d=min(j,n-j)
 if mode in ('palms','river','cascade'):
  key,k,x,y={'palms':(104,1.82,.38,.22),'river':(104,2.16,.22,1),'cascade':(11135,1.19,.52,.53)}[mode]
  return zoom(Image.open(dirs[0]/f'env{key}-{j}.jpg'),k,x,y)
 if mode=='bridge':
  if j<96:
   im=frame(a,j,1)
   if j<76:
    dark(im,bottom)
    text(im,960,902,'还记得这座桥吗？',66,white,False,'c',0)
   if j>78:
    im=zoom(im,1+.28*((j-78)/18)**2,.51,.42)
    im=flash(im,95-j)
   return im
  im=cut(a,j,1+.63*math.exp(-(j-96)*.051),(.515,.31))
  if j>112:
   dark(im,bottom)
   text(im,960,886,'魂斗罗，高清归来',74,white,False,'c')
  return flash(im,j-96)
 if mode=='faces':
  im=duo(u)
  for i,(name,en) in enumerate([('比尔','BILL'),('兰斯','LANCE')]):
   x=180+i*960-int((1-smooth((j-5*i)/10))*920)
   text(im,x,794,en,170,'metal',True)
   text(im,x+14,928,name,53)
  ImageDraw.Draw(im).line((960,0,960,H),fill='#08121b',width=6)
  sparks(im,j);return flash(im,j)
 if mode=='water' or mode=='music':
  im=frame(a,j)
  f=smooth((u-.09)/.78)
  if mode=="water":split(im,frame(a,j,1),f)
  if mode=='music':
   im=frame(a,j,int(j<36))
   dark(im,bottom)
   d=ImageDraw.Draw(im)
   for b in range(35):
    h=int(8+48*abs(math.cos(.4*b+.1*j))*abs(math.cos(.5*j+b**.5)))
    d.rectangle((100+b*10,902-h,105+b*10,902+h),fill=gold if j>=36 else white)
   text(im,510,898,'8-BIT   原声' if j<36 else '熟悉的旋律，摇滚重编',60)
   if j>=36:im=flash(im,j-36)
  return im
 if mode=='device':
  im=zoom(frame(15,j),1.3).filter(ImageFilter.GaussianBlur(27));im=ImageEnhance.Brightness(im).enhance(.25)
  phone(im,u);text(im,960,971,'安卓触控     /     八向十字键',54,white,False,'c')
  return im
 if mode=='hardware':
  im=Image.new('RGB',(W,H),'#080c16')
  x=int(258-44*u);y=int(98-28*u);h=int((W-2*x)*9/16)
  d=ImageDraw.Draw(im)
  d.rectangle((x-13,y-13,W-x+13,y+h+13),fill='#111c25',outline='#607280',width=3)
  im.paste(zoom(frame(2300,j),1,size=(W-2*x,h)),(x,y))
  text(im,960,985,'PC 版     /     键盘与手柄',53,white,False,'c')
  return im
 if mode=='escape':
  if j<48:im=zoom(frame(4476,int(j*1.85)),1.55-.23*u,.66-.29*u,.62)
  else:im=zoom(frame(4532,2*(j-48)),1.27-.25*(u-.5),.5,.54-.39*(u-.5))
  if j>78:im=ImageEnhance.Brightness(im).enhance(1-smooth((j-78)/18))
  return im
 if mode=='end':
  im=duo(u)
  dark(im,grad([(0,30),(.3,20),(.94,127)]))
  sparks(im,j)
  logo(im,665,1.2+.35*(1-smooth(j/9)))
  text(im,960,857,'高清重制     /     WINDOWS  +  ANDROID',46,white,False,'c',0)
  text(im,960,955,'个人爱好，非商用   ·   原版归 Konami 所有',31,'#ddd9d2',False,'c',0)
  return flash(im,j)
 z,focus={'jungle':(1.27,(.51,.48)),'impact':(1.65,(.65,.70)),'wall':(1.35,(.5,.5)),
 'challenge':(1.22,(.49,.55)),'base':(1.16,(.49,.5)),'factory':(1.12,(.69,.5)),
 'turret':(1.26,(.51,.46)),'burst':(1.34,(.49,.38)),'press':(1.14,(.5,.45)),
 'final':(1.36,(.65,.45)),'dash':(1.35,(.55,.5)), 'red':(1.28,(.5,.53))}.get(mode,(1.02,(.5,.5)))
 im=cut(a,j,z+.083*u,focus)
 if mode=='jungle':label(im,j,'八关重绘','从丛林出发，直抵异形巢穴')
 if mode=='story':label(im,j,'剧情模式','逐关解锁，失败后可从本关重试')
 if mode=='challenge':label(im,j,'闯关模式','三条命出发，耗尽后从第一关重来')
 if mode=="snow":split(im,frame(a,j,1),smooth((u-.12)/.59),False) if u<.72 else None
 if mode=='snow':label(im,j,'两种画面，随时切换','原版画面  /  高清画面')
 if mode in ['burst','impact','final']:im=flash(im,j)
 return im
def preview():
 poster().save(OUT/'cover.jpg',quality=97)
 samples=[('bridge',42),('bridge',126),('impact',20),('jungle',47),('faces',28),('water',48),('base',23),('snow',47),('music',77),('story',29),('challenge',70),('device',34),('hardware',36),('final',48),('escape',73),('end',60)]
 im=Image.new('RGB',(1600,900))
 for i,(name,j) in enumerate(samples):
  m,b,a=next(q for q in shots if q[0]==name)
  im.paste(render(m,j,b*12,a).resize((400,225),1),(i%4*400,i//4*225))
 im.save(OUT/'preview.jpg',quality=94)
 for mode,b,a in shots:
  if a and mode!='escape':idx(a,12*b-1)
 print(sum(x[1] for x in shots)*.4)
if __name__=='__main__' and 'preview' in sys.argv:preview()

def movie():
 path=OUT/'master.mp4'
 enc=sp.Popen(['ffmpeg','-v','error','-n','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','30','-i','-','-vcodec','libx264','-threads','6','-crf','15','-preset','veryfast','-pix_fmt','yuv420p','-color_primaries','bt709','-colorspace','bt709','-color_trc','bt709','-vf','scale=out_color_matrix=bt709',str(path)],stdin=sp.PIPE)
 for mode,b,a in shots:
  print(mode,flush=True)
  for j in range(b*12):
   im=render(mode,j,b*12,a)
   if mode=='end' and j>108:im=ImageEnhance.Brightness(im).enhance((120-j)/12)
   enc.stdin.write(im.tobytes())
 enc.stdin.close();assert enc.wait()==0
if __name__=='__main__' and 'render' in sys.argv:movie()
