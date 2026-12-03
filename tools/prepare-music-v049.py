from pathlib import Path
import json
R=Path(__file__).resolve().parents[1]
pc=R/'pc-app'
music=(pc/'music-v048.js').read_text(encoding='utf8').replace('Original-score electronic rock.','Original-score symphonic rock.').replace('v048-music','v049-music')
(pc/'music-v049.js').write_text(music,encoding='utf8')
flow=(pc/'flow-v048.js').read_text(encoding='utf8').replace('电子摇滚','交响摇滚')
(pc/'flow-v049.js').write_text(flow,encoding='utf8')
game=(pc/'game-modern-v048.js').read_text(encoding='utf8').replace("version:'0.48.0'","version:'0.49.0'")
(pc/'game-modern-v049.js').write_text(game,encoding='utf8')
html=(pc/'preview-v048.html').read_text(encoding='utf8').replace('v0.48 · 直接入关与终章','v0.49 · 热血交响摇滚').replace('music-v048.js','music-v049.js').replace('flow-v048.js','flow-v049.js').replace('game-modern-v048.js','game-modern-v049.js')
(pc/'preview-v049.html').write_text(html,encoding='utf8')
print('Prepared v049 music, menu label and entry; inherited game logic unchanged.')
