"""Stage the unchanged v021 game plus a separate mobile interface for an offline APK."""
from pathlib import Path
import hashlib
import json
import shutil

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'dist/ContraHD-PC-v021/resources/app/game'
TARGET = ROOT / 'build-cache/mobile-assets/www'
TARGET.mkdir(parents=True, exist_ok=True)
for name in ['pc-app', 'playtest', 'art']:
    shutil.copytree(SOURCE / name, TARGET / name, dirs_exist_ok=True)
index = (TARGET / 'pc-app/index.html').read_text(encoding='utf-8')
index = index.replace('initial-scale=1', 'initial-scale=1,maximum-scale=1,viewport-fit=cover')
index = index.replace('</head>', '<link rel="stylesheet" href="mobile.css"></head>')
index = index.replace('</body>', '<script src="mobile.js"></script></body>')
index = index.replace('v0.21 · 99 条生命通关测试版', '手机 v0.22 · 99 条生命测试版')
index = index.replace('八关原版流程 · 高清美术开发预览', '八关高清预览 · 99 条生命 · 横屏触控')
index = index.replace('保留原版动作与地图布局。八关整图已接入，画面仍在复核；支持原版战役与各关练习。', '保留原版动作与地图布局。左侧八方向移动／瞄准，右侧射击、跳跃可同时按。普通枪需要反复点射。菜单可存档、读档及选择关卡。')
(TARGET / 'pc-app/index.html').write_text(index, encoding='utf-8')
for name in ['mobile.css', 'mobile.js']:
    shutil.copy2(ROOT / 'mobile/web' / name, TARGET / 'pc-app' / name)
rom = ROOT / 'dist/ContraHD-PC-v021/resources/app/private/local-game.nes'
assert hashlib.sha1(rom.read_bytes()).hexdigest() == '376836361f404c815d404e1d5903d5d11f4eff0e'
shutil.copy2(rom, TARGET / 'local-game.nes')
files = []
for file in sorted(TARGET.rglob('*')):
    if not file.is_file():
        continue
    relative = file.relative_to(TARGET).as_posix()
    data = file.read_bytes()
    original = SOURCE / relative
    unchanged = original.is_file() and original.read_bytes() == data
    if relative not in ['pc-app/index.html', 'pc-app/mobile.js', 'pc-app/mobile.css', 'local-game.nes']:
        assert unchanged, relative
    files.append({'path': relative, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(), 'identical_to_pc_v021': unchanged})
output = ROOT / 'verification-v022-mobile'
output.mkdir(exist_ok=True)
(output / 'asset-manifest.json').write_text(json.dumps({'files': files, 'bytes': sum(f['bytes'] for f in files)}, indent=2), encoding='utf-8')
print(json.dumps({'files': len(files), 'bytes': sum(f['bytes'] for f in files), 'game_core_and_art_unchanged': True}))
