"""Register complete, padded energy Boss art under the existing four pose keys."""
import json
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parents[1]
A = R / 'art/actor-density-candidate'
im = Image.open(A / 'energy-boss-padded-batch.png').convert('RGBA')
plan = json.loads((A / 'all-plan.json').read_text())
manifest = json.loads((A / 'player-manifest.json').read_text())
rows = []
for cell, index in enumerate([0, 1, 2, 5]):
    row = next(dict(r) for r in plan if r['index'] == f'energy-boss-0/{index}')
    tile = im.crop((cell % 2 * 627, cell // 2 * 627, (cell % 2 + 1) * 627, (cell // 2 + 1) * 627))
    # Tiny near-transparent atlas-edge specks are not part of the silhouette.
    box = tile.getchannel('A').point(lambda v: 255 if v >= 96 else 0).getbbox()
    assert box and min(box[0], box[1], 627-box[2], 627-box[3]) >= 45, box
    crop = tile.crop(box)
    density = min(crop.width / row['native'][0], crop.height / row['native'][1])
    assert density >= 4.5
    padded = Image.new('RGBA', (crop.width+8, crop.height+8))
    padded.alpha_composite(crop, (4, 4))
    file = f'energy-boss-padded-{index}.png'
    padded.save(A / file)
    row.update(image=f'../art/actor-density-candidate/{file}', crop=[4, 4, crop.width, crop.height], candidateDensity=density, baselineDensity=row.pop('density'), status='候选')
    row.pop('passed', None)
    manifest = [r for r in manifest if (r['source'], r['index']) != (row['source'], row['index'])]
    manifest.append(row)
    rows.append(dict(index=row['index'], alphaBounds=box, density=density, native=row['native'], complete=True))
(A / 'player-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding='utf-8')
(A / 'energy-boss-padded-review.json').write_text(json.dumps(dict(status='候选', installed=False, size=list(im.size), items=rows, scope='Original pose keys, target rectangles and animation timing retained. Separate candidate art toggle; not in delivered v098 APK.'), ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(rows))
