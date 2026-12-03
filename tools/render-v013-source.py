"""Read native observation buffers only. Never edits generated artwork."""
from pathlib import Path
from PIL import Image
import struct
ROOT=Path(__file__).resolve().parents[1]
for file in (ROOT/'verification-v013/source').glob('*.u32'):
    if file.stem not in ['route-48-0','route-48-3','route-48-7','route-48-9','climb-21','climb-24','finish-0','finish-12','finish2-64','finish2-72','boss-1-480','boss-1-720','boss-1-1260']:continue
    values=struct.unpack('<61440I',file.read_bytes());im=Image.new('RGB',(256,240));im.putdata([(c&255,(c>>8)&255,(c>>16)&255)for c in values]);im.resize((1024,960),Image.Resampling.NEAREST).save(file.with_suffix('.png'))
