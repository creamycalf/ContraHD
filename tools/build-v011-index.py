"""Compile source-ROM pose/CHR metadata and selected production art; no image edits."""
from pathlib import Path
import json
root=Path(__file__).resolve().parents[1]; ref=root/'art/v011-campaign/reference'
rom=(root.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes()
data=json.loads((ref/'sprites-original.json').read_text(encoding='utf-8'))
pages=json.loads((ref/'production-sprite-pages.json').read_text(encoding='utf-8'))
prg=(ref/'sprite-prg-stage-1.bin').read_bytes(); chrbase=16+rom[4]*16384
def byte(a):return prg[a-0x8000]
def word(a):return byte(a)+256*byte(a+1)
def hashes(banks,tile):
    result=[];base=(tile&1)*256+(tile&254)
    for t in [base,base+1]:
        o=chrbase+banks[t//64]*1024+(t%64)*16;h=2166136261
        for y in range(8):
            for x in range(8):h=((h^((rom[o+y]>>(7-x)&1)|((rom[o+y+8]>>(7-x)&1)<<1)))*16777619)&0xffffffff
        result.append(h)
    return result
def recoil_parts(code):
    a=word(0x93d8+code*2);n=byte(a);a+=1
    if n==254:return [True]
    flags=[];active=True
    for _ in range(n):
        while byte(a)==128:a=word(a+1);active=False
        flags.append(active);a+=4
    return flags
selected={'soldiers-0':'soldiers-fixed-0','waterfall-hazards-0':'waterfall-hazards-fixed-0','weapons-effects-1':'weapons-effects-fixed-1','base-hall-0':'base-hall-clean-0','mechanism-supplement':'mechanism-supplement-clean'}
for page in pages:
    page['image']='v011-campaign/'+selected.get(page['name'],page['name'])+'.png'
    for i,r in enumerate(page['records']):
        flags=recoil_parts(r['code'])
        for j,p in enumerate(r['parts']):p['hashes']=hashes(r['banks'],p['tile']);p['recoil']=flags[j]
        r['index']=page['name']+'/'+str(i)
(ref/'actor-sheets.json').write_text(json.dumps(pages,separators=(',',':')),encoding='utf-8')
print('Compiled',len(pages),'sheets',sum(len(p['records'])for p in pages),'source poses')
