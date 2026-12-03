"""Encode captured runtime frames as review animations; no game art is edited."""
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parents[1];folder=root/'verification-v010-packaged-release/test-profile/screenshots';out=root/'verification-v010-review';out.mkdir(exist_ok=True)
for name,prefix in [('water-fire','v010-waterup-arrowup-arrowright-'),('jump-fire','v010-jump-arrowup-arrowright-')]:
    paths=sorted(folder.glob(prefix+'*.png'));frames=[Image.open(p).convert('RGB')for p in paths]
    if frames:frames[0].save(out/(name+'.gif'),save_all=True,append_images=frames[1:],duration=67,loop=0,optimize=False)
    print(name,len(frames))
