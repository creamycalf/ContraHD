"""Preserve selected generator original and index original presentation states."""
from pathlib import Path
from PIL import Image
import json,hashlib,shutil,struct
ROOT=Path(__file__).resolve().parents[1];out=ROOT/'art/v014-presentation';ref=out/'reference'
original=Path(r'C:\Users\Administrator\.codex\generated_images\01a1fc9e-b06d-7331-b559-518bb41b46d2\exec-ee123675-cb31-4e45-ab18-07f660dab0cf.png')
shutil.copy2(original,out/'stage1-clear-portrait.png')
im=Image.open(original);assert im.size==(2076,757)
manifest={'mode':'built-in image_gen reference-based edit','original':str(original),'selected':'stage1-clear-portrait.png','dimensions':list(im.size),'sha256':hashlib.sha256(original.read_bytes()).hexdigest(),'review':'Five source-aligned portrait states. Body is locked to column zero at runtime; only original changing hand rectangles read the other columns. The reference upper fragments remain at their native positions.'}
(out/'production-manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
data=json.loads((ref/'cinematic-native.json').read_text());canonical=[]
def portrait(r):
 x,y,w,h=r['bounds'];src=(ref/f'pose-{r["index"]}.rgba').read_bytes();dest=bytearray(68*124*4)
 for yy in range(h):
  for xx in range(w):
   dx=x+xx-44;dy=y+yy-64
   if 0<=dx<68 and 0<=dy<124:dest[(dy*68+dx)*4:(dy*68+dx)*4+4]=src[(yy*w+xx)*4:(yy*w+xx)*4+4]
 return bytes(dest)
for i in range(118,123):canonical.append(portrait(data['records'][i]))
def h32(values):
 h=2166136261
 for c in values:h=((h^c)*16777619)&0xffffffff
 return h
records={};last_phase=0
for r in data['records']:
 a=portrait(r);values=[a[i]|a[i+1]<<8|a[i+2]<<16 for i in range(0,len(a),4)]
 nonzero=[i for i,v in enumerate(values)if v];height=max((i//68+1 for i in nonzero),default=0)
 if r['f']<5938:
  scores=[sum(a[i:i+3]!=c[i:i+3]for i in range(0,height*68*4,4))for c in canonical];phase=min(range(5),key=lambda i:scores[i]);last_phase=phase
 else:phase=last_phase
 c=canonical[phase];lum=lambda a:sum(a[i]*.2126+a[i+1]*.7152+a[i+2]*.0722 for i in range(0,height*68*4,4));fade=min(1,lum(a)/max(1,lum(c)))
 # Two independent checks plus complete source rectangle in QA prevent phase selection by elapsed time.
 key=str(h32(values));rec={'hash':int(key),'sum':sum(values)&0xffffffff,'count':len(nonzero),'height':height,'phase':phase,'opacity':fade}
 if key in records:assert records[key]==rec
 records[key]=rec
(ref/'cinematic-states.json').write_text(json.dumps(list(records.values()),separators=(',',':')),encoding='utf-8')
hud=json.loads((ref/'hud-native.json').read_text())[0]
(ref/'hud-signature.json').write_text(json.dumps({'tile':hud['tile'],'binaryHash':h32([int(hud['pixels'][i+3]>0)for i in range(0,512,4)])}),encoding='utf-8')
# Original native font fragments, for source-to-HD text mapping review.
r=data['records'][177];x,y,w,h=r['bounds'];im=Image.frombytes('RGBA',(w,h),(ref/'pose-177.rgba').read_bytes());full=Image.new('RGBA',(256,240));full.alpha_composite(im,(x,y));full.crop((120,64,224,192)).resize((832,1024),Image.Resampling.NEAREST).save(ref/'text-reference.png')
glyphs=[]
for yy,text in [(64,'“ホ゜イントA” ニ'),(80,'トウチャクシタ'),(112,'コレヨリ'),(128,'センニュウヲ'),(144,'カイシスル')]:
 for j,char in enumerate(text):
  if char==' ':continue
  xx=136+j*8;tile=full.crop((xx,yy,xx+8,yy+8));mask=[int(px[3]>0)for px in tile.getdata()];assert any(mask),(xx,yy,char)
  glyphs.append({'x':xx,'y':yy,'char':char,'hash':h32(mask),'bounds':list(tile.getbbox())})
# Repeated source glyphs must always receive the same character.
known={}
for g in glyphs:
 if g['hash']in known:assert known[g['hash']]==g['char'],(known[g['hash']],g)
 known[g['hash']]=g['char']
(ref/'cinematic-glyphs.json').write_text(json.dumps(glyphs,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'originalDimensions':manifest['dimensions'],'portraitRasterStates':len(records),'phases':sorted(set(r['phase']for r in records.values()))}))
