"""Mux the package's canvas samples with native audio, switching at the game's music cue."""
import json, subprocess, sys
from pathlib import Path
root = Path(__file__).resolve().parents[1]
movie = root / 'verification-current' / sys.argv[1] / 'movie'
m = json.loads((movie / 'meta.json').read_text())
delay = round(m['cue'] * 1000)
assert m['count'] > 2800 and 20000 < delay < 30000
output = movie.parent / 'ContraHD-v116-R5-ending.mp4'
mix = (f"[1:a]atrim=end={m['cue']},asetpts=PTS-STARTPTS,volume=0.7[n];"
       f"[2:a]adelay={delay}:all=1,volume=0.7[m];"
       "[n][m]amix=inputs=2:duration=longest:normalize=0,alimiter=limit=0.95[a]")
subprocess.run(['ffmpeg','-n','-loglevel','error','-framerate','30','-i',movie/'%05d.jpg',
                '-f','f32le','-ar',str(m['rate']),'-ac','2','-i',movie/'sound.f32',
                '-i',root/'art/v058-music/ending.ogg','-filter_complex',mix,
                '-map','0:v','-map','[a]','-vf','scale=1600:900:flags=lanczos,setsar=1,format=yuv420p',
                '-c:v','libx264','-threads','6','-preset','veryfast','-crf','17',
                '-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',output],check=True)
print(output)
