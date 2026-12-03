from pathlib import Path
import sys, json, subprocess, hashlib, wave
import numpy as np
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'video/day01/voice-qwen-preview'
DEST = ROOT / 'dist/video-day01-voice-v2'
DEST.mkdir(parents=True, exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
rows = []
for key, name in [('dylan', '试听A-青年男声.mp3'), ('serena', '试听B-温柔女声.mp3')]:
    meta = json.loads((SOURCE / (key + '.json')).read_text(encoding='utf-8'))
    assert meta['status'] == 'completed'
    source = SOURCE / (key + '.wav')
    output = DEST / name
    subprocess.run([FF, '-y', '-i', str(source), '-af', 'loudnorm=I=-18:TP=-2:LRA=11', '-c:a', 'libmp3lame', '-b:a', '192k', str(output)], check=True, capture_output=True)
    # Full decode checks the actual delivered MP3; no human listening claim.
    raw = subprocess.run([FF, '-v', 'error', '-i', str(output), '-f', 'f32le', '-ac', '1', '-ar', '24000', '-'], check=True, capture_output=True).stdout
    samples = np.frombuffer(raw, dtype=np.float32)
    assert np.isfinite(samples).all() and samples.size > 24000
    peak = float(np.abs(samples).max())
    assert 0.01 < peak < 1
    rows.append({'file': str(output), 'voice': meta['voice'], 'model': meta['model'], 'seconds': len(samples) / 24000, 'peak': peak, 'rms': float(np.sqrt(np.mean(samples**2))), 'full_decode_passed': True, 'human_listening_accepted': False, 'sha256': hashlib.sha256(output.read_bytes()).hexdigest(), 'source_event_id': meta['event_id']})
(DEST / 'verification.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(rows, ensure_ascii=True, indent=2))
