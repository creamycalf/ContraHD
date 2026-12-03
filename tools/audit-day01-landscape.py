from pathlib import Path
import subprocess, json, hashlib
import numpy as np
from PIL import Image
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
V = ROOT / 'video/day01'
WORK = V / 'landscape'
D = ROOT / 'dist/video-day01-landscape'
FF = imageio_ffmpeg.get_ffmpeg_exe()
path = D / 'day01-AI重制魂斗罗-横版女声.mp4'
female = ROOT / 'dist/video-day01-female-v2/day01-AI重制魂斗罗-温柔女声版.mp4'
source = V / 'source/stage1-hd-silent.mp4'

def run(args):
    return subprocess.run([FF, '-v', 'error'] + args, capture_output=True, check=True, timeout=180)

reader = imageio_ffmpeg.read_frames(str(path))
metadata = next(reader)
reader.close()
assert metadata['size'] == (1920, 1080) and metadata['fps'] == 30 and abs(metadata['duration'] - 92) < .1
decode = run(['-threads', '2', '-i', str(path), '-map', '0:v', '-map', '0:a', '-progress', 'pipe:1', '-nostats', '-f', 'null', '-'])
assert not decode.stderr and b'frame=2760' in decode.stdout and b'progress=end' in decode.stdout
# The selected female narration and original game mix are copied losslessly.
new_audio = run(['-i', str(path), '-map', '0:a:0', '-c:a', 'copy', '-f', 'adts', '-']).stdout
old_audio = run(['-i', str(female), '-map', '0:a:0', '-c:a', 'copy', '-f', 'adts', '-']).stdout
assert new_audio == old_audio
for second in [1, 31, 76, 89]:
    run(['-y', '-ss', str(second), '-i', str(path), '-frames:v', '1', str(WORK / f'review-{second:02}.png')])
run(['-y', '-ss', '31', '-i', str(source), '-frames:v', '1', str(WORK / 'source-31.png')])
original = np.asarray(Image.open(WORK / 'source-31.png').convert('RGB')).astype(np.float32)
landscape = np.asarray(Image.open(WORK / 'review-31.png').convert('RGB')).astype(np.float32)
center = landscape[56:1016, 448:1472]
assert center.shape == original.shape
mae = float(np.abs(center - original).mean())
assert mae < 5, mae
Image.open(WORK / 'review-76.png').save(D / 'day01-横版封面.jpg', quality=95)
contact = Image.new('RGB', (1920, 1080))
for i, second in enumerate([1, 31, 76, 89]):
    contact.paste(Image.open(WORK / f'review-{second:02}.png').resize((960, 540)), ((i % 2)*960, (i // 2)*540))
contact.save(WORK / 'review-contact.jpg', quality=94)
result = {'file': str(path), 'bytes': path.stat().st_size,
    'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'metadata': metadata,
    'complete_decode_passed': True, 'frames': 2760, 'female_audio_bit_identical': True,
    'gameplay_aspect_preserved': True, 'gameplay_not_cropped': True,
    'gameplay_region_source_mae': mae, 'passed': True}
(WORK / 'verification.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(result, ensure_ascii=True, indent=2), flush=True)
