from trailer137 import *
def panel(im,focus=.5,h=960):
 return im.resize((1080,h),Image.Resampling.BILINEAR,box=(min(W-1080*H/h,max(0,W*focus-540*H/h)),0,min(W,max(1080*H/h,W*focus+540*H/h)),H))
def tallfaces(u):
 im=Image.new('RGB',(1080,1920))
 for i in [0,1]:
  a=zoom(portraits[i],1.0+.065*u,.5,.36,(1080,1440))
  im.paste(a.crop((0,65,1080,1025)),(0,i*960))
 return im
shadow=np.interp(np.arange(1920),[0,570,835,960,1085,1340,1580,1920],[20,0,180,250,180,0,0,60])
mask=Image.fromarray(shadow.astype('uint8')[:,None]).resize((1080,1920))
def fade(im):
 im.paste((3,6,12),(0,0,1080,1920),mask)
def mark(im,title,sub):
 fade(im)
 d=ImageDraw.Draw(im)
 text(im,540,897,title,83,white,False,'c')
 slash(d,401,960,278,8,red)
 text(im,540,1025,sub,46,gold,False,'c',0)
def title(im):
 fade(im);fade(im)
 text(im,439,886,'魂斗罗',165,'metal',False,'c')
 slash(ImageDraw.Draw(im),706,823,188,135,red)
 text(im,803,884,'HD',128,white,True,'c')
 text(im,540,1058,'高清重制   /   PC + 安卓',51,white,False,'c',0)
 text(im,540,1702,'个人爱好，非商用  ·  原版归 Konami 所有',29,white,False,'c',0)
 return im
plan=[('bridge',144,104),('nature',96,0),('face',72,0),('falls',96,1001),('cascade',96,0),('snow',96,2281),('sound',96,3532),('story',96,520),('challenge',96,1248),('action',96,0),('end',120,0)]
starts=[0,8,17.6,20.8,24,28.8,32.8,38.4,41.6,58.4,64.8]
if short_intro:
 plan=[shot for shot in plan if shot[0]!='nature']
 starts=[0]+[round(t-6.4,1) for t in starts[2:]]
def image(mode,j,n,a):
 u=j/n
 if mode in ['nature','cascade']:
  def env(k):return zoom(Image.open(dirs[0]/f'env{k}-{j}.jpg'))
  if mode=='cascade':return panel(env(11135),.53,1920)
  im=Image.new('RGB',(1080,1920))
  im.paste(panel(zoom(env(104),1.75,.41,.22),.5))
  im.paste(panel(zoom(env(104),2.16,.22,1),.42),(0,960))
  return im
 if mode in ['face','end']:
  im=tallfaces(u);sparks(im,j,35)
  if mode=='end':return flash(title(im),j)
  mark(im,'比尔  ×  兰斯','选择你的战士')
  return flash(im,j)
 if mode in ['bridge','snow','falls','sound']:
  im=Image.new('RGB',(1080,1920))
  for p in [0,1]:
   scene=frame(a,j,p)
   im.paste(panel(scene,.5),(0,(1-p)*960))
  fade(im);d=ImageDraw.Draw(im)
  d.line((0,960,1080,960),'#ffb944',4)
  text(im,74,884,'原版',50,white)
  text(im,74,1030,'高清',50,gold)
  titletext={'bridge':'还记得这座桥吗？','snow':'雪原突围','falls':'瀑布攀登','sound':'原声旋律' if j<48 else '摇滚重编'}[mode]
  if mode=='bridge' and j>=96:titletext='八关高清重制'
  box=typeface(titletext,61,white)
  slash(d,540-box.width//2-40,902,box.width+80,116,'#a51d16')
  paste(im,540,957,box,'c')
  if mode=='bridge' and j>=96:return flash(im,j-96)
  return im
 if mode=='story':
  im=panel(frame(a,j),.5);im2=panel(frame(2039,j))
  titletext='剧情模式';sub='逐关解锁，失败后从本关重试'
 elif mode=='challenge':
  im=panel(frame(a,j),.47);im2=panel(frame(3079,j))
  titletext='闯关模式';sub='三条命耗尽，从第一关重来'
 else:
  cutno=j//24;f=j%24
  im=panel(frame([428,1522,3697,1345][cutno],f),[.68,.5,.5,.5][cutno])
  im2=panel(frame([2306,3474,4009,4357][cutno],f),[.5,.5,.5,.74][cutno])
  titletext='决战时刻';sub='从丛林一路打到异形巢穴'
 out=Image.new('RGB',(1080,1920));out.paste(im);out.paste(im2,(0,960));mark(out,titletext,sub)
 return flash(out,j)
if __name__=='__main__':
 title(tallfaces(0)).save(OUT/'cover-vertical.jpg',quality=96)
 sheet=Image.new('RGB',(1080,384*((len(plan)+4)//5)))
 for i,(m,n,a) in enumerate(plan):
  sheet.paste(image(m,37,n,a).resize((216,384)),(i%5*216,i//5*384))
 sheet.crop((0,0,1080,384*((len(plan)+4)//5))).save(OUT/'vertical-preview.jpg',quality=94)
 if 'preview' in sys.argv:sys.exit()
 audio=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(OUT/'ContraHD-1080p.mp4'),'-vn','-f','f32le','-ar','48000','-']),np.float32).reshape(-1,2)
 # Retain the same 150 bpm grid across all cuts.
 parts=[]
 for (mode,n,a),t in zip(plan,starts,strict=True):
  data=audio[round(t*48000):round(t*48000)+1600*n].copy()
  data[:320]*=np.linspace(0,1,320)[:,None];data[-320:]*=np.linspace(1,0,320)[:,None]
  parts.append(data)
 music=OUT/'vertical.f32';np.concatenate(parts).tofile(music)
 enc=sp.Popen(['ffmpeg','-v','error','-n','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-f','f32le','-ar','48000','-ac','2','-i',str(music),'-c:v','libx264','-threads','6','-crf','15','-preset','veryfast','-pix_fmt','yuv420p','-c:a','aac','-b:a','256k','-movflags','+faststart',str(OUT/'ContraHD-vertical.mp4')],stdin=sp.PIPE)
 for m,n,a in plan:
  for j in range(n):
   im=image(m,j,n,a)
   if m=='end' and j>108:im=ImageEnhance.Brightness(im).enhance((120-j)/12)
   enc.stdin.write(im.tobytes())
 enc.stdin.close();assert enc.wait()==0
