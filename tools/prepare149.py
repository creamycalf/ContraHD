from pathlib import Path
import shutil
# Test bundle: v148 phone assets plus the files changed on 2026-12-19.
target=Path('build-cache/mobile149/assets')
shutil.copytree('build-cache/mobile148/assets',target,dirs_exist_ok=True)
for n in ['campaign-atmosphere-v043.js','campaign-whole-v020.js','canopy-motion.js','combat-shapes-v039.js','corrections-v045.js','fx-claude.js','game-modern-v088.js','projectile-visibility.js','refinements-v046.js','scene-stretch.js','states-v072.js','unified-wide-v088.js','world-runtime-v096.js','world.js']:
 shutil.copy2(Path('pc-app',n),target/'www/pc-app'/n)
shutil.copy2('playtest/jp-core.js',target/'www/playtest/jp-core.js')
