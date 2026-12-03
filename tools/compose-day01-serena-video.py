from pathlib import Path
import json, subprocess, re, sys, shutil, hashlib
import numpy as np
import imageio_ffmpeg

ROOT = Path(__file__).resolve().parents[1]
V = ROOT / 'video/day01'
WORK = V / 'serena-v2'
WORK.mkdir(exist_ok=True)
D = ROOT / 'dist/video-day01-female-v2'
D.mkdir(exist_ok=True)
FF = imageio_ffmpeg.get_ffmpeg_exe()
sys.path.insert(0, str(ROOT / 'build-cache/video-python'))
import soundfile as sf

voice = json.loads((V / 'voice-serena-v2/report.json').read_text(encoding='utf-8'))
assert voice['status'] == 'completed'
rows = voice['segments']
assert all(s['status'] == 'completed' and s['start'] + s['duration'] < 92 for s in rows)
assert all(a['start'] + a['duration'] + .1 < b['start'] for a, b in zip(rows, rows[1:]))
# Keep the series layout and gameplay source; update only narration/subtitles.
old_ass = (V / 'captions.ass').read_text(encoding='utf-8')
header = old_ass[:old_ass.index('Dialogue:')]

def stamp(t):
    return f'{int(t//3600)}:{int(t//60)%60:02}:{t%60:05.2f}'

def srtstamp(t):
    return f'{int(t//3600):02}:{int(t//60)%60:02}:{int(t)%60:02},{int(t%1*1000):03}'

lines, srt = [], []
sr = 24000
stem = np.zeros(int(92 * sr), dtype=np.float32)
for row in rows:
    samples, rate = sf.read(V / 'voice-serena-v2' / f"{row['index']:02}.wav", dtype='float32')
    assert rate == sr and samples.ndim == 1 and np.isfinite(samples).all()
    start = int(row['start'] * sr)
    stem[start:start+len(samples)] = samples
    pieces = [p.strip() for p in re.split(r'(?<=[，。？！：])', row['text']) if p.strip()]
    clauses = []
    for piece in pieces:
        if clauses and len(clauses[-1]) + len(piece) <= 21:
            clauses[-1] += piece
        else:
            clauses.append(piece)
    total, offset = sum(map(len, clauses)), 0
    for clause in clauses:
        start = row['start'] + row['duration'] * offset / total
        offset += len(clause)
        end = row['start'] + row['duration'] * offset / total
        lines.append(f'Dialogue: 1,{stamp(start)},{stamp(end)},Voice,,0,0,0,,{{\\pos(540,1630)}}{clause}')
        srt.append(f'{len(srt)+1}\n{srtstamp(start)} --> {srtstamp(end)}\n{clause}\n')
lines.append('Dialogue: 2,0:01:24.50,0:01:32.00,End,,0,0,0,,{\\pos(540,385)}明天继续 · 第二关')
(WORK / 'captions.ass').write_text(header + '\n'.join(lines), encoding='utf-8')
(D / 'day01-女声版字幕.srt').write_text('\n'.join(srt), encoding='utf-8')
sf.write(WORK / 'voice-stem.wav', stem, sr)

def run(args, log):
    with (WORK / log).open('w', encoding='utf-8') as out:
        subprocess.run([FF, '-y'] + args, stdout=out, stderr=out, check=True)

run(['-i', str(WORK / 'voice-stem.wav'), '-af', 'loudnorm=I=-17:TP=-2:LRA=11', '-c:a', 'pcm_s16le', str(WORK / 'voice-normalized.wav')], 'normalize.log')
run(['-i', str(WORK / 'voice-normalized.wav'), '-c:a', 'libmp3lame', '-b:a', '192k', str(D / 'day01-温柔女声旁白.mp3')], 'voice-mp3.log')
ass = str(WORK / 'captions.ass').replace('\\', '/').replace(':', '\\:')
filters = f"[0:v]fps=30[bg];[1:v]trim=duration=85.1,setpts=PTS-STARTPTS,scale=1000:938:flags=lanczos,tpad=stop_mode=clone:stop_duration=7[g];[bg][g]overlay=40:430,ass='{ass}',format=yuv420p[v];[3:a]apad,atrim=duration=92,volume=0.24[gameaudio];[2:a]asplit=2[voice][side];[gameaudio][side]sidechaincompress=threshold=0.03:ratio=5:attack=15:release=250[duck];[voice][duck]amix=inputs=2:normalize=0,alimiter=limit=0.95[a]"
output = D / 'day01-AI重制魂斗罗-温柔女声版.mp4'
print('COMPOSING VIDEO', flush=True)
run(['-loop', '1', '-i', str(V / 'frame-layout.png'), '-i', str(V / 'source/stage1-hd-silent.mp4'), '-i', str(WORK / 'voice-normalized.wav'), '-i', str(V / 'source/stage1-native.wav'), '-filter_complex', filters, '-map', '[v]', '-map', '[a]', '-t', '92', '-c:v', 'libx264', '-preset', 'fast', '-crf', '20', '-threads', '3', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', str(output)], 'compose.log')
for name in ['day01-封面.jpg', 'day01-第一关完整实录.mp4', '发布文案与连载方案.txt']:
    shutil.copyfile(ROOT / 'dist/video-day01' / name, D / name)
publish_path = D / '发布文案与连载方案.txt'
publish = publish_path.read_text(encoding='utf-8')
publish = publish.replace('day01-AI重制魂斗罗-竖屏配音版.mp4', 'day01-AI重制魂斗罗-温柔女声版.mp4').replace('day01-旁白试听.mp3', 'day01-温柔女声旁白.mp3').replace('day01-字幕.srt', 'day01-女声版字幕.srt')
publish = re.sub(r'第一版用本地 Kokoro[^\n]*', '第二版采用温柔清晰女声。开场与第一段由 Qwen Serena 生成，其余以我们生成的 Serena 试听作参考，由 ZipVoice 续配。全部为 AI 合成声音，未使用指定真人声音。讲解时降低游戏声音，保留原版音效与停顿。', publish)
publish_path.write_text(publish, encoding='utf-8')
(D / '女声版说明.txt').write_text('第一期温柔女声版\n\n92 秒，1080×1920，30fps。采用用户选择的温柔清晰女声方向。开场为 Qwen Serena 合成语音，后续以我们自己生成的 Serena 试听为音色参考，由 ZipVoice 续配；没有使用真人声音。Qwen 在线后续生成出错后没有重试同一任务。已更新字幕时间，保留原版游戏音效与旁白期间的音量避让。\n\n画面为 PC 高清开发版真实运行与原版输入回放，不是安卓手机录像；85.1 秒后定格真实关底画面作为结束卡。第一关完整实录保留原始连续过程。手机版荣耀 WIN 启动问题仍未真机确认解决。\n\n本轮只调整视频声音和字幕，未修改游戏。高清重制原则：游戏内容、难度、规则、敌人及 AI、伤害、武器、弹道、命中、碰撞、卷屏和触发时机不变。人物、敌人和 BOSS 的姿态、朝向、动作帧序、帧时长、移动、跳跃、开枪和受击时机与原版相同；地图障碍点、跳跃点、平台轮廓、埋伏点、机关触发与破坏时机不变。地图依原图统一重绘；风、水、反光不能遮挡危险或伪造可走区域。第七关活动叉子必须由原版状态驱动。99 条初始总生命为用户唯一授权玩法例外，不每关或每帧补满；本视频实录仍为原版生命条件。保留旧包、旧视频与存档，不把未覆盖状态说成已验收。\n\n未向任何平台发布，未安排自动发布。\n', encoding='utf-8')
summary = {'file': str(output), 'duration': 92, 'resolution': [1080, 1920], 'fps': 30, 'voice': voice['voice'], 'engine': voice['engine'], 'voice_segments': len(rows), 'narration_seconds': sum(r['duration'] for r in rows), 'voice_overlaps': False, 'source_footage_unchanged': True, 'human_listening_accepted': False}
(WORK / 'delivery.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(summary, ensure_ascii=True), flush=True)
