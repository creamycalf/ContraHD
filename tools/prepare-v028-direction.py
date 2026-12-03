from pathlib import Path
import json, requests

R = Path(__file__).resolve().parents[1]
D = R / 'art/v028-stage-identity'
D.mkdir(exist_ok=True)
V = R / 'verification-v028'
V.mkdir(exist_ok=True)
payload = {'jsonrpc':'2.0','id':1,'method':'tools/call','params':{'name':'doubao_status','arguments':{}}}
try:
    r = requests.post('http://127.0.0.1:8878/mcp', json=payload, headers={'Accept':'application/json, text/event-stream'}, timeout=6)
    status = {'http_status':r.status_code, 'body':r.text[:5000]}
except requests.RequestException as e:
    status = {'connected':False,'error':str(e),'queued':False}
(V/'doubao-status.json').write_text(json.dumps(status,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(status,ensure_ascii=False))

specs = [
 (1,'丛林','Dark tropical jungle riverbank. Recognizable native motifs: slender palms and clustered leafy bushes, olive green mossy rock, a very distant SMALL pale jagged ridge in the upper background. Most of the image is dense dark layered palms and humid forest space. Black-green shaded canopy, rich leaf green, olive and restrained cool river haze. No giant valley, huge mountain massif, temples or giant waterfalls.'),
 (2,'第一基地','First military base: inward-facing bunker corridor, gray steel side walls, deep navy blue floor, green-gray rough stone surrounding the doorway, white ceiling strip lights. Centered one-point perspective with a compact dark passage at the vanishing point. The narrow bunker proportions and sober blue/gray/green colors are essential. No enormous hangar, exterior scenery, neon city or golden sci-fi reactor. This is a background reference for the existing into-screen room, not a side-view landscape.'),
 (3,'瀑布','Vertical waterfall cliff: vivid cool blue cascading water running down rough olive-brown and dark gray craggy rock walls, moss and narrow green grass accents, soft white splash mist. Strong vertical composition and close rock enclosure, no distant alpine panorama, no jungle valley, no buildings. The waterfall and wet rock, not a sky vista, supply the depth.'),
 (4,'第二基地','Second military base: compact inward-facing mechanical bunker corridor, gray metal side panels, dark oxblood-red floor and lower wall light, navy blue pipe-and-circuit casings around the frame, restrained green equipment accents, white ceiling strip lights. Centered one-point perspective with dark passage at the vanishing point. Make it distinctly red/gray with technical casing, unlike the blue-floor stone-framed first base. No vast hangar, exterior scenery, golden reactor or neon cyberpunk city. This is a background reference for the existing into-screen room, not a side-view landscape.'),
 (5,'雪原','Snowfield with slender snow-laden conifers in groups, low cold blue-white icy rock visible only in the far distance, open very dark cold sky with sparse tiny snow specks. Layer the conifer silhouettes through faint blue-gray winter haze. Original identity is flat snow forest and icy terrain, NOT alpine peaks. No mountains, moon, giant cliffs, aurora, chalet or settlement. No new railway or vehicles.'),
 (6,'能源区','Energy zone utility interior, seen strictly from the side. Distinctive narrow cobalt blue and pale steel conduits with right-angle bends, dark recessed black service voids, ribbed silver machinery casings and green horizontal steel trim. Subdued heat discoloration near utility duct seams. Keep compact dense service infrastructure, not a grand open hangar. Most background low contrast, no orange structural pillars or gold hanging machinery, no giant reactor, no holograms. No actual flame jets, enemies, gates or playable ledges.'),
 (7,'机库','Hangar mechanical interior, seen strictly from the side. Distinctive warm orange vertical steel frames and pipe runs, dark green rectangular recessed wall panels, silver-white roller housings and bolted machinery surfaces. Industrial depth comes from layered wall framing and recesses, not a vast generic hall. Compact heavy mechanical character. NO claws, fork tips, spikes, hanging moving pistons, enemies, doors or playable ledges: all moving hazards must be drawn separately from original game state. Clearly different from the cobalt-pipe energy zone.'),
 (8,'异形巢穴','Alien lair: close organic interior with deep purple rippled fibrous membranes, dark brown bundled rib-like tendons and subtle pink-magenta living seams. Claustrophobic uneven tissue folds recede into black shadows; restrained wet organic sheen. Native purple/brown/pink identity, no industrial architecture, no giant invented cathedral ribs, no amber crystal cavern, no blue glowing magic plants. No alien creatures, eggs, heads, bosses, tentacles or playable platforms: these belong to separate original state-driven layers.')
]
common = ('Use case: stylized-concept. Asset type: individual stage-specific HD BACKGROUND art for a faithful Contra-style remake. '
          'The attached original pixel map is the authority for the stage identity, palette and environment motifs, NOT an image to reproduce as a folded atlas. '
          'Create one continuous environment image; no panels, map strips, collage, grid, captions, text or UI. '
          'Art direction: detailed cohesive game environment painting with believable material texture and restrained dimensional lighting. '
          'Improve fidelity while keeping the original visual character. Do not redesign it to chase a generic next-generation or AAA style. '
          'This is scenery behind separately rendered unchanged gameplay geometry: no foreground floor line, no sharp usable platforms, no foreground obstacles, no characters, weapons or bosses. '
          'Dark and medium values behind gameplay, gentle atmospheric separation, no excessive bloom, no dramatic sunbeams, no gigantic invented landmarks. ')
entries=[]
for stage,name,scene in specs:
    prompt = common + scene + (' Portrait composition 1024x1536.' if stage==3 else ' Landscape composition 1536x1024.')
    ref = R/f'art/v018-worlds/reference/stage-{stage}-layout.png'
    (D/f'stage-{stage}-prompt.txt').write_text(prompt,encoding='utf-8')
    entries.append({'stage':stage,'name':name,'reference':str(ref),'prompt':prompt,'state':'pending','usage':'background candidate; not a full replacement of native map geometry'})
(D/'production-manifest.json').write_text(json.dumps({'direction':'原关卡特色优先，高清和纵深服务原版；不为次世代而改风格','source':'built-in image_gen fallback authorized in existing HANDOFF, if AutoDoubao remains unavailable','stages':entries,'integrated':False},ensure_ascii=False,indent=2),encoding='utf-8')

rules = (R/'AGENTS.md').read_text(encoding='utf-8')
immutable = rules.split('不可变原则：')[-1].strip()
note = '\n\n## 2026-11-24 v028 关卡特色优先\n\n用户最新纠正：“我的想法是你根据每一关的特色生图，不要为了次世代而做”。该要求覆盖 v027 的泛化次世代方向；v027 不能视为用户认可。以原图为依据分别制作八关背景，不再让第六/七关共用工业大厅。第一关是丛林河岸和棕榈，第二关是蓝地板石框基地，第三关是纵向瀑布岩壁，第四关是红地板管线基地，第五关是冰岩雪松而非新增雪山，第六关是蓝色能源管线，第七关是橙色框架/绿色机库墙，第八关是紫褐有机巢穴。景深服从场景，室内走廊保持原透视，瀑布保持纵向构图；不得为展示纵深新增地标、改变关卡氛围或伪造路线。新图的生成、人工目视、程序接入、安装包和运行验证分别记录，不以画稿代替实机。\n\n不可变原则：'+immutable+'\n'
for name in ['AGENTS.md','HANDOFF.md']:
    p=R/name
    text=p.read_text(encoding='utf-8')
    if '## 2026-11-24 v028 关卡特色优先' not in text:
        p.write_text(text+note,encoding='utf-8')
print('Eight stage-specific prompts and immutable handoff principles saved.')
