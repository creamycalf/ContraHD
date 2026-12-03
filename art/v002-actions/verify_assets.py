"""Read-only PNG inspection. Writes JSON metadata; never modifies image pixels."""
from pathlib import Path
import hashlib
import json
from PIL import Image

ROOT = Path(__file__).resolve().parent
manifest = json.loads((ROOT / 'generation-result.json').read_text(encoding='utf-8'))
results = []
for job in manifest['jobs']:
    path = ROOT / job['file']
    with Image.open(path) as im:
        im.load()
        width, height = im.size
        assert im.format == 'PNG', path
        assert im.mode == 'RGBA', (path, im.mode)
        alpha = im.getchannel('A')
        histogram = alpha.histogram()
        assert histogram[0] > 0 and histogram[255] > 0, path
        solid = alpha.point(lambda value: 255 if value >= 128 else 0)
        cells = []
        for index, name in enumerate(job['cells']):
            column, row = index % 4, index // 4
            x0, y0 = round(column * width / 4), round(row * height / 3)
            x1, y1 = round((column + 1) * width / 4), round((row + 1) * height / 3)
            # Temporary in-memory mask slices are used only to measure bounds.
            bbox = solid.crop((x0, y0, x1, y1)).getbbox()
            assert bbox is not None, (path, index)
            margins = [bbox[0], bbox[1], x1 - x0 - bbox[2], y1 - y0 - bbox[3]]
            cells.append({
                'index': index, 'name_requested': name,
                'nominal_cell_rect': [x0, y0, x1 - x0, y1 - y0],
                'solid_alpha_bbox_in_cell': list(bbox),
                'margins_ltrb': margins,
                'near_nominal_cell_edge': min(margins) < 4,
                'runtime_pivot': None,
            })
        results.append({
            'id': job['id'], 'file': job['file'], 'format': im.format,
            'mode': im.mode, 'width': width, 'height': height,
            'alpha_extrema': list(alpha.getextrema()),
            'fully_transparent_pixels': histogram[0],
            'transparent_fraction': round(histogram[0] / (width * height), 4),
            'sha256': hashlib.sha256(path.read_bytes()).hexdigest(),
            'cells_needing_edge_review': [c['index'] for c in cells if c['near_nominal_cell_edge']],
            'cells': cells,
        })
report = {
    'status': 'all_png_structure_checks_passed; animation cleanup remains',
    'sheet_count': len(results), 'nominal_cell_count': sum(len(r['cells']) for r in results),
    'all_have_true_transparency': True, 'runtime_ready': False,
    'cell_names_describe_requested_poses_not_certified_animation_frames': True,
    'assets': results,
}
(ROOT / 'qa-results.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({
    'sheets': len(results), 'nominal_cells': report['nominal_cell_count'],
    'assets': [{k: r[k] for k in ['id', 'width', 'height', 'mode', 'alpha_extrema', 'cells_needing_edge_review']} for r in results]
}, ensure_ascii=False, indent=2))
