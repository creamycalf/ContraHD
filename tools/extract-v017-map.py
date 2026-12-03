"""Decode the complete JP level directly from ROM. Only native reference pixels."""
from pathlib import Path
import json,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[1];O=R/'art/v017-whole-map/reference';O.mkdir(parents=True,exist_ok=True)
rom=(R.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes()
assert hashlib.sha1(rom).hexdigest()=='376836361f404c815d404e1d5903d5d11f4eff0e'
source=json.loads((R/'art/v011-campaign/reference/stage-1-source.json').read_text(encoding='utf-8'))
records=json.loads((R/'art/v011-campaign/reference/background-records.json').read_text(encoding='utf-8'))
tiles={(r['config'],r['id']):r for r in records if r['config'] in [0,13]}
ptr=source['pointers'][2]+source['pointers'][3]*256
def offset(address):
 assert 0x8000<=address<0xc000
 return 16+2*16384+address-0x8000
def word(address):
 o=offset(address);return rom[o]+rom[o+1]*256
screens=[];native=Image.new('RGB',(13*256,240))
for screen in range(13):
 address=word(ptr+screen*2);cursor=offset(address);ids=[]
 while len(ids)<56:
  value=rom[cursor];cursor+=1
  if value<0x80:ids.append(value)
  elif value<0xf0:
   count=value&0x7f;ids.extend([rom[cursor]]*count);cursor+=1
  else:
   begin=(value&15)*8;assert begin+8<=len(ids)
   ids.extend(ids[begin:begin+8])
 assert len(ids)==56,(screen,len(ids))
 config=13 if screen==12 else 0
 for k,id in enumerate(ids):
  r=tiles[config,id];im=Image.new('RGB',(32,32))
  for y in range(32):
   for x in range(32):
    quadrant=(y//16)*2+x//16;pal=(r['palette']>>(quadrant*2)&3)*4;v=r['patterns'][y//8*4+x//8][y%8*8+x%8];c=r['colors'][pal+v]
    im.putpixel((x,y),(c&255,c>>8&255,c>>16&255))
  native.paste(im,(screen*256+k%8*32,16+k//8*32))
 screens.append(dict(screen=screen,address=address,rom_offset=offset(address),encoded_bytes=cursor-offset(address),config=config,supertiles=ids))
native.save(O/'stage1-jp-complete-native.png')
# A single folded reference sheet lets the image model see the ENTIRE level at
# useful detail. Four rows, with 64 native pixels of shared boundary on either
# side; runtime will treat the result as one world image, not material tiles.
starts=[0,832,1664,2496];width=960
folded=Image.new('RGB',(width,4*240))
for row,start in enumerate(starts):
 for x in range(width):
  world=max(0,min(3327,start+x-64));folded.paste(native.crop((world,0,world+1,240)),(x,row*240))
folded.save(O/'stage1-jp-folded-layout.png')
manifest=dict(kind='ROM-decoded-complete-JP-first-stage',rom_sha1=hashlib.sha1(rom).hexdigest(),dimensions=[3328,240],screen_count=13,screen_pointer=ptr,screens=screens,folded=dict(dimensions=[960,960],rows=4,row_height=240,core_width=832,overlap=64,world_starts=starts),contains_sprites=False,contains_hud=False)
(O/'stage1-jp-layout.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
print(json.dumps({k:v for k,v in manifest.items()if k!='screens'},indent=2))
