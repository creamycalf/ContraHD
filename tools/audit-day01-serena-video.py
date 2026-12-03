from pathlib import Path
import json, subprocess, hashlib, zipfile, re
import numpy as np
import imageio_ffmpeg
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
V = ROOT / 'video/day01'
WORK = V / 'serena-v2'
D = ROOT / 'dist/video-day01-female-v2'
FF = imageio_ffmpeg.get_ffmpeg_exe()
publish_path = D / '发布文案与连载方案.txt'
publish = publish_path.read_text(encoding='utf-8')
publish = publish.replace('day01-AI重制魂斗罗-竖屏配音版.mp4', 'day01-AI重制魂斗罗-温柔女声版.mp4').replace('day01-旁白试听.mp3', 'day01-温柔女声旁白.mp3').replace('day01-字幕.srt', 'day01-女声版字幕.srt')
publish = re.sub(r'第一版用本地 Kokoro[^\n]*', '第二版采用温柔清晰女声。开场与第一段由 Qwen Serena 生成，其余以我们生成的 Serena 试听作参考，由 ZipVoice 续配。全部为 AI 合成声音，未使用指定真人声音。讲解时降低游戏声音，保留原版音效与停顿。', publish)
publish_path.write_text(publish, encoding='utf-8')
video = D / 'day01-AI重制魂斗罗-温柔女声版.mp4'
reader = imageio_ffmpeg.read_frames(str(video))
metadata = next(reader)
reader.close()
assert metadata['size'] == (1080, 1920) and metadata['fps'] == 30
assert abs(metadata['duration'] - 92) < .1
decoded = subprocess.run([FF, '-v', 'error', '-threads', '2', '-i', str(video), '-map', '0:v', '-map', '0:a', '-progress', 'pipe:1', '-nostats', '-f', 'null', '-'], capture_output=True, timeout=180)
assert decoded.returncode == 0 and not decoded.stderr, decoded.stderr
assert b'progress=end' in decoded.stdout and b'frame=2760' in decoded.stdout
audio = subprocess.run([FF, '-v', 'error', '-i', str(video), '-vn', '-ac', '1', '-ar', '24000', '-f', 'f32le', '-'], capture_output=True, check=True, timeout=60)
samples = np.frombuffer(audio.stdout, dtype='<f4')
assert np.isfinite(samples).all() and .01 < np.abs(samples).max() < 1
voice = json.loads((V / 'voice-serena-v2/report.json').read_text(encoding='utf-8'))
rows = voice['segments']
assert len(rows) == 8 and all(s['status'] == 'completed' for s in rows)
assert all(a['start'] + a['duration'] < b['start'] for a, b in zip(rows, rows[1:]))
assert rows[-1]['start'] + rows[-1]['duration'] < 92
old_full = ROOT / 'dist/video-day01/day01-第一关完整实录.mp4'
new_full = D / old_full.name
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(old_full) == sha(new_full)
source = json.loads((V / 'source/recording.json').read_text(encoding='utf-8'))
assert source['completed'] and not source['nativeStateWrites']
# Frames at both ends and during narration permit a direct visual review.
sheet = Image.new('RGB', (1080, 1280), '#121920')
for i, second in enumerate([1, 20, 31, 52, 76, 89]):
    frame = WORK / f'review-{second:02}.jpg'
    subprocess.run([FF, '-v', 'error', '-y', '-ss', str(second), '-i', str(video), '-frames:v', '1', '-q:v', '2', str(frame)], check=True, timeout=30)
    sheet.paste(Image.open(frame).resize((360, 640)), ((i % 3)*360, (i // 3)*640))
sheet.save(WORK / 'review-contact.jpg', quality=94)
result = {'video': str(video), 'sha256': sha(video), 'metadata': metadata,
    'complete_decode_passed': True, 'frames': 2760, 'audio_peak': float(np.abs(samples).max()),
    'audio_rms': float(np.sqrt(np.mean(samples**2))), 'voice_overlaps': False,
    'voice_end': rows[-1]['start'] + rows[-1]['duration'], 'voice_segments': 8,
    'engine': voice['engine'], 'voice_reference_is_synthetic': True,
    'human_listening_accepted': False, 'full_recording_identical_to_original_delivery': True,
    'footage': 'PC actual renderer and native controller-input replay; not Android footage',
    'source_completed': True, 'native_state_writes': False, 'passed': True}
(WORK / 'verification.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
kit = ROOT / 'dist/ContraHD-Day01-Female-VideoKit-v2.zip'
with zipfile.ZipFile(kit, 'w', compression=zipfile.ZIP_STORED) as z:
    for path in sorted(D.iterdir()):
        if path.is_file():
            z.write(path, path.name)
with zipfile.ZipFile(kit) as z:
    assert z.testzip() is None
result['kit'] = {'file': str(kit), 'bytes': kit.stat().st_size, 'sha256': sha(kit), 'crc_passed': True}
(WORK / 'verification.json').write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(result, ensure_ascii=True, indent=2), flush=True)
