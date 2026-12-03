"""Native CHR wind variants only. No HD image pixels are edited."""
from pathlib import Path
import json
ROOT=Path(__file__).resolve().parents[1];rom=(ROOT.parent/'contra80s/local-roms/Contra-Japan-source.nes').read_bytes();base=16+rom[4]*16384
pages=json.loads((ROOT/'art/v010-complete/reference/block-pages.json').read_text());source=json.loads((ROOT/'art/v011-campaign/reference/stage-1-source.json').read_text());rows=[]
for page in pages:
    if page['name']!='forest':continue
    for r in page['records']:
        if r['id']>=0x30 or r['id']==0x52:continue
        variants=[]
        for wind in [69,32,33,34]:
            banks=[68,wind,70,71];patterns=[]
            for tile in r['tiles']:
                o=base+banks[tile//64]*1024+tile%64*16
                patterns.append([((rom[o+y]>>(7-x))&1)|(((rom[o+y+8]>>(7-x))&1)<<1)for y in range(8)for x in range(8)])
            variants.append(dict(bank=wind,patterns=patterns))
        rows.append(dict(id=r['id'],palette=r['palette'],colors=source['imgPalette'],variants=variants))
(ROOT/'art/v013-stage1/reference/foliage-variants.json').write_text(json.dumps(rows,separators=(',',':')),encoding='utf-8');print('Original wind variants:',len(rows),'forest blocks')
