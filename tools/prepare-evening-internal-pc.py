"""Prepare a new internal measurement copy; preserve all existing files."""
from pathlib import Path
R=Path(__file__).resolve().parents[1]
source=(R/'tools/prepare-seven-internal-pc.py').read_text(encoding='utf8')
source=source.replace("'ContraHD-PC-v107-Seven-Test-'","'ContraHD-PC-v107-Evening-Test-'")
source=source.replace("    if p.exists():p.rename(out/('历史包原有-'+file))", "    # Preserve historical files; internal readme states they are not evidence.\n    pass")
exec(compile(source,str(R/'tools/prepare-seven-internal-pc.py'),'exec'),{'__file__':str(R/'tools/prepare-seven-internal-pc.py'),'__name__':'__main__'})
