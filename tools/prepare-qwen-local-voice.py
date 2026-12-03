from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import requests, json, hashlib, time

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'build-cache/qwen-customvoice-int4'
OUT.mkdir(exist_ok=True)
MODEL = 'onnx-community/Qwen3-TTS-12Hz-1.7B-CustomVoice'
CONFIG = 'Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice'
files = ['code_predictor.onnx', 'codec_embed.onnx', 'residual_embed.onnx', 'talker_cache.onnx', 'text_embed.onnx', 'tok_decoder.onnx', 'manifest.json']
response = requests.get(f'https://huggingface.co/api/models/{MODEL}/tree/main/cpu_int4', timeout=30)
response.raise_for_status()
tree = {r['path'].split('/')[-1]: r for r in response.json()}
receipts = []

def download(name):
    info = tree[name]
    path = OUT / name
    expected = info.get('lfs', {}).get('oid')
    if path.exists() and path.stat().st_size == info['size']:
        return {'file': name, 'bytes': info['size'], 'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'reused': True}
    # Public mirror avoids a stalled CDN route; LFS hashes still verify originals.
    url = f'https://hf-mirror.com/{MODEL}/resolve/main/cpu_int4/{name}'
    with requests.get(url, stream=True, timeout=(30, 120)) as r:
        r.raise_for_status()
        digest = hashlib.sha256()
        with path.with_suffix(path.suffix + '.part').open('wb') as f:
            for chunk in r.iter_content(1024 * 1024):
                f.write(chunk)
                digest.update(chunk)
    partial = path.with_suffix(path.suffix + '.part')
    assert partial.stat().st_size == info['size'], name
    actual = digest.hexdigest()
    if expected:
        assert actual == expected, name
    partial.replace(path)
    print(json.dumps({'downloaded': name, 'bytes': info['size']}), flush=True)
    return {'file': name, 'url': url, 'bytes': info['size'], 'sha256': actual, 'lfs_sha256': expected}

with ThreadPoolExecutor(3) as pool:
    receipts = list(pool.map(download, files))
for name in ['config.json', 'tokenizer_config.json', 'vocab.json', 'merges.txt']:
    url = f'https://hf-mirror.com/{CONFIG}/resolve/main/{name}'
    r = requests.get(url, timeout=60)
    r.raise_for_status()
    (OUT / name).write_bytes(r.content)
    receipts.append({'file': name, 'url': url, 'bytes': len(r.content), 'sha256': hashlib.sha256(r.content).hexdigest()})
(OUT / 'source.json').write_text(json.dumps(receipts, indent=2), encoding='utf-8')
print('LOCAL MODEL DOWNLOAD COMPLETE', flush=True)
