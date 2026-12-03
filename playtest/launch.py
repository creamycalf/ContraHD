"""Launch the user's local art playtest; no installation or ROM upload."""
from pathlib import Path
import subprocess
import sys
import time
import urllib.request
import webbrowser

ROOT = Path(__file__).resolve().parent
URL = 'http://127.0.0.1:18080/pc-app/'

def ready():
    try:
        with urllib.request.urlopen(URL, timeout=1) as response:
            return '魂斗罗 HD'.encode() in response.read()
    except OSError:
        return False

if not ready():
    with (ROOT / 'server.log').open('ab') as log:
        subprocess.Popen([sys.executable, str(ROOT / 'server.py')], cwd=ROOT,
                         stdout=log, stderr=log,
                         creationflags=getattr(subprocess, 'CREATE_NO_WINDOW', 0))
    for _ in range(40):
        if ready():
            break
        time.sleep(0.2)
    else:
        raise SystemExit('Local server could not start; check playtest/server.log and port 18080.')
if '--no-browser' not in sys.argv:
    webbrowser.open(URL)
print(URL)
