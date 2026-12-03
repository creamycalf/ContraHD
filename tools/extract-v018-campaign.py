"""Decode all JP world layouts, indoor views and boss rooms from native ROM.
Only native reference pixels are created here; generated images are never edited.
"""
from pathlib import Path
from PIL import Image
import json,math,hashlib,shutil
R=Path(__file__).resolve().parents[1];A=R/'art/v018-worlds';O=A/'reference';O.mkdir(parents=True,exist_ok=True)
B=R/'build-cache/before-v018'
if not B.exists():
 B.mkdir(parents=True)
 for name in ['pc-app','pc-shell','tools/build_pc.py','HANDOFF.md','README.md','PC-README.txt','AGENTS.md','launch-playtest.cmd','playtest/jp-core.js']:
  p=R/name;t=B/name;t.parent.mkdir(parents=True,exist_ok=True)
  if p.is_dir():shutil.copytree(p,t)
  else:shutil.copy2(p,t)
rom=(R.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes();assert hashlib.sha1(rom).hexdigest()=='376836361f404c815d404e1d5903d5d11f4eff0e'
sources=json.loads((R/'art/v011-campaign/reference/layout.json').read_text(encoding='utf-8'));records=json.loads((R/'art/v011-campaign/reference/background-records.json').read_text(encoding='utf-8'));records={(r['config'],r['id']):r for r in records};images={}
def off(address):
 assert 0x8000<=address<0xc000,hex(address)
 return 16+2*16384+address-0x8000
def word(address):o=off(address);return rom[o]+rom[o+1]*256
def decode(address,count):
 cursor=off(address);ids=[]
 while len(ids)<count:
  value=rom[cursor];cursor+=1
  if value<0x80:ids.append(value)
  elif value<0xf0:ids.extend([rom[cursor]]*(value&127));cursor+=1
  else:
   start=(value&15)*8;assert start+8<=len(ids),(address,value,len(ids));ids.extend(ids[start:start+8])
 assert len(ids)==count,(hex(address),len(ids),count)
 return ids,cursor-off(address)
def tile(config,id):
 key=(config,id)
 if key in images:return images[key]
 r=records[key];im=Image.new('RGB',(32,32))
 for y in range(32):
  for x in range(32):
   pal=(r['palette']>>(((y//16)*2+x//16)*2)&3)*4;v=r['patterns'][y//8*4+x//8][y%8*8+x%8];c=r['colors'][pal+v];im.putpixel((x,y),(c&255,c>>8&255,c>>16&255))
 images[key]=im;return im
def draw(ids,config,height=240):
 im=Image.new('RGB',(256,height));offset=0 if height==256 else 16
 for i,id in enumerate(ids):im.paste(tile(config,id),(i%8*32,offset+i//8*32))
 return im
allstages=[];boss_signature=bytes([1,2,3,9,14,15,16,17,4,5,6,0,0,18,11,19]);boss_raw=rom.index(boss_signature);assert boss_raw>=0
for source in sources:
 stage=source['stage'];header_offset=rom.index(bytes(source['pointers']));assert header_offset>=0
 header=list(rom[header_offset:header_offset+32]);location,vertical=header[:2];pointer=header[2]+header[3]*256;count=header[24]+(0 if location else 2);alt={1:13,3:14,5:15,6:16,8:17}.get(stage)
 item=dict(stage=stage,header_offset=header_offset,header=header,kind='rooms'if location else'vertical'if vertical else'horizontal',screen_count=count,pointer=pointer,blocks_per_screen=56 if not vertical else 64,screens=[],art='stage-'+str(stage)+'-master.png')
 if location:
  # The table has four native perspective views per successive room. Deduplicate
  # the six full-frame source views, while retaining all room/depth pointers.
  views={};frames=[]
  for index in range(count*4):
   address=word(pointer+index*2);ids,nbytes=decode(address,56)
   if address not in views:views[address]=len(views);frames.append(draw(ids,stage-1))
   item['screens'].append(dict(index=index,room=index//4,depth=index%4,address=address,config=stage-1,view=views[address],supertiles=ids,encoded_bytes=nbytes))
  cols=3;rows=math.ceil(len(frames)/cols);sheet=Image.new('RGB',(cols*256,rows*240))
  for i,im in enumerate(frames):sheet.paste(im,(i%cols*256,i//cols*240))
  item['views']=len(frames);item['packing']=dict(kind='views',columns=cols,rows=rows,cell_width=256,cell_height=240);sheet.save(O/f'stage-{stage}-layout.png')
  bossid=0 if stage==2 else 1;ids=list(rom[boss_raw+bossid*64:boss_raw+(bossid+1)*64]);config=8 if stage==2 else 9
  boss=draw(ids[:56],config);boss.save(O/f'stage-{stage}-boss-layout.png');item['boss']=dict(config=config,rom_offset=boss_raw+bossid*64,supertiles=ids[:56],art=f'stage-{stage}-boss.png',dimensions=[256,240])
 else:
  height=256 if vertical else 240;complete=Image.new('RGB',(256,count*256)if vertical else(count*256,240))
  for screen in range(count):
   address=word(pointer+screen*2);ids,nbytes=decode(address,64 if vertical else 56);config=alt if alt is not None and screen>=header[8] else stage-1
   im=draw(ids,config,height);complete.paste(im,(0,(count-1-screen)*256)if vertical else(screen*256,0));item['screens'].append(dict(index=screen,address=address,config=config,supertiles=ids,encoded_bytes=nbytes))
  complete.save(O/f'stage-{stage}-complete-native.png');item['dimensions']=list(complete.size)
  if vertical:
   columns=3;core=math.ceil(complete.height/columns);overlap=64;sheet=Image.new('RGB',(columns*256,core+overlap*2))
   for col in range(columns):
    start=col*core
    for y in range(core+overlap*2):
     wy=max(0,min(complete.height-1,start+y-overlap));sheet.paste(complete.crop((0,wy,256,wy+1)),(col*256,y))
   item['packing']=dict(kind='columns',columns=columns,core=core,overlap=overlap,width=256,height=core+overlap*2,world_starts=[i*core for i in range(columns)])
  else:
   rows=math.ceil(count/4);core=math.ceil(complete.width/rows);overlap=64;sheet=Image.new('RGB',(core+overlap*2,rows*240))
   for row in range(rows):
    start=row*core
    for x in range(core+overlap*2):
     wx=max(0,min(complete.width-1,start+x-overlap));sheet.paste(complete.crop((wx,0,wx+1,240)),(x,row*240))
   item['packing']=dict(kind='rows',rows=rows,core=core,overlap=overlap,width=core+overlap*2,height=240,world_starts=[i*core for i in range(rows)])
  sheet.save(O/f'stage-{stage}-layout.png')
 item['reference_dimensions']=list(sheet.size);allstages.append(item)
manifest=dict(kind='complete-JP-campaign-native-layouts',rom_sha1=hashlib.sha1(rom).hexdigest(),stages=allstages,static_sources_only=True)
(O/'campaign-layout.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
print(json.dumps([dict(stage=s['stage'],kind=s['kind'],screens=s['screen_count'],views=s.get('views'),dimensions=s.get('dimensions'),ref=s['reference_dimensions'],boss=bool(s.get('boss')))for s in allstages],indent=2))

