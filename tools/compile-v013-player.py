"""Reuse reviewed art with exact full native geometry, including clipped poses."""
from pathlib import Path
import json,copy
ROOT=Path(__file__).resolve().parents[1];ref=ROOT/'art/v011-campaign/reference';prg=(ref/'sprite-prg-stage-1.bin').read_bytes();rom=(ROOT.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes();base=16+rom[4]*16384;banks=[1,4,6,7,68,69,70,71]
def byte(a):return prg[a-0x8000]
def word(a):return byte(a)+256*byte(a+1)
def hash_values(vs):
    h=2166136261
    for v in vs:h=((h^v)*16777619)&0xffffffff
    return h
def pattern(t):
    o=base+banks[t//64]*1024+t%64*16
    return [((rom[o+y]>>(7-x))&1)|(((rom[o+y+8]>>(7-x))&1)<<1)for y in range(8)for x in range(8)]
patterns=[pattern(i) for i in range(512)];hashes=[hash_values(p)for p in patterns]
sources=[r for r in json.loads((ref/'sprites-original.json').read_text())['records'] if r['config']==0]
for r in sources:
    a=word(0x93d8+r['code']*2);count=byte(a);a+=1;active=True
    for p in r['parts']:
        while count!=254 and byte(a)==128:a=word(a+1);active=False
        p['recoil']=active;a+=4
pages=[];index=0;palette=json.loads((ref/'stage-1-source.json').read_text())['sprPalette']
raw=[]
raw+=json.loads((ROOT/'art/v009-faithful/reference/player-pose-map.json').read_text())
for name in ['player-pages','final-pages']:
    raw += [r for p in json.loads((ROOT/f'art/v010-complete/reference/{name}.json').read_text()) for r in p['records']]
raw+=json.loads((ROOT/'art/v010-complete/reference/water-extra.json').read_text())['records']
raw+=json.loads((ROOT/'art/v010-complete/reference/terminal.json').read_text())
for page in json.loads((ROOT/'art/v010-complete/reference/actor-sheets.json').read_text()):
    if page['kind']!='player':continue
    rows=[]
    for original in page['records']:
        r=copy.deepcopy(original);key=json.loads(r['key']);parts=key[2]
        if hash_values(v for p in parts for t in [(p['tile']&1)*256+(p['tile']&254),(p['tile']&1)*256+(p['tile']&254)+1] for v in patterns[t])!=key[1]:continue
        code=-1;flags=[False]*len(parts);palettes=[0]*len(parts)
        for source in sources:
            if len(source['parts'])!=len(parts):continue
            found=False
            for flip in [0,64,128,192]:
                for recoil in [0,1]:
                    exp=[dict(p,x=-8-p['x'] if flip&64 else p['x'],y=(-14-p['y'] if flip&128 else p['y'])+(recoil if p['recoil'] else 0),sourcePalette=p['attr']&3,attr=(p['attr']^flip)&192) for p in source['parts']]
                    for start in exp:
                        first=parts[0]
                        if start['tile']!=first['tile'] or start['attr']!=(first['attr']&192):continue
                        dx=first['x']-start['x'];dy=first['y']-start['y'];matches=[]
                        for p in parts:
                            match=next((e for e in exp if e['tile']==p['tile'] and e['attr']==(p['attr']&192) and e['x']+dx==p['x'] and e['y']+dy==p['y']),None)
                            if match is None:break
                            matches.append(match)
                        if len(matches)==len(parts):flags=[m['recoil']for m in matches];palettes=[m['sourcePalette']for m in matches];code=source['code'];found=True;break
                    if found:break
                if found:break
            if found:break
        for p,flag,pal in zip(parts,flags,palettes):
            if code==-1:
                captures=[row for row in raw if row.get('file')==r['source']]
                actual=[s for row in captures for s in row['parts'] if s['tile']==p['tile'] and s['x']-row['bounds'][0]==p['x'] and s['y']-row['bounds'][1]==p['y'] and s['attr']&192==p['attr']&192]
                known={s['attr']&1 for s in actual};assert len(known)==1,(r['index'],r['source'],p['tile'],known);pal=next(iter(known))
            t=(p['tile']&1)*256+(p['tile']&254);p.update(hashes=[hashes[t],hashes[t+1]],recoil=flag,attr=(p['attr']&252)|(pal&1))
        r.update(parts=parts,code=code,bounds=[0,0,r['bounds'][2],r['bounds'][3]],palette=palette,index='stage1-player/'+str(index));index+=1;rows.append(r)
    pages.append(dict(image=page['image'],records=rows))
(ROOT/'art/v013-stage1/reference/player-sheets.json').write_text(json.dumps(pages,separators=(',',':')),encoding='utf-8');print('Reused',index,'native full player poses')
