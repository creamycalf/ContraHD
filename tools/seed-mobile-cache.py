"""Copy supplemental cached dependencies with Windows long-path support."""
from pathlib import Path
import os
import shutil

root = Path(__file__).resolve().parents[1]
source = root.parents[1] / '.toolchains/gradle-home/caches/modules-2'
target = root / 'build-cache/mobile-gradle-home/caches/modules-2'
for part in ['files-2.1', 'metadata-2.107']:
    src = str((source / part).resolve())
    dst = str((target / part).resolve())
    if os.name == 'nt':
        prefix = chr(92) * 2 + '?' + chr(92)
        src, dst = prefix + src, prefix + dst
    shutil.copytree(src, dst, dirs_exist_ok=True)
(root / 'build-cache/mobile-gradle-home/seeded-local-cache.txt').write_text('Local supplementary lint dependencies', encoding='ascii')
