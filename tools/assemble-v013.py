from pathlib import Path
from PIL import Image
import json,hashlib
ROOT=Path(__file__).resolve().parents[1]
p=ROOT/'pc-app/index.html';s=p.read_text(encoding='utf-8');s=s if 'src="stage1-actors-v013.js"' in s else s.replace('<script src="particles.js">','<script src="stage1-actors-v013.js"></script><script src="particles.js">');p.write_text(s,encoding='utf-8')
p=ROOT/'pc-app/game.js';s=p.read_text(encoding='utf-8').replace('actors=new CombatActorPresenter()','actors=new StageOneActorPresenter()')
old="started&&nes.cpu.mem[0x18]===5&&nes.cpu.mem[0x2c]===4"
if 'function gameplayPresentationActive()' not in s:
    assert s.count(old)==1
    s=s.replace(old,'gameplayPresentationActive()')
    s=s.replace('started&&showHD&&nes.cpu.mem[0x18]===5&&nes.cpu.mem[0x2c]===4','showHD&&gameplayPresentationActive()')
    anchor='function paint()'
    s=s.replace(anchor,"function gameplayPresentationActive(){const m=nes?.cpu.mem;return !!(started&&m&&m[0x18]===5&&(m[0x2c]===4||m[0x30]===0&&m[0x2c]>=4&&m[0x2c]<=10))}\n"+anchor)
p.write_text(s,encoding='utf-8')
art=ROOT/'art/v013-stage1';selected=json.loads((art/'selected-originals.json').read_text())
gen=Path('C:/Users/Administrator/.codex/generated_images/01a1fc9e-b06d-7331-b559-518bb41b46d2')
native=art/'native-18.png';digest=hashlib.sha256(native.read_bytes()).hexdigest()
original=next(p for p in gen.glob('*.png') if p.stat().st_size==native.stat().st_size and hashlib.sha256(p.read_bytes()).hexdigest()==digest)
selected.append(dict(file='native-18.png',generator_original=str(original),prompt='native-18-prompt.txt'))
for row in selected:
    p=art/row['file'];im=Image.open(p);row.update(width=im.width,height=im.height,mode=im.mode,bytes=p.stat().st_size,sha256=hashlib.sha256(p.read_bytes()).hexdigest())
    assert p.read_bytes()==Path(row['generator_original']).read_bytes()
    if row['file']=='native-18.png':
        row['alpha_extrema']=im.getchannel('A').getextrema();assert im.mode=='RGBA' and row['alpha_extrema'][0]==0 and row['alpha_extrema'][1]>=180
    else:assert im.mode in ['RGB','RGBA']
(art/'production-manifest.json').write_text(json.dumps(dict(kind='generator-original-production-audit',generator='built-in image_gen',files=selected),ensure_ascii=False,indent=2),encoding='utf-8')
print([(r['file'],r['width'],r['height']) for r in selected])
