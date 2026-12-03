"""Fetch the official pinned Electron runtime and verify its published hash."""
from pathlib import Path
import hashlib
import json
import urllib.request
import zipfile

ROOT = Path(__file__).resolve().parents[1]
VERSION = '45.4.1'
NAME = f'electron-v{VERSION}-win32-x64.zip'
BASE = f'https://github.com/electron/electron/releases/download/v{VERSION}/'
CACHE = ROOT / 'build-cache'
CACHE.mkdir(exist_ok=True)
archive = CACHE / NAME
checksum_file = CACHE / 'SHASUMS256.txt'
checksums = checksum_file.read_text() if checksum_file.exists() else urllib.request.urlopen(BASE + 'SHASUMS256.txt', timeout=30).read().decode()
expected = next(line.split()[0] for line in checksums.splitlines() if line.endswith(NAME))
if not archive.exists() or hashlib.sha256(archive.read_bytes()).hexdigest() != expected:
    print('Downloading official Electron runtime...', flush=True)
    with urllib.request.urlopen(BASE + NAME) as response, archive.open('wb') as target:
        while chunk := response.read(1024 * 1024):
            target.write(chunk)
actual = hashlib.sha256(archive.read_bytes()).hexdigest()
assert actual == expected, 'Electron archive checksum mismatch'
target = ROOT / 'pc-runtime'
target.mkdir(exist_ok=True)
with zipfile.ZipFile(archive) as z:
    for item in z.infolist():
        dest = (target / item.filename).resolve()
        assert dest.is_relative_to(target.resolve())
    z.extractall(target)
(CACHE / 'electron-source.json').write_text(json.dumps({
    'version': VERSION, 'url': BASE + NAME, 'sha256': actual,
    'verified_against': BASE + 'SHASUMS256.txt'
}, indent=2), encoding='utf-8')
print(str(target / 'electron.exe'), flush=True)
