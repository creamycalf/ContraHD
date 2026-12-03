"""Local-only art playtest. ROM bytes are read from the existing local game file."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import base64
import hashlib
import json
import re

ROOT = Path(__file__).resolve().parent.parent
ROM = ROOT.parent / 'contra80s' / 'local-roms' / 'Contra-Japan-source.nes'
EXPECTED = '376836361f404c815d404e1d5903d5d11f4eff0e'
assert hashlib.sha1(ROM.read_bytes()).hexdigest() == EXPECTED, 'Unexpected ROM revision'
EVIDENCE = ROOT / 'playtest' / 'evidence'
EVIDENCE.mkdir(exist_ok=True)

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if self.path == '/local-game.nes':
            content = ROM.read_bytes()
            self.send_response(200)
            self.send_header('Content-Type', 'application/octet-stream')
            self.send_header('Content-Length', str(len(content)))
            self.end_headers()
            self.wfile.write(content)
        else:
            super().do_GET()

    def do_POST(self):
        if self.path != '/save-evidence':
            self.send_error(404)
            return
        length = int(self.headers.get('Content-Length', '0'))
        if not 0 < length < 12_000_000:
            self.send_error(413)
            return
        payload = json.loads(self.rfile.read(length))
        name = payload.get('name', '')
        if not re.fullmatch(r'[a-z0-9-]{1,80}', name):
            self.send_error(400)
            return
        if payload.get('image', '').startswith('data:image/png;base64,'):
            image = base64.b64decode(payload['image'].split(',', 1)[1], validate=True)
            (EVIDENCE / f'{name}.png').write_bytes(image)
        (EVIDENCE / f'{name}.json').write_text(json.dumps(payload.get('telemetry', {}), indent=2), encoding='utf-8')
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b'{"saved":true}')

if __name__ == '__main__':
    print('Local: http://127.0.0.1:18080/playtest/', flush=True)
    ThreadingHTTPServer(('127.0.0.1', 18080), Handler).serve_forever()
