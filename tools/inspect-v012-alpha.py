from PIL import Image
import sys,json
for f in sys.argv[1:]:
    im=Image.open(f);a=im.getchannel('A');hist=a.histogram();print(json.dumps(dict(file=f,size=im.size,mode=im.mode,alpha=a.getextrema(),alpha1to5=sum(hist[1:6]),alpha6to80=sum(hist[6:81]))))
    for i in range(16):
        cell=a.crop((round(i%4*im.width/4),round(i//4*im.height/4),round((i%4+1)*im.width/4),round((i//4+1)*im.height/4)))
        print(i,cell.point(lambda v:255 if v>180 else 0).getbbox())
        if i==13:
            print('fading-ring-alpha-bounds',[(v,cell.point(lambda x:255 if x>v else 0).getbbox()) for v in [5,10,20,40,60,80,100,120,140,160]])
