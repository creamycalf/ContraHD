from pathlib import Path
import shutil
R=Path(__file__).resolve().parents[1];source=R/'dist/ContraHD-PC-v104-Adaptive-Test';target=R/'verification-current/perf-v104-app'
shutil.copytree(source,target,dirs_exist_ok=True)
shutil.copy2(R/'tools/pc-performance-measure.cjs',target/'resources/app/widescreen-smoke.cjs')
print(target/'ContraHD.exe')
