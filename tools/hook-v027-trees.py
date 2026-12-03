from pathlib import Path
R=Path(__file__).resolve().parents[1];p=R/'pc-app/game.js';s=p.read_text(encoding='utf-8')
needle='if(play){if(effects&&hdAvailable())particles.paint'
assert needle in s
s=s.replace(needle,'if(play){if(terrain)renderer.drawDepthForeground?.(ctx,nes.ppu,level);if(effects&&hdAvailable())particles.paint');p.write_text(s,encoding='utf-8')
print('source tree drawing hook installed')
